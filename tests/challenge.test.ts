import { test } from 'node:test';
import assert from 'node:assert/strict';
import { completeChallenge, hydrate, initialState } from '../src/services/gameEngine.ts';
import { challengeNumber, selectChallenge, submissionControls } from '../src/services/challenge/selection.ts';
import { buildShareMessage, normaliseWhatsAppNumber, openWhatsApp, shareImage, whatsAppUrls } from '../src/services/challenge/share.ts';
import { mergeState } from '../backend/src/merge.ts';

(globalThis as any).require = (p: string) => ({ asset: p });
const { birthdayConfig } = await import('../src/config/birthdayConfig.ts');
const hc = birthdayConfig.happinessChallenge;
const list = hc.challenges;
const rules = { achievementReward: { xp: 50, coins: 10 }, superstarXp: 1500, happinessQueenTaps: 10, museumRooms: 5 };
const day = (i: number) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);

test('catalogue: unique ids, valid fields, every category used', () => {
  assert.equal(new Set(list.map(c => c.id)).size, list.length);
  for (const c of list) {
    assert.match(c.id, /^[a-z0-9-]{1,60}$/);
    assert.ok(c.submissionTypes.length && c.xpReward > 0 && c.xpReward <= 1000, c.id);
    assert.doesNotMatch(`${c.description} ${c.successMessage}`, /\b(tum|tumhe|tumhari|tumhara)\b/i, c.id);
  }
  assert.equal(new Set(list.map(c => c.category)).size, 10);
});

test('selection: stable within a day, rotates daily in order, never repeats back to back', () => {
  const a = selectChallenge(list, '2026-12-29')!;
  assert.equal(selectChallenge(list, '2026-12-29')!.id, a.id);
  assert.equal(selectChallenge(list, '2026-12-30')!.id, list[(list.indexOf(a) + 1) % list.length].id);
  for (let i = 0; i < 100; i++) assert.notEqual(selectChallenge(list, day(i))!.id, selectChallenge(list, day(i + 1))!.id);
  // yesterday's pick is skipped if the rotation lands on it again (e.g. catalogue was edited)
  assert.notEqual(selectChallenge(list, '2026-12-29', { date: '2026-12-28', challengeId: a.id })!.id, a.id);
});

test('selection: pinned assignment wins today; inactive and empty catalogues are handled', () => {
  assert.equal(selectChallenge(list, '2026-12-29', { date: '2026-12-29', challengeId: list[3].id })!.id, list[3].id);
  const off = list.map((c, i) => ({ ...c, active: i === 2 }));
  for (let i = 0; i < 5; i++) assert.equal(selectChallenge(off, day(i), { date: day(i), challengeId: list[0].id })!.id, list[2].id);
  assert.equal(selectChallenge([], '2026-12-29'), null);
  assert.equal(selectChallenge(list.map(c => ({ ...c, active: false })), '2026-12-29'), null);
  assert.equal(challengeNumber(list, list[2].id), '#003');
});

test('submission controls follow the challenge types and the feature flags', () => {
  const voice = list.find(c => c.id === 'favourite-awaaz')!;
  assert.deepEqual(submissionControls(voice, hc), { text: true, photo: false, audio: true, video: false });
  assert.equal(submissionControls(voice, { ...hc, enableAudioSubmission: false }).audio, false);
  assert.deepEqual(submissionControls(list.find(c => c.id === 'pani-break')!, hc), { text: false, photo: false, audio: false, video: false });
});

test('WhatsApp: number validation, encoding and fallbacks', async () => {
  assert.equal(normaliseWhatsAppNumber('+91 98765-43210'), '919876543210');
  assert.equal(normaliseWhatsAppNumber('0091 9876543210'), '919876543210');
  for (const bad of ['91XXXXXXXXXX', '', '12345', 'call me', '0987654321']) assert.equal(normaliseWhatsAppNumber(bad), null, bad);
  const message = buildShareMessage({ number: '#001', title: 'A & B', emoji: '🎙️', description: 'x? y=1 #z', id: 'a', date: '29 December 2026', nickname: 'Buggu', brand: 'B' });
  const urls = whatsAppUrls('919876543210', message);
  assert.equal(new URL(urls.web).searchParams.get('text'), message);
  assert.ok(urls.app.startsWith('whatsapp://send?phone=919876543210&text='));
  assert.ok(whatsAppUrls(null, 'hi').web.startsWith('https://wa.me/?text='));
  const opened: string[] = [];
  const noApp = async (u: string) => { if (u.startsWith('whatsapp:')) throw new Error('not installed'); opened.push(u); };
  assert.equal(await openWhatsApp('919876543210', 'hi', noApp, true), 'opened');
  assert.equal(opened.length, 1);
  assert.equal(await openWhatsApp('91XXXXXXXXXX', 'hi', noApp, true), 'opened-no-number');
  assert.equal(await openWhatsApp('919876543210', 'hi', async () => { throw new Error('nope'); }, true), 'failed');
});

test('share image: errors are reported, previous temp file is removed', async () => {
  const removed: string[] = [];
  const ok = { available: async () => true, capture: async () => '/tmp/a.png', share: async () => {}, remove: (u: string) => removed.push(u) };
  const boom = async () => { throw new Error('boom'); };
  assert.equal(await shareImage({ ...ok, available: async () => false }), 'unavailable');
  assert.equal(await shareImage({ ...ok, capture: boom }), 'capture-failed');
  assert.equal(await shareImage({ ...ok, share: boom }), 'share-failed');
  assert.equal(await shareImage(ok), 'sheet-opened');
  assert.deepEqual(removed, ['file:///tmp/a.png']);
});

test('completion is idempotent and XP is paid once per day', () => {
  const input = { date: '2026-12-29', challengeId: 'colour-hunt', xp: 30, text: '  neela  ' };
  const a = completeChallenge(initialState(), input, rules, 5);
  assert.equal(a.state.xp, 30);
  assert.equal(a.state.challengeLog['2026-12-29'].text, 'neela');
  const b = completeChallenge(a.state, { ...input, text: 'other' }, rules, 9);
  assert.equal(b.outcome.firstTime, false);
  assert.equal(b.state, a.state);
  assert.equal(completeChallenge(a.state, { ...input, date: '2026-12-30' }, rules, 9).state.xp, 60);
  // survives a restart (offline persistence) and old saves without the fields still load
  assert.deepEqual(hydrate(JSON.parse(JSON.stringify(a.state))).challengeLog, a.state.challengeLog);
  assert.deepEqual(hydrate({ xp: 1 }).challengeLog, {});
});

test('server merge: a stale or newer device never loses or replaces completions', () => {
  const rec = (date: string, completedAt: number, text: string) => ({ challengeId: 'colour-hunt', date, completedAt, xp: 30, text });
  const cloud = { xp: 30, challengeLog: { '2026-12-29': rec('2026-12-29', 10, 'first') } };
  const phone = { xp: 60, challengeLog: { '2026-12-29': rec('2026-12-29', 20, 'later'), '2026-12-30': rec('2026-12-30', 30, 'next'), bad: {} } };
  for (const fresh of [true, false]) {
    const m = mergeState(cloud, phone, fresh) as any;
    assert.deepEqual(Object.keys(m.challengeLog), ['2026-12-29', '2026-12-30']);
    assert.equal(m.challengeLog['2026-12-29'].text, 'first');
    assert.equal(m.xp, 60);
  }
  assert.deepEqual(mergeState(cloud, {}, true).challengeLog, cloud.challengeLog);
});
