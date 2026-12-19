import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../server/customer.js';
import { createAuthUserDeleter } from '../server/google.js';

function harness(overrides = {}) {
  const calls = [];
  const deps = {
    getConfig: () => ({ adminEmail: 'admin@example.com' }),
    verifyToken: async () => ({ uid: 'admin', email: 'admin@example.com', email_verified: true }),
    deleteAuthUser: async uid => { calls.push(uid); },
    logError: () => {},
    ...overrides,
  };
  async function send({ method = 'POST', body = { uid: 'customer' }, headers = {} } = {}) {
    const req = {
      method, body,
      headers: { host: 'example.com', authorization: 'Bearer token', 'content-type': 'application/json', ...headers },
    };
    const res = {
      headers: {},
      setHeader(key, value) { this.headers[key.toLowerCase()] = value; },
      status(status) { this.statusCode = status; return this; },
      json(value) { this.value = value; return this; },
    };
    await createHandler(deps)(req, res);
    return res;
  }
  return { send, calls };
}

test('only a verified administrator can request a single customer deletion', async () => {
  const h = harness();
  const response = await h.send({ headers: { origin: 'https://example.com' } });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.value, { ok: true });
  assert.deepEqual(h.calls, ['customer']);
  assert.equal(response.headers['cache-control'], 'no-store');
  for (const [deps, status] of [
    [{ verifyToken: async () => ({ uid: 'other', email: 'other@example.com', email_verified: true }) }, 403],
    [{ verifyToken: async () => ({ uid: 'admin', email: 'admin@example.com', email_verified: false }) }, 403],
    [{ verifyToken: async () => { throw Object.assign(new Error(), { code: 'auth/id-token-revoked' }); } }, 401],
    [{ getConfig: () => { throw new Error(); } }, 503],
  ]) {
    const rejected = harness(deps);
    assert.equal((await rejected.send()).statusCode, status);
    assert.deepEqual(rejected.calls, []);
  }
});

test('rejects invalid requests, cross-origin requests and attempts to delete the caller', async () => {
  const h = harness();
  for (const request of [
    { method: 'GET', status: 405 },
    { headers: { origin: 'https://evil.example' }, status: 403 },
    { headers: { authorization: '' }, status: 401 },
    { headers: { 'content-type': 'text/plain' }, status: 415 },
    { body: { uid: 'admin' }, status: 403 },
    { body: { uid: '../other' }, status: 400 },
    { body: { uid: '' }, status: 400 },
    { body: { uid: 'x'.repeat(129) }, status: 400 },
    { body: { uid: 'customer', extra: true }, status: 400 },
    { body: '{', status: 400 },
  ]) {
    assert.equal((await h.send(request)).statusCode, request.status);
  }
  assert.deepEqual(h.calls, []);
});

test('protects the configured administrator and safely retries an already deleted account', async () => {
  const calls = [];
  let record = { email: 'customer@example.com' };
  const missing = Object.assign(new Error('missing'), { code: 'auth/user-not-found' });
  const firebaseAuth = {
    getUser: async uid => { calls.push(['get', uid]); if (!record) throw missing; return record; },
    deleteUser: async uid => { calls.push(['delete', uid]); },
  };
  const remove = createAuthUserDeleter({
    getApps: () => [{ name: 'menu-admin' }],
    getAuth: () => firebaseAuth,
  });
  const config = { adminEmail: 'admin@example.com' };
  await remove('customer', config);
  assert.deepEqual(calls, [['get', 'customer'], ['delete', 'customer']]);
  record = { email: 'ADMIN@example.com' };
  await assert.rejects(remove('protected', config), { code: 'protected-account' });
  record = null;
  await remove('customer', config);
  assert.equal(calls.filter(([action]) => action === 'delete').length, 1);
  const h = harness({ deleteAuthUser: async () => { throw Object.assign(new Error(), { code: 'protected-account' }); } });
  assert.equal((await h.send()).statusCode, 403);
});
