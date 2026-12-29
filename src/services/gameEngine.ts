// Pure gamification engine: no React, no storage, no config imports.
// Every function takes a state and returns a NEW state plus what happened, so it is easy to test
// (see tests/engine.test.ts) and impossible to double-award.

export const TOTAL_MISSIONS = 23;
export const FINAL_MISSION_ID = 23;

export type Bag = {
  /** indexes drawn in the current cycle (no repeats until every item has been shown) */
  cycle: number[];
  /** every distinct index ever revealed, in first-seen order (for "revisit" lists & counters) */
  history: number[];
  /** last drawn index (never repeated twice in a row, even across cycles) */
  last: number | null;
};

export type BucketItem = { id: string; text: string; done: boolean; custom: boolean; doneAt?: number };

export type GameState = {
  v: 1;
  xp: number;
  coins: number;
  /** mission id -> completion timestamp */
  missions: Record<string, number>;
  /** arcade game id -> stats */
  games: Record<string, { plays: number; wins: number; best: number }>;
  /** arcade games whose first-win reward was already paid */
  rewardedGames: string[];
  /** achievement id -> unlock timestamp */
  achievements: Record<string, number>;
  /** gift id -> purchase info */
  purchases: Record<string, { at: number; pick?: number }>;
  unlockedLetters: string[];
  unlockedPhotos: string[];
  /** surprise notes unlocked from missions (mission ids) */
  unlockedNotes: number[];
  bags: Record<string, Bag>;
  museumVisited: string[];
  smiles: number;
  perfectQuiz: boolean;
  secretCracked: boolean;
  /** null until first opened, then seeded from config */
  bucket: BucketItem[] | null;
  bucketTop: string[];
  dreamDate: string[] | null;
  adventure: string | null;
  dailyClaimed: string | null;
  timelineSeen: number[];
  /** today's pinned happiness challenge, so it never changes within a day */
  challengeDaily: ChallengeAssignment | null;
  /** local day key -> completed happiness challenge (one per day) */
  challengeLog: Record<string, ChallengeRecord>;
};

export type ChallengeAssignment = { date: string; challengeId: string };
export type SubmissionMedia = { type: 'photo' | 'audio' | 'video'; uri: string };
export type ChallengeRecord = {
  challengeId: string;
  date: string;
  completedAt: number;
  xp: number;
  text?: string;
  /** a file on the device that completed it: never uploaded */
  media?: SubmissionMedia;
};

export const initialState = (): GameState => ({
  v: 1, xp: 0, coins: 0, missions: {}, games: {}, rewardedGames: [], achievements: {}, purchases: {},
  unlockedLetters: [], unlockedPhotos: [], unlockedNotes: [], bags: {}, museumVisited: [], smiles: 0,
  perfectQuiz: false, secretCracked: false, bucket: null, bucketTop: [], dreamDate: null, adventure: null,
  dailyClaimed: null, timelineSeen: [], challengeDaily: null, challengeLog: {},
});

/** Merge whatever was stored (possibly an older/partial shape) onto a fresh state. */
export function hydrate(raw: unknown): GameState {
  const base = initialState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<GameState>;
  const num = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d);
  return {
    ...base,
    ...r,
    v: 1,
    xp: num(r.xp, 0),
    coins: num(r.coins, 0),
    missions: { ...(r.missions ?? {}) },
    games: { ...(r.games ?? {}) },
    achievements: { ...(r.achievements ?? {}) },
    purchases: { ...(r.purchases ?? {}) },
    bags: { ...(r.bags ?? {}) },
    rewardedGames: Array.isArray(r.rewardedGames) ? r.rewardedGames : [],
    unlockedLetters: Array.isArray(r.unlockedLetters) ? r.unlockedLetters : [],
    unlockedPhotos: Array.isArray(r.unlockedPhotos) ? r.unlockedPhotos : [],
    unlockedNotes: Array.isArray(r.unlockedNotes) ? r.unlockedNotes : [],
    museumVisited: Array.isArray(r.museumVisited) ? r.museumVisited : [],
    bucketTop: Array.isArray(r.bucketTop) ? r.bucketTop : [],
    timelineSeen: Array.isArray(r.timelineSeen) ? r.timelineSeen : [],
    bucket: Array.isArray(r.bucket) ? r.bucket : null,
    challengeDaily: r.challengeDaily && typeof r.challengeDaily.date === 'string' && typeof r.challengeDaily.challengeId === 'string' ? r.challengeDaily : null,
    challengeLog: r.challengeLog && typeof r.challengeLog === 'object' && !Array.isArray(r.challengeLog) ? { ...r.challengeLog } : {},
  };
}

