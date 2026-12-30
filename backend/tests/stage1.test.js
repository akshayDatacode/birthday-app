const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sign } = require('jsonwebtoken');
const { UnauthorizedException, ConflictException, NotFoundException } = require('@nestjs/common');
const { AuthGuard } = require('../dist/auth.guard');
const { CouplesService } = require('../dist/couples.service');

const JWT_SECRET = 'stage-one-test-secret-with-at-least-32-characters';
const contextFor = request => ({ switchToHttp: () => ({ getRequest: () => request }) });

test('authentication guard accepts a valid token and rejects missing or invalid tokens', () => {
  process.env.JWT_SECRET = JWT_SECRET;
  const guard = new AuthGuard();
  const request = { headers: { authorization: `Bearer ${sign({}, JWT_SECRET, { subject: 'user-a', issuer: 'littleworld-api', audience: 'littleworld-app' })}` } };
  assert.equal(guard.canActivate(contextFor(request)), true);
  assert.equal(request.userId, 'user-a');
  assert.throws(() => guard.canActivate(contextFor({ headers: {} })), UnauthorizedException);
  assert.throws(() => guard.canActivate(contextFor({ headers: { authorization: 'Bearer invalid' } })), UnauthorizedException);
  delete process.env.JWT_SECRET;
});

test('couple creation stores only a hash of its 24-hour invitation code', async () => {
  let createdData;
  const tx = {
    coupleMembership: {
      findUnique: async () => null,
      create: async () => ({ id: 'membership-a' }),
    },
    couple: { create: async ({ data }) => ({ id: 'couple-a', ...data }) },
    coupleInvitation: { create: async ({ data }) => { createdData = data; } },
  };
  const service = new CouplesService({ $transaction: fn => fn(tx) });
  const result = await service.createInvitation('user-a', 'Su + Buggu');
  assert.equal(result.coupleId, 'couple-a');
  assert.equal(result.name, 'Su + Buggu');
  assert.match(result.inviteCode, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(createdData.codeHash, result.inviteCode);
  assert.equal(createdData.codeHash.length, 64);
  assert.equal(createdData.createdByUserId, 'user-a');
  assert.ok(result.expiresAt.getTime() > Date.now());
  assert.ok(result.expiresAt.getTime() <= Date.now() + 24 * 60 * 60 * 1000);
});

test('invitation acceptance blocks self-pairing before membership changes', async () => {
  const inviteCode = 'A'.repeat(43);
  const tx = {
    coupleInvitation: { findUnique: async () => ({ createdByUserId: 'user-a', expiresAt: new Date(Date.now() + 60_000), acceptedAt: null, revokedAt: null, coupleId: 'couple-a' }) },
    coupleMembership: { findUnique: async () => null, count: async () => 1 },
  };
  const service = new CouplesService({ $transaction: fn => fn(tx) });
  await assert.rejects(() => service.acceptInvitation('user-a', inviteCode), ConflictException);
});

/** In-memory tables for accepting user-a's invitation to couple-a. `members` maps user id to couple id. */
function acceptWorld(members) {
  const inviteCode = 'B'.repeat(43);
  const state = { members: { ...members }, deleted: [], claimed: false };
  const tx = {
    coupleInvitation: {
      findUnique: async () => ({ id: 'invite-a', createdByUserId: 'user-a', expiresAt: new Date(Date.now() + 60_000), acceptedAt: state.claimed ? new Date() : null, revokedAt: null, coupleId: 'couple-a' }),
      updateMany: async () => { state.claimed = true; return { count: 1 }; },
    },
    coupleMembership: {
      findUnique: async ({ where }) => state.members[where.userId] ? { coupleId: state.members[where.userId] } : null,
      count: async ({ where }) => Object.values(state.members).filter(id => id === where.coupleId).length,
      create: async ({ data }) => {
        assert.equal(state.members[data.userId], undefined, 'one membership per user');
        state.members[data.userId] = data.coupleId;
      },
    },
    couple: {
      delete: async ({ where }) => {
        state.deleted.push(where.id);
        for (const [user, couple] of Object.entries(state.members)) if (couple === where.id) delete state.members[user];
      },
      findUniqueOrThrow: async ({ where }) => ({ id: where.id, name: 'Su + Buggu', createdAt: new Date(0), memberships: Object.keys(state.members).filter(user => state.members[user] === where.id).map(id => ({ user: { id, displayName: null } })) }),
    },
  };
  return { state, accept: userId => new CouplesService({ $transaction: fn => fn(tx) }).acceptInvitation(userId, inviteCode) };
}

test('a partner with their own account joins through the code, once', async () => {
  const { state, accept } = acceptWorld({ 'user-a': 'couple-a' });
  const { couple } = await accept('user-b');
  assert.deepEqual(couple.members.map(m => m.userId), ['user-a', 'user-b']);
  assert.deepEqual(state.deleted, []);
  await assert.rejects(() => accept('user-c'), NotFoundException);
});

test('a partner who also created a couple can still join; their empty couple is removed', async () => {
  const { state, accept } = acceptWorld({ 'user-a': 'couple-a', 'user-b': 'couple-b' });
  const { couple } = await accept('user-b');
  assert.deepEqual(couple.members.map(m => m.userId), ['user-a', 'user-b']);
  assert.deepEqual(state.deleted, ['couple-b']);
});

test('joining never breaks up a complete couple or overfills one', async () => {
  const paired = acceptWorld({ 'user-a': 'couple-a', 'user-b': 'couple-b', 'user-c': 'couple-b' });
  await assert.rejects(() => paired.accept('user-b'), ConflictException);
  const full = acceptWorld({ 'user-a': 'couple-a', 'user-c': 'couple-a', 'user-b': 'couple-b' });
  await assert.rejects(() => full.accept('user-b'), ConflictException);
  for (const { state } of [paired, full]) { assert.deepEqual(state.deleted, []); assert.equal(state.claimed, false); }
});

test('current couple lookup is scoped to the authenticated user', async () => {
  const queries = [];
  const couplesByUser = {
    'user-a': { id: 'couple-a', name: 'Su + Buggu', createdAt: new Date(0), memberships: [{ user: { id: 'user-a', displayName: 'Su' } }] },
    'user-b': { id: 'couple-b', name: 'Other couple', createdAt: new Date(0), memberships: [{ user: { id: 'user-b', displayName: null } }] },
  };
  const service = new CouplesService({ coupleMembership: { findUnique: async ({ where }) => {
    queries.push(where.userId);
    const couple = couplesByUser[where.userId];
    return couple ? { couple } : null;
  } } });
  const a = await service.current('user-a');
  const b = await service.current('user-b');
  assert.deepEqual(queries, ['user-a', 'user-b']);
  assert.equal(a.couple.id, 'couple-a');
  assert.equal(b.couple.id, 'couple-b');
});
