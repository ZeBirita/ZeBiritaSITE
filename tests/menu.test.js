import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../server/menu.js';
import { createSheetsClient, createTokenVerifier, getConfig } from '../server/google.js';

const cell = value => ({
  formattedValue: String(value),
  effectiveValue: typeof value === 'number' ? { numberValue: value } : { stringValue: value },
});
const row = (...values) => ({ values: values.map(cell) });
function sheets() {
  return [
    { title: 'Produtos', rows: [
      row('Preço', 'nome', 'ID', 'Disponível'),
      row(12.5, 'Café', 'coffee', 1),
    ] },
    { title: 'Horários', rows: [
      row('Abertura', 'Dia', 'Fechamento', 'Fechado'),
      row('09:00', 'Terça-feira', '18:30', 0),
      row('10:00', 'Domingo', '16:00', 1),
    ] },
  ];
}
function harness(overrides = {}) {
  const calls = { tokens: [], writes: [], reads: 0, logs: [] };
  const deps = {
    getConfig: () => ({ adminEmail: 'admin@example.com' }),
    verifyToken: async token => {
      calls.tokens.push(token);
      return { email: 'Admin@example.com', email_verified: true };
    },
    readSheets: async () => { calls.reads++; return sheets(); },
    writeCells: async (...args) => { calls.writes.push(args); },
    logError: category => { calls.logs.push(category); },
    ...overrides,
  };
  async function send({ method = 'GET', body, headers = {} } = {}) {
    const req = {
      method, body,
      headers: { host: 'example.com', authorization: 'Bearer good-token', ...headers },
    };
    if (method === 'POST' && !('content-type' in headers)) req.headers['content-type'] = 'application/json';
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
const product = {
  type: 'product', id: 'coffee', available: false, price: 13.25,
  expected: { available: true, price: 12.5 },
};
const hours = {
  type: 'hours', day: 'terça-feira', closed: false, opensAt: '19:30', closesAt: '02:00',
  expected: { closed: false, opensAt: '09:00', closesAt: '18:30' },
};

test('GET returns authenticated normalized data with display times and blank closed times', async () => {
  const { send, calls } = harness();
  const res = await send({ headers: { origin: 'https://example.com' } });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.value, {
    products: [{ id: 'coffee', available: true, price: 12.5 }],
    hours: [
      { day: 'Terça-feira', closed: false, opensAt: '09:00', closesAt: '18:30' },
      { day: 'Domingo', closed: true, opensAt: '', closesAt: '' },
    ],
  });
  assert.deepEqual(calls.tokens, ['good-token']);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.headers['access-control-allow-origin'], undefined);
});

test('rejects missing configuration, unverified or revoked tokens and other admins', async () => {
  for (const [deps, status] of [
    [{ getConfig: () => { throw Error('secret'); } }, 503],
    [{ verifyToken: async () => { throw Error('revoked secret'); } }, 401],
    [{ verifyToken: async () => ({ email: 'admin@example.com', email_verified: false }) }, 403],
    [{ verifyToken: async () => ({ email: 'other@example.com', email_verified: true }) }, 403],
  ]) {
    const { send, calls } = harness(deps);
    const res = await send();
    assert.equal(res.statusCode, status);
    assert.deepEqual(res.value, { error: 'Request failed' });
    assert.equal(calls.reads, 0);
  }
  const { send } = harness();
  for (const authorization of ['', 'Basic token', 'bearer token', 'Bearer a b']) {
    assert.equal((await send({ headers: { authorization } })).statusCode, 401);
  }
});

test('Firebase verification explicitly checks token revocation and configured project', async () => {
  const calls = [];
  const verify = createTokenVerifier({
    getApps: () => [],
    cert: credentials => credentials,
    initializeApp: (options, name) => { calls.push([options, name]); return 'app'; },
    getAuth: app => ({ verifyIdToken: async (...args) => { calls.push([app, ...args]); return {}; } }),
  });
  const credentials = { client_email: 'service@example.com' };
  await verify('token', { projectId: 'firebase-project', credentials });
  assert.deepEqual(calls, [
    [{ projectId: 'firebase-project', credential: credentials }, 'menu-admin'],
    ['app', 'token', true],
  ]);
});