// ───────────────────────────── rules ─────────────────────────────

export type Rules = {
  achievementReward: { xp: number; coins: number };
  superstarXp: number;
  happinessQueenTaps: number;
  museumRooms: number;
};

export type Outcome = {
  /** true if this action actually paid out (false on replays / duplicates) */
  firstTime: boolean;
  xp: number;
  coins: number;
  achievements: string[];
};

const noGain = (firstTime = false): Outcome => ({ firstTime, xp: 0, coins: 0, achievements: [] });

const ACHIEVEMENT_CHECKS: Record<string, (s: GameState, r: Rules) => boolean> = {
  'first-mission': s => Object.keys(s.missions).length >= 1,
  'heart-collector': s => (s.games['catch-hearts']?.wins ?? 0) > 0 || !!s.missions['1'],
  'memory-explorer': (s, r) => s.museumVisited.length >= r.museumRooms,
  'love-quiz-champion': s => s.perfectQuiz,
  'happiness-queen': (s, r) => s.smiles >= r.happinessQueenTaps,
  'secret-finder': s => !!s.missions['8'] && s.secretCracked,
  'birthday-superstar': (s, r) => s.xp >= r.superstarXp,
  'mission-23': s => isMissionComplete(s, FINAL_MISSION_ID),
};
export const ACHIEVEMENT_IDS = Object.keys(ACHIEVEMENT_CHECKS);

/** Unlocks every achievement whose condition is now met (paying its reward once). Loops because rewards add XP. */
export function evaluateAchievements(s: GameState, rules: Rules, now: number): { state: GameState; unlocked: string[]; xp: number; coins: number } {
  let state = s;
  const unlocked: string[] = [];
  let xp = 0, coins = 0;
  for (let pass = 0; pass < ACHIEVEMENT_IDS.length; pass++) {
    const fresh = ACHIEVEMENT_IDS.filter(id => !state.achievements[id] && ACHIEVEMENT_CHECKS[id](state, rules));
    if (!fresh.length) break;
    const achievements = { ...state.achievements };
    fresh.forEach(id => (achievements[id] = now));
    const gx = rules.achievementReward.xp * fresh.length, gc = rules.achievementReward.coins * fresh.length;
    state = { ...state, achievements, xp: state.xp + gx, coins: state.coins + gc };
    unlocked.push(...fresh); xp += gx; coins += gc;
  }
  return { state, unlocked, xp, coins };
}

function withAchievements(state: GameState, base: Outcome, rules: Rules, now: number): { state: GameState; outcome: Outcome } {
  const ev = evaluateAchievements(state, rules, now);
  return { state: ev.state, outcome: { ...base, xp: base.xp + ev.xp, coins: base.coins + ev.coins, achievements: ev.unlocked } };
}

// ───────────────────────────── missions ─────────────────────────────

export const isMissionComplete = (s: GameState, id: number) => !!s.missions[String(id)];
export const completedMissionCount = (s: GameState) => Object.keys(s.missions).length;

/** The final mission only opens once every other mission is done. */
export function canStartMission(s: GameState, id: number): boolean {
  if (id !== FINAL_MISSION_ID) return true;
  for (let i = 1; i < FINAL_MISSION_ID; i++) if (!isMissionComplete(s, i)) return false;
  return true;
}

export type MissionReward = {
  id: number;
  xp: number;
  coins: number;
  surprise: { type: 'note' } | { type: 'letter'; id: string } | { type: 'photo'; id: string };
};

export function completeMission(s: GameState, m: MissionReward, rules: Rules, now: number): { state: GameState; outcome: Outcome } {
  if (isMissionComplete(s, m.id) || !canStartMission(s, m.id)) return { state: s, outcome: noGain(false) };
  let state: GameState = { ...s, xp: s.xp + m.xp, coins: s.coins + m.coins, missions: { ...s.missions, [String(m.id)]: now } };
  state = unlockSurprise(state, m.id, m.surprise);
  return withAchievements(state, { firstTime: true, xp: m.xp, coins: m.coins, achievements: [] }, rules, now);
}

