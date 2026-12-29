import { apiClient, ApiError } from './apiClient';
import { normalisePhone } from './accountRules';
import { createGuestIdentity, getCloudIdentity, isPhoneIdentity, saveCloudIdentity } from './identityStore';
import { getSyncState, mergeSlot, readSyncSlot, syncProgress, whileSyncPaused, writeSyncSlot, type SyncSlot } from './syncService';
import { loadJSON, removeKeys, saveJSON, STORAGE_KEYS } from '../storage';
import type { GameState } from '../gameEngine';

/** The running game: `adopt` replaces its state without queueing an upload. */
export type GameHandle = { current: () => GameState; adopt: (raw: unknown) => void };
type GuestSlot = { state: GameState; classic: unknown; sync: SyncSlot };

/** Thrown when leaving now would drop progress that only exists on this device. */
export class UnsyncedError extends Error {}

async function syncAndAdopt(game: GameHandle) {
  const before = game.current();
  const synced = await syncProgress(before);
  if (synced && game.current() === before) game.adopt(synced);
}
async function isSaved(game: GameHandle) {
  for (let attempt = 0; attempt < 2; attempt++) {
    await syncProgress(game.current());
    if (await getSyncState() === 'synced') return true;
  }
  return false;
}

/**
 * Logs in (or signs up) with phone + password. This device's guest progress is set aside and comes back
 * on sign-out; with `includeLocal` a copy is merged into the account as well.
 */
export async function signIn(input: { phoneNumber: string; password: string; create: boolean; includeLocal: boolean }, game: GameHandle) {
  const phoneNumber = normalisePhone(input.phoneNumber);
  const previous = await getCloudIdentity();
  if (isPhoneIdentity(previous) && (input.create || previous.phoneNumber !== phoneNumber)) {
    throw new ApiError(409, `This phone is still linked to ${previous.phoneNumber}. Log out of that account first.`);
  }
  const session = await (input.create ? apiClient.signUp : apiClient.logIn)(phoneNumber, input.password);
  if (isPhoneIdentity(previous)) {
    // same account, new token: local changes are still queued and simply continue
    if (previous.userId !== session.userId) throw new ApiError(409, 'This number now belongs to a different account. Log out first.');
    await saveCloudIdentity({ ...previous, accessToken: session.accessToken, expired: false });
    return syncAndAdopt(game);
  }
  // Fetch before touching anything, so a failure leaves this device exactly as it was.
  const cloud = input.create ? { state: {}, version: 0 } : await apiClient.getProgressWith(session.accessToken);
  await whileSyncPaused(async () => {
    const local = game.current();
    const guest: GuestSlot = { state: local, classic: await loadJSON(STORAGE_KEYS.classic), sync: await readSyncSlot() };
    await saveJSON(STORAGE_KEYS.guestSlot, guest);
    await writeSyncSlot({ outbox: null, version: 0 });
    const latest = await getCloudIdentity(); // may have gained a token meanwhile
    await saveCloudIdentity({ kind: 'phone', userId: session.userId, phoneNumber, accessToken: session.accessToken, guest: isPhoneIdentity(latest) ? undefined : latest });
    if (input.includeLocal) await writeSyncSlot(mergeSlot(local));
    else {
      await removeKeys([STORAGE_KEYS.classic]);
      await writeSyncSlot({ outbox: null, version: cloud.version });
      game.adopt(cloud.state);
    }
  });
  await syncAndAdopt(game);
}

/** Returns to this device's guest profile. Throws UnsyncedError if changes are not in the cloud yet, unless forced. */
export async function signOut(force: boolean, game: GameHandle) {
  const identity = await getCloudIdentity();
  if (!isPhoneIdentity(identity)) return;
  if (!force && !(await isSaved(game))) throw new UnsyncedError();
  await whileSyncPaused(async () => {
    const guest = await loadJSON<GuestSlot>(STORAGE_KEYS.guestSlot);
    await writeSyncSlot({ outbox: null, version: 0 });
    await saveCloudIdentity(identity.guest ?? await createGuestIdentity());
    if (guest) await writeSyncSlot(guest.sync);
    if (guest?.classic) await saveJSON(STORAGE_KEYS.classic, guest.classic);
    else await removeKeys([STORAGE_KEYS.classic]);
    game.adopt(guest?.state ?? {});
    await saveJSON(STORAGE_KEYS.guestSlot, null);
  });
  await syncAndAdopt(game);
}

/** Moves this device to another guest profile. Nothing changes until the server has accepted the code. */
export async function recoverGuest(code: { userId: string; recoverySecret: string }, options: { includeLocal: boolean; force: boolean }, game: GameHandle) {
  if (isPhoneIdentity(await getCloudIdentity())) throw new ApiError(409, 'Log out of your phone account first.');
  if (!options.includeLocal && !options.force && !(await isSaved(game))) throw new UnsyncedError();
  const { userId, recoverySecret } = code;
  const { accessToken } = await apiClient.recover(userId, recoverySecret);
  const cloud = await apiClient.getProgressWith(accessToken);
  await whileSyncPaused(async () => {
    const same = (await getCloudIdentity()).userId === userId;
    if (!same) await writeSyncSlot({ outbox: null, version: 0 });
    await saveCloudIdentity({ userId, recoverySecret, accessToken });
    if (same) return;
    if (options.includeLocal) await writeSyncSlot(mergeSlot(game.current()));
    else {
      await removeKeys([STORAGE_KEYS.classic]);
      await writeSyncSlot({ outbox: null, version: cloud.version });
      game.adopt(cloud.state);
    }
  });
  await syncAndAdopt(game);
}
