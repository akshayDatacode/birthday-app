import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasProgress, inviteCodeError, nameError, newCloudEvents, normalisePhone, parseRecoveryCode, passwordError, phoneError } from '../src/services/cloud/accountRules.ts';
import { initialState, seedBucket } from '../src/services/gameEngine.ts';

test('phone numbers follow the backend rule (E.164, punctuation ignored)', () => {
  assert.equal(normalisePhone('+91 98765-43210'), '+919876543210');
  assert.equal(phoneError('+1 (415) 555-2671'), null);
  for (const bad of ['', '9876543210', '+0123456789', '+12', '+91abc4567890']) assert.ok(phoneError(bad), bad);
});

test('password, name and invite code limits match the backend DTOs', () => {
  assert.ok(passwordError('x'.repeat(11)));
  assert.equal(passwordError('x'.repeat(12)), null);
  assert.ok(passwordError('x'.repeat(129)));
  assert.ok(nameError('   '));
  assert.equal(nameError('Su + Buggu'), null);
  assert.equal(inviteCodeError(` ${'A'.repeat(43)}\n`), null);
  assert.ok(inviteCodeError('A'.repeat(42)));
});

test('recovery codes are validated and stripped to the two known fields', () => {
  const code = { userId: '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e', recoverySecret: 'a'.repeat(64) };
  assert.deepEqual(parseRecoveryCode(JSON.stringify({ ...code, accessToken: 'x' })), code);
  for (const bad of ['', 'null', '{}', JSON.stringify({ ...code, userId: 'nope' }), JSON.stringify({ ...code, recoverySecret: 'short' })]) assert.equal(parseRecoveryCode(bad), null);
});

test('hasProgress ignores a freshly seeded state', () => {
  const fresh = seedBucket(initialState(), ['Paris']);
  assert.equal(hasProgress(fresh), false);
  assert.equal(hasProgress({ ...fresh, xp: 5 }), true);
});

test('newCloudEvents reports only what was newly earned, using ids the backend accepts', () => {
  const before = { ...initialState(), missions: { 1: 10 }, unlockedNotes: [1] };
  const after = { ...before, missions: { 1: 10, 9: 20 }, unlockedLetters: ['sealed-letter'], unlockedPhotos: ['memory-box', 'hidden-photo'], unlockedNotes: [1, 2], purchases: { 'pink-heart': { at: 1 } } };
  assert.deepEqual(newCloudEvents(before, after).map(e => `${e.type} ${e.id}`), [
    'mission 9', 'letter sealed-letter', 'reward letter:sealed-letter', 'reward photo:hidden-photo', 'reward note:2', 'reward purchase:pink-heart',
  ]);
  assert.deepEqual(newCloudEvents(after, after), []);
});