function unlockSurprise(s: GameState, missionId: number, sur: MissionReward['surprise']): GameState {
  if (sur.type === 'letter') return unlockLetter(s, sur.id);
  if (sur.type === 'photo') return unlockPhoto(s, sur.id);
  return s.unlockedNotes.includes(missionId) ? s : { ...s, unlockedNotes: [...s.unlockedNotes, missionId] };
}
export const unlockLetter = (s: GameState, id: string): GameState => (s.unlockedLetters.includes(id) ? s : { ...s, unlockedLetters: [...s.unlockedLetters, id] });
export const unlockPhoto = (s: GameState, id: string): GameState => (s.unlockedPhotos.includes(id) ? s : { ...s, unlockedPhotos: [...s.unlockedPhotos, id] });

// ───────────────────────────── arcade ─────────────────────────────

/** Records a play. Pays the arcade reward only on the FIRST win of each game. */
export function recordGame(s: GameState, gameId: string, result: { won: boolean; score: number }, reward: { xp: number; coins: number }, rules: Rules, now: number): { state: GameState; outcome: Outcome } {
  const prev = s.games[gameId] ?? { plays: 0, wins: 0, best: 0 };
  const stats = { plays: prev.plays + 1, wins: prev.wins + (result.won ? 1 : 0), best: Math.max(prev.best, result.score) };
  let state: GameState = { ...s, games: { ...s.games, [gameId]: stats } };
  let base = noGain(false);
  if (result.won && !s.rewardedGames.includes(gameId)) {
    state = { ...state, xp: state.xp + reward.xp, coins: state.coins + reward.coins, rewardedGames: [...state.rewardedGames, gameId] };
    base = { firstTime: true, xp: reward.xp, coins: reward.coins, achievements: [] };
  }
  return withAchievements(state, base, rules, now);
}

// ───────────────────────────── flags & counters ─────────────────────────────

export function setFlag(s: GameState, flag: 'perfectQuiz' | 'secretCracked', rules: Rules, now: number) {
  if (s[flag]) return { state: s, outcome: noGain(false) };
  return withAchievements({ ...s, [flag]: true }, noGain(true), rules, now);
}
export function visitMuseumRoom(s: GameState, roomId: string, rules: Rules, now: number) {
  if (s.museumVisited.includes(roomId)) return { state: s, outcome: noGain(false) };
  return withAchievements({ ...s, museumVisited: [...s.museumVisited, roomId] }, noGain(true), rules, now);
}
export function recordSmile(s: GameState, rules: Rules, now: number) {
  return withAchievements({ ...s, smiles: s.smiles + 1 }, noGain(true), rules, now);
}
export function markTimeline(s: GameState, idx: number): GameState {
  return s.timelineSeen.includes(idx) ? s : { ...s, timelineSeen: [...s.timelineSeen, idx] };
}

/** Daily surprise bonus: once per calendar day. */
export function claimDaily(s: GameState, dayKey: string, coins: number): { state: GameState; outcome: Outcome } {
  if (s.dailyClaimed === dayKey) return { state: s, outcome: noGain(false) };
  return { state: { ...s, dailyClaimed: dayKey, coins: s.coins + coins }, outcome: { firstTime: true, xp: 0, coins, achievements: [] } };
}

// ───────────────────────────── no-repeat random ("shuffle bag") ─────────────────────────────

export const emptyBag = (): Bag => ({ cycle: [], history: [], last: null });

/**
 * Draws a random index in [0, size) that has not been shown in the current cycle.
 * When every item has been shown, a new cycle starts (but the last item is never repeated twice in a row).
 */