test('logs only safe categories for unexpected backend failures, not normal rejections', async () => {
  const config = harness({ getConfig: () => { throw Error('config secret'); } });
  assert.equal((await config.send()).statusCode, 503);
  assert.deepEqual(config.calls.logs, ['configuration']);

  const backend = harness({ readSheets: async () => { throw Error('sheet secret'); } });
  const failure = await backend.send();
  assert.equal(failure.statusCode, 500);
  assert.deepEqual(failure.value, { error: 'Request failed' });
  assert.deepEqual(backend.calls.logs, ['backend_failure']);

  const tokenBackend = harness({ verifyToken: async () => { throw Error('token secret'); } });
  assert.equal((await tokenBackend.send()).statusCode, 401);
  assert.deepEqual(tokenBackend.calls.logs, ['firebase_verification_backend']);

  const revoked = harness({ verifyToken: async () => {
    throw Object.assign(Error('token secret'), { code: 'auth/id-token-revoked' });
  } });
  assert.equal((await revoked.send()).statusCode, 401);
  assert.deepEqual(revoked.calls.logs, []);
});

test('denies cross-origin and unsupported methods without CORS grants', async () => {
  const { send, calls } = harness();
  for (const origin of ['https://evil.example', 'null', 'http://example.com', 'https://example.com.evil.example']) {
    const res = await send({ headers: { origin } });
    assert.equal(res.statusCode, 403);
    assert.equal(res.headers['access-control-allow-origin'], undefined);
  }
  assert.equal((await send({ method: 'OPTIONS' })).statusCode, 405);
  assert.equal(calls.reads, 0);
});

test('validates exact input, times, day, prices and size before reading', async () => {
  const { send, calls } = harness();
  for (const body of [
    { ...product, extra: true }, { ...product, id: '' }, { ...product, id: 'x\n' },
    { ...product, available: 'false' }, { ...product, price: -1 }, { ...product, price: 1.001 },
    { ...product, price: 1.00000000001 }, { ...product, price: Infinity }, { ...product, price: 1000001 },
    { ...hours, day: 'constructor' }, { ...hours, day: 'holiday' }, { ...hours, closed: 'true' },
    { ...hours, opensAt: '=1+1' }, { ...hours, opensAt: '24:00' },
    { ...hours, opensAt: '02:00', closesAt: '02:00' },
    { ...hours, closed: true, opensAt: '', closesAt: '10:00' },
    { ...product, expected: undefined }, { ...product, expected: null },
    { ...product, expected: { available: true } },
    { ...product, expected: { available: 'true', price: 12.5 } },
    { ...product, expected: { available: true, price: 12.5, extra: true } },
    { ...hours, expected: { closed: false, opensAt: '09:00' } },
    { ...hours, expected: { closed: false, opensAt: 9, closesAt: '18:30' } },
    { ...hours, expected: { closed: false, opensAt: 'x'.repeat(129), closesAt: '18:30' } },
  ]) {
    const res = await send({ method: 'POST', body });
    assert.equal(res.statusCode, 400, JSON.stringify(body));
  }
  assert.equal((await send({ method: 'POST', body: product, headers: { 'content-type': 'text/plain' } })).statusCode, 415);
  assert.equal((await send({ method: 'POST', body: '{' })).statusCode, 400);
  assert.equal((await send({ method: 'POST', body: ' '.repeat(4097) })).statusCode, 413);
  assert.equal(calls.reads, 0);
});

