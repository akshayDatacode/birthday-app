import { getCloudIdentity, isPhoneIdentity, saveCloudIdentity } from './identityStore';

const baseUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
const TIMEOUT_MS = 20_000;
export const isCloudConfigured = () => !!baseUrl;

/** status 0 = the service could not be reached. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}
export const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');

type Options = { method?: 'GET' | 'POST' | 'PUT'; body?: unknown };

/** Nest replies with { message: string | string[] }. */
async function failure(response: Response): Promise<ApiError> {
  if (response.status === 429) return new ApiError(429, 'Too many attempts. Wait a minute and try again.');
  if (response.status >= 500) return new ApiError(response.status, 'The cloud service had a problem. Please try again later.');
  let message: unknown;
  try { message = ((await response.json()) as { message?: unknown }).message; } catch {}
  if (Array.isArray(message)) message = message.join(' ');
  return new ApiError(response.status, typeof message === 'string' && message && message !== 'Unauthorized' ? message : `Cloud request failed (${response.status}).`);
}

async function send<T>(path: string, { method = 'GET', body }: Options, token?: string): Promise<T> {
  if (!baseUrl) throw new ApiError(0, 'Cloud features are not set up in this build.');
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${baseUrl}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: abort.signal });
    if (!response.ok) throw await failure(response);
    return (response.status === 204 ? undefined : await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'Could not reach the cloud. Check your internet and try again.');
  } finally { clearTimeout(timer); }
}

export type Session = { userId: string; accessToken: string };

let registering: Promise<string> | null = null;
/** Registers this device's guest profile, or renews its token. Returns the token. */
function connectGuest(): Promise<string> {
  return registering ??= (async () => {
    try {
      const identity = await getCloudIdentity();
      if (isPhoneIdentity(identity)) return identity.accessToken;
      const { userId, recoverySecret } = identity;
      const { accessToken } = await send<Session>('/api/users/register', { method: 'POST', body: { userId, recoverySecret } });
      // the account may have been switched while the request was running
      if ((await getCloudIdentity()).userId === userId) await saveCloudIdentity({ ...identity, accessToken });
      return accessToken;
    } finally { registering = null; }
  })();
}

/** Sends as the current user. Guests reconnect silently; an expired phone session needs the password again. */
async function request<T>(path: string, options: Options = {}): Promise<T> {
  const identity = await getCloudIdentity();
  const expired = () => new ApiError(401, 'Your session has expired. Please log in again.');
  if (isPhoneIdentity(identity) && identity.expired) throw expired();
  try { return await send<T>(path, options, identity.accessToken ?? await connectGuest()); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    if (!isPhoneIdentity(identity)) return send<T>(path, options, await connectGuest());
    const latest = await getCloudIdentity();
    if (isPhoneIdentity(latest) && latest.accessToken === identity.accessToken) await saveCloudIdentity({ ...latest, expired: true });
    throw expired();
  }
}
const post = <T>(path: string, body: unknown = {}) => request<T>(path, { method: 'POST', body });
const put = <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body });

export type CloudEnvelope = {
  state: Record<string, unknown>; version: number; updatedAt: string | null;
  summary: { totalXp: number; completedMissions: number; unlockedRewards: number };
};
export type Profile = { id: string; display_name: string | null; created_at: string; updated_at: string };
export type Couple = { id: string; name: string; createdAt: string; members: { userId: string; displayName: string | null }[] };
export type Invitation = { coupleId: string; name: string; inviteCode: string; expiresAt: string };
export type MissionRecord = { id: string; status: string; completedAt: string };
export type RewardRecord = { id: string; isUnlocked: boolean; unlockedAt: string };
export type LetterRecord = { id: string; revealedAt: string };
export type ChallengeHistoryRecord = { challengeId: string; date: string; status: string; submissionText: string | null; completedAt: string };

export const apiClient = {
  health: () => send<{ status: string }>('/api/health', {}),

  // These return a session without storing it: services/cloud/session.ts decides what to do with it.
  signUp: (phoneNumber: string, password: string) => send<Session>('/api/auth/register', { method: 'POST', body: { phoneNumber, password } }),
  logIn: (phoneNumber: string, password: string) => send<Session>('/api/auth/login', { method: 'POST', body: { phoneNumber, password } }),
  recover: (userId: string, recoverySecret: string) => send<Session>('/api/users/recover', { method: 'POST', body: { userId, recoverySecret } }),

  me: () => request<Profile>('/api/users/me'),
  updateDisplayName: (displayName: string) => put<Profile>('/api/progress/fields', { fields: { displayName } }),

  getProgress: () => request<CloudEnvelope>('/api/progress'),
  getProgressWith: (token: string) => send<CloudEnvelope>('/api/progress', {}, token),
  saveProgress: (state: object, deviceId: string, baseVersion: number) => put<{ state: Record<string, unknown>; version: number }>('/api/progress', { state, deviceId, baseVersion }),
  resetProgress: () => post<{ version: number }>('/api/progress/reset'),

  currentCouple: () => request<{ couple: Couple | null }>('/api/couples/current'),
  createInvitation: (name?: string) => post<Invitation>('/api/couples/invitations', name ? { name } : {}),
  acceptInvitation: (inviteCode: string) => post<{ couple: Couple | null }>('/api/couples/invitations/accept', { inviteCode }),

  missionProgress: () => request<MissionRecord[]>('/api/missions/progress'),
  completeMission: (id: string) => post<{ firstCompletion: boolean }>(`/api/missions/${encodeURIComponent(id)}/complete`),
  challengeHistory: () => request<ChallengeHistoryRecord[]>('/api/challenges/history'),
  rewards: () => request<RewardRecord[]>('/api/rewards'),
  unlockReward: (id: string) => post<{ unlocked: boolean }>(`/api/rewards/${encodeURIComponent(id)}/unlock`),
  revealedLetters: () => request<LetterRecord[]>('/api/letters/revealed'),
  revealLetter: (id: string) => post<{ firstReveal: boolean }>(`/api/letters/${encodeURIComponent(id)}/reveal`),
};
