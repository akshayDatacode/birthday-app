// Pure account rules: no React, no storage, no network (see tests/account.test.ts).
// The limits mirror the backend DTOs, so people get a clear message before a request is made.
import type { GameState } from '../gameEngine';

export const normalisePhone = (raw: string) => raw.replace(/[\s().-]/g, '');

export function phoneError(raw: string): string | null {
  const phone = normalisePhone(raw);
  if (!phone) return 'Enter your phone number.';
  if (!phone.startsWith('+')) return 'Start with + and your country code, for example +91.';
  return /^\+[1-9]\d{7,14}$/.test(phone) ? null : 'That phone number does not look right.';
}
export function passwordError(password: string): string | null {
  if (password.length < 12) return 'Use at least 12 characters.';
  return password.length > 128 ? 'Use at most 128 characters.' : null;
}
export function nameError(name: string): string | null {
  const length = name.trim().length;
  if (!length) return 'Enter a name.';
  return length > 120 ? 'Use at most 120 characters.' : null;
}
export function inviteCodeError(code: string): string | null {
  return /^[A-Za-z0-9_-]{43}$/.test(code.trim()) ? null : 'Paste the complete invite code.';
}

export function parseRecoveryCode(text: string): { userId: string; recoverySecret: string } | null {
  try {
    const { userId, recoverySecret } = JSON.parse(text) as Record<string, unknown>;
    if (typeof userId !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId)) return null;
    if (typeof recoverySecret !== 'string' || recoverySecret.length < 32 || recoverySecret.length > 128) return null;
    return { userId, recoverySecret };
  } catch { return null; }
}

/** Anything worth keeping? Used to decide whether to offer "add this phone's progress". */
export function hasProgress(s: GameState): boolean {
  return s.xp > 0 || s.coins > 0 || s.smiles > 0 || Object.keys(s.missions).length > 0 || Object.keys(s.games).length > 0
    || Object.keys(s.bags).length > 0 || s.museumVisited.length > 0 || s.timelineSeen.length > 0 || s.unlockedLetters.length > 0
    || !!s.dreamDate || !!s.adventure || (s.bucket ?? []).some(b => b.done || b.custom);
}

// Ids the backend records. Others (such as the shop's 'memory-box' photo) only travel inside the synced state.
const PHOTO_IDS = ['puzzle-photo', 'hidden-photo'];
export type CloudEvent = { type: 'mission' | 'letter' | 'reward'; id: string };

/** What was newly earned between two states, as the individual records the backend keeps. */
export function newCloudEvents(before: GameState, after: GameState): CloudEvent[] {
  const added = <T,>(a: T[], b: T[]) => (a === b ? [] : b.filter(x => !a.includes(x)));
  const letters = added(before.unlockedLetters, after.unlockedLetters);
  return [
    ...added(Object.keys(before.missions), Object.keys(after.missions)).map(id => ({ type: 'mission' as const, id })),
    ...letters.map(id => ({ type: 'letter' as const, id })),
    ...letters.map(id => ({ type: 'reward' as const, id: `letter:${id}` })),
    ...added(before.unlockedPhotos, after.unlockedPhotos).filter(id => PHOTO_IDS.includes(id)).map(id => ({ type: 'reward' as const, id: `photo:${id}` })),
    ...added(before.unlockedNotes, after.unlockedNotes).map(id => ({ type: 'reward' as const, id: `note:${id}` })),
    ...added(Object.keys(before.purchases), Object.keys(after.purchases)).map(id => ({ type: 'reward' as const, id: `purchase:${id}` })),
  ];
}
