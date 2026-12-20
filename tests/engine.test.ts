// Run with: npm test   (Node 22.18+/24 runs TypeScript directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialState, hydrate, completeMission, canStartMission, recordGame, setFlag, visitMuseumRoom, recordSmile,
  drawFromBag, purchase, claimDaily, seedBucket, toggleBucket, addBucket, removeBucket, levelFor, daysUntilBirthday,
  completedMissionCount, type GameState, type MissionReward,
} from '../src/services/gameEngine.ts';

const rules = { achievementReward: { xp: 50, coins: 10 }, superstarXp: 1500, happinessQueenTaps: 10, museumRooms: 5 };
const note = { type: 'note' } as const;
const m = (id: number, xp = 50, coins = 10, surprise: MissionReward['surprise'] = note): MissionReward => ({ id, xp, coins, surprise });

test('completing a mission pays XP + coins once, and the first one unlocks an achievement', () => {
  const r1 = completeMission(initialState(), m(2), rules, 1);
  assert.equal(r1.outcome.firstTime, true);
  assert.deepEqual(r1.outcome.achievements, ['first-mission']);
  assert.equal(r1.state.xp, 50 + 50);
  assert.equal(r1.state.coins, 10 + 10);
  const r2 = completeMission(r1.state, m(2), rules, 2);
  assert.equal(r2.outcome.firstTime, false);
  assert.equal(r2.state, r1.state, 'replay must not change state');
});

test('mission surprises unlock letters / photos / notes', () => {
  let s = completeMission(initialState(), m(5, 50, 10, { type: 'letter', id: 'riddle-letter' }), rules, 1).state;
  s = completeMission(s, m(10, 75, 15, { type: 'photo', id: 'puzzle-photo' }), rules, 1).state;
  s = completeMission(s, m(3), rules, 1).state;
  assert.deepEqual(s.unlockedLetters, ['riddle-letter']);
  assert.deepEqual(s.unlockedPhotos, ['puzzle-photo']);
  assert.deepEqual(s.unlockedNotes, [3]);
});

test('final mission is locked until missions 1-22 are done, then grants Mission 23 achievement', () => {
  let s = initialState();
  assert.equal(canStartMission(s, 23), false);
  assert.equal(completeMission(s, m(23, 300, 50), rules, 1).outcome.firstTime, false);
  for (let i = 1; i <= 22; i++) s = completeMission(s, m(i), rules, 1).state;
  assert.equal(canStartMission(s, 23), true);
  const r = completeMission(s, m(23, 300, 50), rules, 2);
  assert.ok(r.outcome.achievements.includes('mission-23'));
  assert.equal(completedMissionCount(r.state), 23);
});

test('arcade: first win rewarded once, losses & replays never rewarded, best score kept', () => {
  const reward = { xp: 25, coins: 10 };
  let r = recordGame(initialState(), 'emoji-decoder', { won: false, score: 3 }, reward, rules, 1);
  assert.equal(r.state.coins, 0);
  r = recordGame(r.state, 'emoji-decoder', { won: true, score: 8 }, reward, rules, 1);
  assert.equal(r.outcome.firstTime, true);
  assert.equal(r.state.coins, 10);
  r = recordGame(r.state, 'emoji-decoder', { won: true, score: 6 }, reward, rules, 1);
  assert.equal(r.outcome.firstTime, false);
  assert.equal(r.state.coins, 10);
  assert.deepEqual(r.state.games['emoji-decoder'], { plays: 3, wins: 2, best: 8 });
});

test('heart collector unlocks on winning Catch My Love', () => {
  const r = recordGame(initialState(), 'catch-hearts', { won: true, score: 15 }, { xp: 25, coins: 10 }, rules, 1);
  assert.deepEqual(r.outcome.achievements, ['heart-collector']);
});

test('memory explorer / happiness queen / quiz champion / secret finder', () => {
  let s: GameState = initialState();
  for (const id of ['a', 'b', 'c', 'd']) s = visitMuseumRoom(s, id, rules, 1).state;
  s = visitMuseumRoom(s, 'a', rules, 1).state; // duplicate ignored
  assert.equal(s.achievements['memory-explorer'], undefined);
  const e = visitMuseumRoom(s, 'e', rules, 1);
  assert.deepEqual(e.outcome.achievements, ['memory-explorer']);
  s = e.state;
  for (let i = 0; i < 9; i++) s = recordSmile(s, rules, 1).state;
  assert.equal(s.achievements['happiness-queen'], undefined);
  assert.deepEqual(recordSmile(s, rules, 1).outcome.achievements, ['happiness-queen']);
  assert.deepEqual(setFlag(s, 'perfectQuiz', rules, 1).outcome.achievements, ['love-quiz-champion']);
  s = setFlag(s, 'secretCracked', rules, 1).state;
  assert.equal(s.achievements['secret-finder'], undefined, 'needs hidden hearts too');
  const r = completeMission(s, m(8, 75, 15), rules, 1);
  assert.ok(r.outcome.achievements.includes('secret-finder'));
});

