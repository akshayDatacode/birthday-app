import { getCloudIdentity, saveCloudIdentity } from './identityStore';

const baseUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
async function request<T>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  if (!baseUrl) throw new ApiError(0, 'Cloud API is not configured.');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.auth !== false) {
    const identity = await getCloudIdentity();
    if (!identity.accessToken) throw new ApiError(401, 'Cloud identity is not registered yet.');
    headers.Authorization = `Bearer ${identity.accessToken}`;
  }
  let response: Response;
  try { response = await fetch(`${baseUrl}${path}`, { method: options.method ?? 'GET', headers, body: options.body === undefined ? undefined : JSON.stringify(options.body) }); }
  catch { throw new ApiError(0, 'Cloud service is unavailable.'); }
  if (!response.ok) {
    const message = response.status === 401 ? 'Cloud session expired. Reconnect this device with its recovery bundle.' : `Cloud request failed (${response.status}).`;
    throw new ApiError(response.status, message);
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}
export type CloudEnvelope = { state: Record<string, unknown>; version: number; updatedAt?: string | null };
export const apiClient = {
  async register() {
    const identity = await getCloudIdentity();
    const result = await request<{ userId: string; accessToken: string }>('/api/users/register', { method: 'POST', auth: false, body: identity });
    await saveCloudIdentity({ ...identity, accessToken: result.accessToken }); return result;
  },
  async recover(userId: string, recoverySecret: string) {
    const result = await request<{ userId: string; accessToken: string }>('/api/users/recover', { method: 'POST', auth: false, body: { userId, recoverySecret } });
    await saveCloudIdentity({ userId, recoverySecret, accessToken: result.accessToken }); return result;
  },
  me: () => request<Record<string, unknown>>('/api/users/me'),
  getProgress: () => request<CloudEnvelope>('/api/progress'),
  saveProgress: (state: Record<string, unknown>, deviceId: string, baseVersion: number) => request<{ state: Record<string, unknown>; version: number }>('/api/progress', { method: 'PUT', body: { state, deviceId, baseVersion } }),
  resetProgress: () => request<{ version: number }>('/api/progress/reset', { method: 'POST', body: {} }),
  missionProgress: () => request<{ id: string; status: string }[]>('/api/missions/progress'),
  completeMission: (missionId: string) => request<{ firstCompletion: boolean }>(`/api/missions/${encodeURIComponent(missionId)}/complete`, { method: 'POST', body: {} }),
  rewards: () => request<{ id: string }[]>('/api/rewards'),
  unlockReward: (rewardId: string) => request(`/api/rewards/${encodeURIComponent(rewardId)}/unlock`, { method: 'POST', body: {} }),
  revealedLetters: () => request<{ id: string }[]>('/api/letters/revealed'),
  revealLetter: (letterId: string) => request(`/api/letters/${encodeURIComponent(letterId)}/reveal`, { method: 'POST', body: {} }),
};
