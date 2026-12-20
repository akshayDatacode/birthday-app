// Validates birthdayConfig.ts so a typo while personalising can't break a screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// birthdayConfig uses require() for images/audio (Metro handles those). Stub it for Node.
(globalThis as any).require = (p: string) => ({ asset: p });
const { birthdayConfig: c } = await import('../src/config/birthdayConfig.ts');
const { ACHIEVEMENT_IDS } = await import('../src/services/gameEngine.ts');

test('23 missions, ids 1..23, 6/6/5/6 split, every surprise exists', () => {
  assert.deepEqual(c.missions.map(m => m.id), Array.from({ length: 23 }, (_, i) => i + 1));
  const count = (cat: string) => c.missions.filter(m => m.category === cat).length;
  assert.deepEqual([count('fun'), count('love'), count('memory'), count('future')], [6, 6, 5, 6]);
  for (const m of c.missions) {
    assert.ok(m.xp > 0 && m.coins > 0, `mission ${m.id} reward`);
    if (m.surprise.type === 'letter') assert.ok(c.secretLetters[m.surprise.id], `letter ${m.surprise.id}`);
    if (m.surprise.type === 'photo') assert.ok(c.secretPhotos[m.surprise.id], `photo ${m.surprise.id}`);
    if (m.activity.kind === 'quiz') assert.ok(c.quizzes[m.activity.quiz], `quiz ${m.activity.quiz}`);
    if (m.activity.kind === 'sealedLetter') assert.ok(c.secretLetters[m.activity.letterId]);
    if (m.activity.kind === 'hiddenPhoto') assert.ok(c.secretPhotos[m.activity.photoId]);
  }
  assert.ok(c.secretLetters['shop-letter'] && c.secretPhotos['memory-box'] && c.secretLetters[c.arcade.secretCode.reward.id]);
});

test('100 unique reasons, 30+ fortunes, 25 bucket items, happiness covers all 7 types', () => {
  assert.equal(c.reasons.length, 100);
  assert.equal(new Set(c.reasons).size, 100);
  assert.ok(c.fortunes.length >= 30);
  assert.equal(c.bucketList.length, 25);
  const types = new Set(c.happiness.map(h => h.type));
  for (const t of ['compliment', 'joke', 'love', 'memory', 'challenge', 'question', 'hug']) assert.ok(types.has(t as any), t);
});

test('quiz & game answers are in range', () => {
  for (const [id, q] of Object.entries(c.quizzes)) for (const x of q.questions) assert.ok(x.answer >= 0 && x.answer < x.options.length, `${id}: ${x.q}`);
  for (const x of c.arcade.emojiDecoder) assert.ok(x.answer < x.options.length, x.emoji);
  assert.equal(c.arcade.emojiDecoder.length, 10);
  assert.ok(c.favouriteMemory.answer < c.favouriteMemory.options.length);
  for (const code of [c.secretHeart.code, c.arcade.secretCode.code]) assert.match(code, /^\d{4}$/);
  assert.equal(c.secretHeart.clues.length, 4);
  assert.equal(c.arcade.secretCode.clues.length, 4);
  const hh = c.hiddenHearts;
  assert.equal(new Set(hh.heartsUnder).size, 5);
  for (const i of hh.heartsUnder) assert.ok(i < hh.objects.length);
  assert.ok(c.arcade.memoryPuzzle.pairs.length >= 4);
  assert.ok(c.arcade.loveWheel.length >= 4 && c.adventures.length >= 4);
});

test('museum, voice box, shop, achievements, schedule', () => {
  assert.equal(c.museum.length, 5);
  for (const r of c.museum) assert.ok(r.exhibits.length > 0, r.id);
  for (const n of c.voiceNotes) assert.ok(c.voiceCategories[n.category], n.id);
  assert.equal(Object.keys(c.voiceCategories).length, 7);
  assert.deepEqual(c.gifts.map(g => [g.id, g.price]), [['pink-heart', 10], ['love-letter', 20], ['memory-box', 30], ['mystery-box', 40], ['birthday-crown', 50], ['golden-ticket', 100]]);
  assert.deepEqual(c.achievements.map(a => a.id).sort(), [...ACHIEVEMENT_IDS].sort());
  // (the 24-hour schedule screen is not built yet, so schedule routes are not checked here)
  // levels ascending
  c.levels.forEach((l, i) => i && assert.ok(l.xp > c.levels[i - 1].xp));
});

test('total coins available can buy every gift', () => {
  const missionCoins = c.missions.reduce((a, m) => a + m.coins, 0);
  const total = missionCoins + 8 * c.arcadeReward.coins + c.achievements.length * c.achievementReward.coins;
  const shop = c.gifts.reduce((a, g) => a + g.price, 0);
  assert.ok(total >= shop, `${total} coins < shop ${shop}`);
  const totalXp = c.missions.reduce((a, m) => a + m.xp, 0);
  assert.ok(totalXp >= c.superstarXp, 'superstar must be reachable from missions alone');
});

function listRoutes(dir: string, prefix = ''): RegExp[] {
  const out: RegExp[] = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { out.push(...listRoutes(p, `${prefix}/${f}`)); continue; }
    if (!f.endsWith('.tsx') || f.startsWith('_')) continue;
    const name = f.replace(/\.tsx$/, '');
    const route = (name === 'index' ? prefix || '/' : `${prefix}/${name}`).replace(/\[[^\]]+\]/g, '[^/]+');
    out.push(new RegExp(`^${route}$`));
  }
  return out;
}
