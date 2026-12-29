import { apiClient, isCloudConfigured } from './apiClient';
import { newCloudEvents } from './accountRules';
import { loadJSON, saveJSON } from '../storage';
import type { GameState } from '../gameEngine';

const OUTBOX = 'littleworld:cloud-outbox:v1';
const VERSION = 'littleworld:cloud-version:v1';
const DEVICE = 'littleworld:device-id:v1';

/** The latest unsynced state. `reset` = clear the cloud copy first. */
type Outbox = { state: GameState; baseVersion: number; revision: string | number; reset?: boolean };
export type SyncSlot = { outbox: Outbox | null; version: number };

let active: Promise<GameState | null> | null = null;
let switching = false;
let deviceId: string | null = null;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let counter = 0;
// unique across restarts, because the outbox outlives the process
const newRevision = () => `${Date.now().toString(36)}-${++counter}`;

// Outbox changes are read-modify-write, so they run one at a time.
let lock: Promise<unknown> = Promise.resolve();
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = lock.then(fn);
  lock = run.catch(() => {});
  return run;
}

async function getDeviceId() {
  if (deviceId) return deviceId;
  deviceId = await loadJSON<string>(DEVICE) ?? `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
  await saveJSON(DEVICE, deviceId); return deviceId;
}
export function queueProgress(state: GameState) {
  return exclusive(async () => {
    const previous = await loadJSON<Outbox>(OUTBOX);
    // a reset that has not reached the cloud yet must survive later progress
    await saveJSON(OUTBOX, { state, baseVersion: await loadJSON<number>(VERSION) ?? 0, revision: newRevision(), reset: !!previous?.reset });
  });
}
export async function queueProgressReset(state: GameState) {
  await exclusive(async () => { await saveJSON(OUTBOX, { state, baseVersion: await loadJSON<number>(VERSION) ?? 0, revision: newRevision(), reset: true }); });
  scheduleProgressSync(state);
}
export function scheduleProgressSync(state: GameState) {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncTimer = null; void syncProgress(state); }, 1_250);
}

export async function syncProgress(local: GameState): Promise<GameState | null> {
  if (switching || !isCloudConfigured()) return null;
  return active ??= (async () => {
    try { return await run(local); }
    catch { return null; } // offline or signed out: the outbox keeps the changes
    finally { active = null; }
  })();
}

async function run(local: GameState): Promise<GameState> {
  const cloud = await apiClient.getProgress();
  let queued = await loadJSON<Outbox>(OUTBOX);
  if (queued?.reset) {
    const { version } = await apiClient.resetProgress();
    queued = await exclusive(async () => {
      await saveJSON(VERSION, version);
      const latest = await loadJSON<Outbox>(OUTBOX);
      const next = latest && { ...latest, reset: false, baseVersion: version };
      await saveJSON(OUTBOX, next);
      return next;
    });
  }
  if (!queued && cloud.version > 0) {
    await saveJSON(VERSION, cloud.version);
    return cloud.state as unknown as GameState;
  }
  const saved = await apiClient.saveProgress(queued?.state ?? local, await getDeviceId(), queued?.baseVersion ?? cloud.version);
  await exclusive(async () => {
    await saveJSON(VERSION, saved.version);
    const latest = await loadJSON<Outbox>(OUTBOX);
    if (!latest) return;
    if (latest.revision === queued?.revision) { await saveJSON(OUTBOX, null); return; }
    await saveJSON(OUTBOX, { ...latest, baseVersion: saved.version });
    scheduleProgressSync(latest.state);
  });
  return saved.state as unknown as GameState;
}

/**
 * Records new missions, letters and rewards right away. Best effort: PUT /api/progress carries the
 * same facts and is retried, so a failure here loses nothing.
 */
export function recordEvents(before: GameState, after: GameState) {
  if (switching || !isCloudConfigured()) return;
  for (const { type, id } of newCloudEvents(before, after)) {
    const call = type === 'mission' ? apiClient.completeMission(id) : type === 'letter' ? apiClient.revealLetter(id) : apiClient.unlockReward(id);
    call.catch(() => {});
  }
}

/** Runs an account change with syncing paused, so one account's progress can never be sent as another. */
export async function whileSyncPaused(change: () => Promise<void>) {
  switching = true;
  if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
  try { await active; await lock; await change(); }
  finally { switching = false; }
}
export async function readSyncSlot(): Promise<SyncSlot> {
  return { outbox: await loadJSON<Outbox>(OUTBOX), version: await loadJSON<number>(VERSION) ?? 0 };
}
export async function writeSyncSlot(slot: SyncSlot) {
  await saveJSON(OUTBOX, slot.outbox);
  await saveJSON(VERSION, slot.version);
}
/** baseVersion 0 makes the server merge: the account keeps its own choices and gains whatever is missing. */
export const mergeSlot = (state: GameState): SyncSlot => ({ outbox: { state, baseVersion: 0, revision: newRevision() }, version: 0 });

export type SyncState = 'local' | 'pending' | 'synced';
/** 'local' = no cloud configured (or never reached yet); 'pending' = changes wait in the outbox. */
export async function getSyncState(): Promise<SyncState> {
  if (!isCloudConfigured()) return 'local';
  if (await loadJSON(OUTBOX)) return 'pending';
  return (await loadJSON<number>(VERSION)) ? 'synced' : 'local';
}