test('refuses stale expected product and hours values before rereading or writing', async () => {
  for (const body of [
    { ...product, expected: { available: false, price: 12.5 } },
    { ...product, expected: { available: true, price: 12 } },
    { ...hours, expected: { ...hours.expected, closed: true } },
    { ...hours, expected: { ...hours.expected, opensAt: '09:01' } },
    { ...hours, expected: { ...hours.expected, closesAt: '18:31' } },
  ]) {
    const h = harness();
    const res = await h.send({ method: 'POST', body });
    assert.equal(res.statusCode, 409);
    assert.equal(h.calls.reads, 1);
    assert.equal(h.calls.writes.length, 0);
    assert.deepEqual(h.calls.logs, []);
  }
});

test('rejects direct sheet edits after GET and before POST', async () => {
  const data = sheets();
  let reads = 0;
  const h = harness({ readSheets: async () => { reads++; return data; } });
  const response = await h.send();
  const { available, price } = response.value.products[0];
  data[0].rows[1].values[0] = cell(20);
  const res = await h.send({ method: 'POST', body: { ...product, expected: { available, price } } });
  assert.equal(res.statusCode, 409);
  assert.equal(reads, 2);
  assert.equal(h.calls.writes.length, 0);
});

test('matches expected hours using GET display strings, including closed days', async () => {
  const data = sheets();
  data[1].rows[1].values[0].formattedValue = '9:00 AM';
  const h = harness({ readSheets: async () => data });
  const edited = { ...hours, expected: { ...hours.expected, opensAt: '9:00 AM' } };
  assert.equal((await h.send({ method: 'POST', body: edited })).statusCode, 200);
  assert.equal((await h.send({ method: 'POST', body: {
    ...hours, day: 'domingo', closed: true, opensAt: '', closesAt: '',
    expected: { closed: true, opensAt: '', closesAt: '' },
  } })).statusCode, 200);
});

test('parses trimmed Portuguese booleans and skips rows without identifiers', async () => {
  const data = sheets();
  data[0].rows.push(row(5, 'without ID', '  ', 'invalid'));
  data[1].rows.push(row('09:00', '', '18:00', 'invalid'));
  for (const [value, expected] of [
    [' sim ', true], [' VERDADEIRO ', true], [' não ', false], [' NAO ', false],
    [' TRUE ', true], [' 0 ', false],
  ]) {
    data[0].rows[1].values[3] = cell(value);
    data[1].rows[1].values[3] = cell(value);
    const res = await harness({ readSheets: async () => data }).send();
    assert.equal(res.statusCode, 200, value);
    assert.equal(res.value.products.length, 1);
    assert.equal(res.value.hours.length, 2);
    assert.equal(res.value.products[0].available, expected);
    assert.equal(res.value.hours[0].closed, expected);
  }
  data[0].rows[1].values[3] = cell('invalid');
  assert.equal((await harness({ readSheets: async () => data }).send()).statusCode, 500);
  data[0].rows[1].values[3] = cell('nãó');
  assert.equal((await harness({ readSheets: async () => data }).send()).statusCode, 500);
});

test('updates only requested product or hours cells after a second read', async () => {
  const { send, calls } = harness();
  assert.deepEqual((await send({ method: 'POST', body: product })).value, { ok: true });
  assert.deepEqual(calls.writes[0].slice(1), ['Produtos', 2, [[3, 0], [0, 13.25]]]);
  assert.deepEqual((await send({ method: 'POST', body: hours })).value, { ok: true });
  assert.deepEqual(calls.writes[1].slice(1), ['Horários', 2, [[3, 0], [0, '19:30'], [2, '02:00']]]);
  assert.equal(calls.reads, 4);
  const closed = { ...hours, closed: true, opensAt: '', closesAt: '' };
  assert.equal((await send({ method: 'POST', body: closed })).statusCode, 200);
  assert.deepEqual(calls.writes[2].slice(1), ['Horários', 2, [[3, 1]]]);
});