test('superstar unlocks via XP, achievements cascade without double paying', () => {
  let s = { ...initialState(), xp: 1440 };
  const r = completeMission(s, m(1), rules, 1); // +50 → 1490, first-mission +50 → 1540 → superstar
  assert.ok(r.outcome.achievements.includes('birthday-superstar'));
  assert.equal(new Set(r.outcome.achievements).size, r.outcome.achievements.length);
  s = r.state;
  const again = completeMission(s, m(1), rules, 2);
  assert.equal(again.state.xp, s.xp);
});

test('shuffle bag: no repeats within a cycle, history covers everything, no back-to-back repeat across cycles', () => {
  let bag;
  const seen: number[] = [];
  for (let i = 0; i < 100; i++) { const d = drawFromBag(bag, 100); bag = d.bag; seen.push(d.index); }
  assert.equal(new Set(seen).size, 100);
  assert.equal(bag!.history.length, 100);
  let prev = seen[seen.length - 1];
  for (let i = 0; i < 500; i++) { const d = drawFromBag(bag, 100); assert.notEqual(d.index, prev); prev = d.index; bag = d.bag; }
  // shrinking the collection never yields out-of-range indexes
  for (let i = 0; i < 20; i++) { const d = drawFromBag(bag, 7); assert.ok(d.index < 7); bag = d.bag; }
  assert.equal(drawFromBag(undefined, 1).index, 0);
});

test('gift shop: validates coins, prevents duplicates, unlocks rewards, fixes mystery pick', () => {
  const s = { ...initialState(), coins: 45 };
  assert.deepEqual(purchase(s, { id: 'birthday-crown', price: 50 }, 1), { ok: false, error: 'insufficient' });
  const a = purchase(s, { id: 'love-letter', price: 20 }, 1);
  assert.ok(a.ok);
  if (!a.ok) return;
  assert.equal(a.state.coins, 25);
  assert.deepEqual(a.state.unlockedLetters, ['shop-letter']);
  assert.deepEqual(purchase(a.state, { id: 'love-letter', price: 20 }, 2), { ok: false, error: 'owned' });
  const mb = purchase({ ...a.state, coins: 100 }, { id: 'mystery-box', price: 40 }, 3, { mysteryCount: 4, rand: () => 0.99 });
  assert.ok(mb.ok && mb.state.purchases['mystery-box'].pick === 3);
  assert.deepEqual(purchase({ ...a.state, coins: 500 }, { id: 'golden-ticket', price: 100 }, 3, { unlocked: false }), { ok: false, error: 'locked' });
  assert.deepEqual(purchase({ ...a.state, coins: 500 }, { id: 'x', price: NaN }, 3), { ok: false, error: 'insufficient' });
});

test('daily bonus once per day', () => {
  const a = claimDaily(initialState(), '2026-12-23', 5);
  assert.equal(a.state.coins, 5);
  assert.equal(claimDaily(a.state, '2026-12-23', 5).outcome.firstTime, false);
  assert.equal(claimDaily(a.state, '2026-12-24', 5).state.coins, 10);
});

test('bucket list: seed once, toggle, add custom (dedupe, trim), only custom removable', () => {
  let s = seedBucket(initialState(), ['A', 'B']);
  assert.equal(seedBucket(s, ['X']).bucket!.length, 2);
  const t = toggleBucket(s, 'd0', 5);
  assert.equal(t.nowDone, true);
  s = t.state;
  assert.equal(s.bucket![0].doneAt, 5);
  s = addBucket(s, '  Paris trip  ', 9);
  s = addBucket(s, 'paris trip', 10);
  s = addBucket(s, '   ', 11);
  assert.equal(s.bucket!.length, 3);
  assert.equal(s.bucket![2].text, 'Paris trip');
  s = removeBucket(s, 'd1');
  assert.equal(s.bucket!.length, 3, 'default items cannot be removed');
  s = removeBucket(s, s.bucket![2].id);
  assert.equal(s.bucket!.length, 2);
});

test('hydrate tolerates garbage & old shapes', () => {
  assert.deepEqual(hydrate(null), initialState());
  const h = hydrate({ xp: -5, coins: 'a', missions: { 1: 3 }, bucket: 'nope' });
  assert.equal(h.xp, 0);
  assert.equal(h.coins, 0);
  assert.equal(h.bucket, null);
  assert.equal(completedMissionCount(h), 1);
});

test('levels and birthday countdown', () => {
  const lv = [{ xp: 0, title: 'a' }, { xp: 100, title: 'b' }, { xp: 300, title: 'c' }];
  assert.equal(levelFor(0, lv).title, 'a');
  assert.equal(levelFor(200, lv).progress, 0.5);
  assert.equal(levelFor(999, lv).next, null);
  assert.equal(daysUntilBirthday(new Date(2026, 11, 20), 12, 23), 3);
  assert.equal(daysUntilBirthday(new Date(2026, 11, 23, 22), 12, 23), 0);
  assert.equal(daysUntilBirthday(new Date(2026, 11, 24), 12, 23), 364);
});
