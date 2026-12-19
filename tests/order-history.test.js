import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);

function loadOrders(firestore) {
  const source = readFileSync(new URL('../src/app/data/orders.ts', import.meta.url), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  }).outputText;
  const module = { exports: {} };
  const mocks = {
    'firebase/firestore': firestore,
    '../firebase': { requireFirebase: () => ({ db: {} }) },
  };
  new Function('exports', 'require', 'module', output)(
    module.exports,
    (name) => mocks[name] ?? require(name),
    module,
  );
  return module.exports;
}

test('customer history subscribes only to orders belonging to the account', () => {
  const listeners = [];
  const firestore = {
    collection: () => ({}),
    where: (...args) => args,
    orderBy: (...args) => args,
    query: (...args) => args,
    onSnapshot: (...args) => { listeners.push(args); return () => {}; },
  };
  const { subscribeOrdersForUser } = loadOrders(firestore);
  subscribeOrdersForUser('user-1', () => {}, assert.fail);
  assert.equal(listeners.length, 1);
  assert.deepEqual(listeners[0][0][1], ['userId', '==', 'user-1']);
  assert.deepEqual(listeners[0][0][2], ['createdAt', 'desc']);
});

test('guest orders are saved with their contact and delivery details', async () => {
  const saved = [];
  const firestore = {
    collection: (_, name) => name,
    serverTimestamp: () => 'server timestamp',
    addDoc: async (collection, order) => { saved.push({ collection, order }); return { id: 'guest-1' }; },
  };
  const { saveOrder } = loadOrders(firestore);
  const order = { userId: '', userPhone: '+351 912 345 678', address: { street: 'Rua Teste', city: 'Portimão' } };
  assert.equal(await saveOrder(order), 'guest-1');
  assert.deepEqual(saved[0], {
    collection: 'orders',
    order: { ...order, createdAt: 'server timestamp', updatedAt: 'server timestamp' },
  });
});

test('order status updates reject a changed or missing order before writing', async () => {
  let actualStatus = 'pending';
  const updates = [];
  const firestore = {
    doc: (_, collection, id) => `${collection}/${id}`,
    serverTimestamp: () => 'server timestamp',
    runTransaction: async (_, action) => action({
      get: async () => ({
        exists: () => actualStatus !== null,
        data: () => ({ status: actualStatus }),
      }),
      update: (reference, value) => updates.push({ reference, value }),
    }),
  };
  const { updateOrderStatus, OrderStatusChangedError } = loadOrders(firestore);
  await updateOrderStatus('order-1', 'pending', 'completed');
  assert.deepEqual(updates, [{ reference: 'orders/order-1', value: { status: 'completed', updatedAt: 'server timestamp' } }]);
  actualStatus = 'preparing';
  await assert.rejects(updateOrderStatus('order-1', 'pending', 'cancelled'), OrderStatusChangedError);
  actualStatus = null;
  await assert.rejects(updateOrderStatus('order-1', 'pending', 'completed'), OrderStatusChangedError);
  assert.equal(updates.length, 1);
});

test('customer deletion requires a confirmed API response before marking the profile', async () => {
  const writes = [];
  const firestore = {
    doc: (_, collection, id) => `${collection}/${id}`,
    serverTimestamp: () => 'server timestamp',
    setDoc: async (reference, value) => { writes.push({ reference, value }); },
  };
  const { deleteCustomer } = loadOrders(firestore);
  const user = { getIdToken: async () => 'test-token' };
  const originalFetch = globalThis.fetch;
  const requests = [];
  try {
    globalThis.fetch = async (...args) => { requests.push(args); return { ok: true, json: async () => ({ ok: true }) }; };
    await deleteCustomer(user, 'customer-1');
    assert.equal(requests.length, 1);
    assert.equal(requests[0][0], '/api/admin/customer');
    assert.deepEqual(JSON.parse(requests[0][1].body), { uid: 'customer-1' });
    assert.deepEqual(writes, [{ reference: 'users/customer-1', value: { uid: 'customer-1', role: 'customer', deletedAt: 'server timestamp' } }]);
    globalThis.fetch = async () => ({ ok: false, status: 500 });
    await assert.rejects(deleteCustomer(user, 'customer-2'));
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ unexpected: true }) });
    await assert.rejects(deleteCustomer(user, 'customer-2'));
    assert.equal(writes.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