test('closing preserves time cells, including formulas, while reopening refuses to replace them', async () => {
  const data = sheets();
  data[1].rows[1].values[0].userEnteredValue = { formulaValue: '=TIME(9,0,0)' };
  const h = harness({ readSheets: async () => data });
  const closed = { ...hours, closed: true, opensAt: '', closesAt: '' };
  assert.equal((await h.send({ method: 'POST', body: closed })).statusCode, 200);
  assert.deepEqual(h.calls.writes[0].slice(1), ['Horários', 2, [[3, 1]]]);
  assert.equal((await h.send({ method: 'POST', body: hours })).statusCode, 409);
  assert.equal(h.calls.writes.length, 1);
});

test('refuses duplicates, missing rows, formula cells, and changed or reordered rows', async () => {
  const duplicate = sheets();
  duplicate[1].rows.push(row('09:00', 'tuesday', '18:00', 0));
  assert.equal((await harness({ readSheets: async () => duplicate }).send()).statusCode, 409);
  assert.equal((await harness().send({ method: 'POST', body: { ...product, id: 'missing' } })).statusCode, 404);
  const formula = sheets();
  formula[0].rows[1].values[0].userEnteredValue = { formulaValue: '=1+1' };
  const h = harness({ readSheets: async () => formula });
  assert.equal((await h.send({ method: 'POST', body: product })).statusCode, 409);
  assert.equal(h.calls.writes.length, 0);
  for (const mutate of [
    data => { data[0].rows[1].values[0] = cell(20); },
    data => { data[0].rows.splice(1, 0, row(5, 'Tea', 'tea', 1)); },
    data => { data[0].rows[0].values[0] = cell('other'); },
  ]) {
    let count = 0;
    const h2 = harness({ readSheets: async () => {
      const data = sheets();
      if (++count === 2) mutate(data);
      return data;
    } });
    const res = await h2.send({ method: 'POST', body: product });
    assert.ok([409, 500].includes(res.statusCode));
    assert.equal(h2.calls.writes.length, 0);
  }
});

test('Sheets transport reads formatted/effective cells and writes only RAW escaped ranges', async () => {
  const calls = [];
  const client = createSheetsClient(async (...args) => {
    calls.push(args);
    if (calls.length === 1) return { sheets: [
      { properties: { title: 'Produtos' } }, { properties: { title: 'Horários' } },
    ] };
    if (calls.length === 2) return { sheets: [
      { properties: { title: 'Produtos' }, data: [{ rowData: [] }] },
      { properties: { title: 'Horários' }, data: [{ rowData: [] }] },
    ] };
    return {};
  });
  await client.readSheets({});
  assert.match(calls[1][1], /formattedValue/);
  assert.match(calls[1][1], /userEnteredValue/);
  await client.writeCells({}, "Owner's", 3, [[0, 1], [27, '09:30']]);
  assert.deepEqual(calls[2][2].data, {
    valueInputOption: 'RAW',
    data: [
      { range: "'Owner''s'!A3", values: [[1]] },
      { range: "'Owner''s'!AB3", values: [['09:30']] },
    ],
  });
});

test('server configuration is mandatory', () => {
  const names = ['ADMIN_EMAIL', 'FIREBASE_PROJECT_ID', 'GOOGLE_SERVICE_ACCOUNT_JSON', 'SPREADSHEET_ID'];
  const saved = Object.fromEntries(names.map(name => [name, process.env[name]]));
  try {
    names.forEach(name => { delete process.env[name]; });
    assert.throws(getConfig);
    Object.assign(process.env, {
      ADMIN_EMAIL: 'admin@example.com', FIREBASE_PROJECT_ID: 'project',
      SPREADSHEET_ID: 'sheet', GOOGLE_SERVICE_ACCOUNT_JSON: '{"client_email":"a","private_key":"b","project_id":"c"}',
    });
    assert.equal(getConfig().adminEmail, 'admin@example.com');
    delete process.env.FIREBASE_PROJECT_ID;
    assert.throws(getConfig);
  } finally {
    names.forEach(name => { if (saved[name] === undefined) delete process.env[name]; else process.env[name] = saved[name]; });
  }
});
