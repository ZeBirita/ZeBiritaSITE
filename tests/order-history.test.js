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
