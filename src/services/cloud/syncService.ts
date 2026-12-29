import { apiClient, ApiError } from './apiClient';
import { getCloudIdentity } from './identityStore';
import { loadJSON, saveJSON } from '../storage';
import type { GameState } from '../gameEngine';

const OUTBOX = 'littleworld:cloud-outbox:v1';
const VERSION = 'littleworld:cloud-version:v1';
const DEVICE = 'littleworld:device-id:v1';
let active: Promise<GameState | null> | null = null;
let deviceId: string | null = null;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let queueRevision = 0;

async function getDeviceId() {
  if (deviceId) return deviceId;
  deviceId = await loadJSON<string>(DEVICE) ?? `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
  await saveJSON(DEVICE, deviceId); return deviceId;
}
export async function queueProgress(state: GameState) {
  const revision = ++queueRevision;
  await saveJSON(OUTBOX, { state, baseVersion: await loadJSON<number>(VERSION) ?? 0, revision, reset: false });
}
export async function queueProgressReset(state: GameState) {
  const revision = ++queueRevision;
  await saveJSON(OUTBOX, { state, baseVersion: await loadJSON<number>(VERSION) ?? 0, revision, reset: true });
  scheduleProgressSync(state);
}
export function scheduleProgressSync(state: GameState) {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncTimer = null; void syncProgress(state); }, 1_250);
}
export async function syncProgress(local: GameState): Promise<GameState | null> {
  if (active) return active;
  active = (async () => {
    try {
      const identity = await getCloudIdentity();
      if (!identity.accessToken) await apiClient.register();
      let cloud;
      try { cloud = await apiClient.getProgress(); }
      catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        await apiClient.register(); cloud = await apiClient.getProgress();
      }
      const queued = await loadJSON<{ state: GameState; baseVersion: number; revision: number; reset?: boolean }>(OUTBOX);
      if (queued?.reset) {
        const result = await apiClient.resetProgress();
        await saveJSON(VERSION, result.version);
        if (queueRevision === queued.revision) await saveJSON(OUTBOX, null);
        return null;
      }
      const outgoing = queued?.state ?? (cloud.version > 0 ? cloud.state as unknown as GameState : local);
      const id = await getDeviceId();
      const sentRevision = queued?.revision ?? 0;
      const saved = await apiClient.saveProgress(outgoing as unknown as Record<string, unknown>, id, queued?.baseVersion ?? cloud.version);
      await saveJSON(VERSION, saved.version);
      if (queueRevision === sentRevision) await saveJSON(OUTBOX, null);
      else {
        const latest = await loadJSON<{ state: GameState; baseVersion: number; revision: number; reset?: boolean }>(OUTBOX);
        if (latest) {
          await saveJSON(OUTBOX, { ...latest, baseVersion: saved.version });
          scheduleProgressSync(latest.state);
        }
      }
      return saved.state as unknown as GameState;
    } catch { return null; }
    finally { active = null; }
  })();
  return active;
}
export type SyncState = 'local' | 'pending' | 'synced';
/** 'local' = no cloud configured (or never reached yet); 'pending' = changes wait in the outbox. */
export async function getSyncState(): Promise<SyncState> {
  if (!process.env.EXPO_PUBLIC_API_URL) return 'local';
  if (await loadJSON(OUTBOX)) return 'pending';
  return (await loadJSON<number>(VERSION)) ? 'synced' : 'local';
}
export async function getSyncVersion() { return loadJSON<number>(VERSION); }
export async function clearSyncQueue() { await saveJSON(OUTBOX, null); }
