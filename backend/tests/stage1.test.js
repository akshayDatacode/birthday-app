const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sign } = require('jsonwebtoken');
const { UnauthorizedException, ConflictException } = require('@nestjs/common');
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