export function drawFromBag(bag: Bag | undefined, size: number, rand: () => number = Math.random): { bag: Bag; index: number } {
  if (size <= 0) throw new Error('drawFromBag: empty collection');
  const b = bag ?? emptyBag();
  let cycle = b.cycle.filter(i => i < size);
  let avail = range(size).filter(i => !cycle.includes(i));
  if (!avail.length) {
    cycle = [];
    avail = range(size).filter(i => size === 1 || i !== b.last);
  }
  const index = avail[Math.min(avail.length - 1, Math.floor(rand() * avail.length))];
  const history = b.history.filter(i => i < size);
  return { index, bag: { cycle: [...cycle, index], history: history.includes(index) ? history : [...history, index], last: index } };
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// ───────────────────────────── gift shop ─────────────────────────────

export type PurchaseError = 'owned' | 'insufficient' | 'locked';
export type ShopGift = { id: string; price: number };

export function purchase(s: GameState, gift: ShopGift, now: number, opts: { mysteryCount?: number; rand?: () => number; unlocked?: boolean } = {}):
  { ok: true; state: GameState } | { ok: false; error: PurchaseError } {
  if (s.purchases[gift.id]) return { ok: false, error: 'owned' };
  if (opts.unlocked === false) return { ok: false, error: 'locked' };
  if (!Number.isFinite(gift.price) || gift.price < 0 || s.coins < gift.price) return { ok: false, error: 'insufficient' };
  const rand = opts.rand ?? Math.random;
  const info: { at: number; pick?: number } = { at: now };
  if (gift.id === 'mystery-box' && opts.mysteryCount) info.pick = Math.floor(rand() * opts.mysteryCount) % opts.mysteryCount;
  let state: GameState = { ...s, coins: s.coins - gift.price, purchases: { ...s.purchases, [gift.id]: info } };
  if (gift.id === 'love-letter') state = unlockLetter(state, 'shop-letter');
  if (gift.id === 'memory-box') state = unlockPhoto(state, 'memory-box');
  return { ok: true, state };
}

// ───────────────────────────── happiness challenge ─────────────────────────────

export const MAX_CHALLENGE_TEXT = 500;

export function assignChallenge(s: GameState, date: string, challengeId: string): GameState {
  if (s.challengeDaily?.date === date && s.challengeDaily.challengeId === challengeId) return s;
  return { ...s, challengeDaily: { date, challengeId } };
}

/** Completes the challenge of one day. A second call for the same day changes nothing and pays nothing. */
export function completeChallenge(s: GameState, input: { date: string; challengeId: string; xp: number; text?: string; media?: SubmissionMedia }, rules: Rules, now: number): { state: GameState; outcome: Outcome } {
  if (s.challengeLog[input.date]) return { state: s, outcome: noGain(false) };
  const text = input.text?.trim().slice(0, MAX_CHALLENGE_TEXT);
  const record: ChallengeRecord = {
    challengeId: input.challengeId, date: input.date, completedAt: now, xp: input.xp,
    ...(text ? { text } : {}), ...(input.media ? { media: input.media } : {}),
  };
  const state = { ...s, xp: s.xp + input.xp, challengeLog: { ...s.challengeLog, [input.date]: record } };
  return withAchievements(state, { firstTime: true, xp: input.xp, coins: 0, achievements: [] }, rules, now);
}

// ───────────────────────────── bucket list ─────────────────────────────

export function seedBucket(s: GameState, defaults: string[]): GameState {
  if (s.bucket) return s;
  return { ...s, bucket: defaults.map((text, i) => ({ id: `d${i}`, text, done: false, custom: false })) };
}
export function toggleBucket(s: GameState, id: string, now: number): { state: GameState; nowDone: boolean } {
  const list = s.bucket ?? [];
  let nowDone = false;
  const bucket = list.map(it => {
    if (it.id !== id) return it;
    nowDone = !it.done;
    return { ...it, done: nowDone, doneAt: nowDone ? now : undefined };
  });
  return { state: { ...s, bucket }, nowDone };
}
export function addBucket(s: GameState, text: string, now: number): GameState {
  const t = text.trim().slice(0, 120);
  if (!t) return s;
  const list = s.bucket ?? [];
  if (list.some(i => i.text.toLowerCase() === t.toLowerCase())) return s;
  return { ...s, bucket: [...list, { id: `c${now}`, text: t, done: false, custom: true }] };
}
export function removeBucket(s: GameState, id: string): GameState {
  return { ...s, bucket: (s.bucket ?? []).filter(i => !(i.id === id && i.custom)), bucketTop: s.bucketTop.filter(x => x !== id) };
}

// ───────────────────────────── levels ─────────────────────────────

export function levelFor(xp: number, levels: { xp: number; title: string }[]) {
  let i = 0;
  for (let k = 0; k < levels.length; k++) if (xp >= levels[k].xp) i = k;
  const cur = levels[i], next = levels[i + 1];
  const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { index: i, level: i + 1, title: cur.title, next: next ?? null, progress: Math.max(0, Math.min(1, progress)) };
}

/** Local calendar day key, e.g. "2026-12-23". */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Days until the next birthday (0 = today). */
export function daysUntilBirthday(today: Date, month: number, day: number): number {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let b = new Date(t.getFullYear(), month - 1, day);
  if (b < t) b = new Date(t.getFullYear() + 1, month - 1, day);
  return Math.round((b.getTime() - t.getTime()) / 86400000);
}
