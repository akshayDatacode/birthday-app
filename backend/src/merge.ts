export function isObject(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
export function objectKeys(value: unknown): string[] { return isObject(value) ? Object.keys(value) : []; }
export function arrayValues(value: unknown): Array<string | number> { return Array.isArray(value) ? value.filter((item): item is string | number => typeof item === 'string' || typeof item === 'number') : []; }
export function stringValues(value: unknown): string[] { return arrayValues(value).filter((item): item is string => typeof item === 'string'); }
export function mergeState(old: Record<string, unknown>, incoming: Record<string, unknown>, acceptMutable: boolean) {
  const merged: Record<string, unknown> = acceptMutable ? { ...old, ...incoming } : { ...incoming, ...old };
  for (const key of ['missions','achievements','purchases','bags','games']) {
    const a = isObject(old[key]) ? old[key] as Record<string, unknown> : {}; const b = isObject(incoming[key]) ? incoming[key] as Record<string, unknown> : {};
    merged[key] = acceptMutable ? { ...a, ...b } : { ...b, ...a };
    if (key === 'missions' || key === 'achievements') for (const id of Object.keys(a)) if (id in b) (merged[key] as Record<string, unknown>)[id] = Math.max(Number(a[id])||0, Number(b[id])||0);
  }
  for (const key of ['unlockedLetters','unlockedPhotos','unlockedNotes','rewardedGames','museumVisited','timelineSeen']) merged[key] = [...new Set([...arrayValues(old[key]), ...arrayValues(incoming[key])])];
  if (!acceptMutable) for (const key of ['bucket','bucketTop','dreamDate','adventure','dailyClaimed','perfectQuiz','secretCracked','smiles']) merged[key] = old[key] ?? incoming[key];
  // one challenge record per day: union of both sides, the first completion wins (so it can't be replaced or re-paid)
  const log: Record<string, unknown> = {};
  for (const side of [old.challengeLog, incoming.challengeLog]) {
    if (!isObject(side)) continue;
    for (const [date, record] of Object.entries(side)) {
      if (!isChallengeRecord(date, record)) continue;
      const kept = log[date] as { completedAt: number } | undefined;
      if (!kept || record.completedAt < kept.completedAt) log[date] = record;
    }
  }
  merged.challengeLog = log;
  if (!acceptMutable) merged.challengeDaily = old.challengeDaily ?? incoming.challengeDaily;
  merged.xp = Math.max(Number(old.xp)||0, Number(incoming.xp)||0); merged.coins = Math.max(Number(old.coins)||0, Number(incoming.coins)||0);
  return merged;
}

export type ChallengeRecord = { challengeId: string; date: string; completedAt: number; xp: number; text?: string };
export function isChallengeRecord(date: string, value: unknown): value is ChallengeRecord {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date) || !isObject(value)) return false;
  const day = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(date)
    && value.date === date
    && typeof value.challengeId === 'string' && /^[a-z0-9-]{1,60}$/.test(value.challengeId)
    && typeof value.completedAt === 'number' && Number.isFinite(value.completedAt) && value.completedAt > 0 && value.completedAt < 1e14
    && typeof value.xp === 'number' && Number.isInteger(value.xp) && value.xp >= 0 && value.xp <= 1000
    && (value.text === undefined || (typeof value.text === 'string' && value.text.length <= 500));
}
