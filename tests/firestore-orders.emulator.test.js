import assert from 'node:assert/strict';
import test from 'node:test';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';

const emulator = process.env.FIRESTORE_EMULATOR_HOST;

test('guest orders are visible to admins but not to customers, even with a matching phone', { skip: !emulator }, async () => {
  const [host, port] = emulator.split(':');
  const apps = [];
  function client(name, mockUserToken) {
    const app = initializeApp({ projectId: 'demo-ze-birita' }, `orders-${name}`);
    apps.push(app);
    const db = getFirestore(app);
    connectFirestoreEmulator(db, host, Number(port), mockUserToken ? { mockUserToken } : {});
    return db;
  }
  const guest = client('guest');
  const admin = client('admin', { sub: 'admin', email: 'pakaloko123@hotmail.com', email_verified: true });
  const verified = client('verified', { sub: 'customer', phone_number: '+351912345678' });
  const other = client('other', { sub: 'other', phone_number: '+351911111111' });
  const unverified = client('unverified', { sub: 'unverified' });
  const id = `guest-${Date.now()}`;
  const order = {
    userId: '', userName: '', userEmail: '', userPhone: '+351 912 345 678',
    orderCode: 'ZB-1234', status: 'pending',
    items: [{ id: '1', name: 'Test', quantity: 1, unitPrice: 10 }],
    productsSubtotal: 10, minimumOrderFee: 0, deliveryFee: 1, totalAmount: 11,
    address: { street: 'Test', city: 'Portimão', number: '', complement: null, postalCode: '', coordinates: null },
    paymentMethod: 'cash', notes: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  };
  const denied = (error) => error.code === 'permission-denied';
  try {
    await setDoc(doc(guest, 'orders', id), order);
    await assert.rejects(setDoc(doc(guest, 'orders', `${id}-spoof`), { ...order, userId: 'customer' }), denied);
    await assert.rejects(getDoc(doc(guest, 'orders', id)), denied);
    const adminOrder = await getDoc(doc(admin, 'orders', id));
    assert.equal(adminOrder.exists(), true);
    assert.equal(adminOrder.data().userPhone, '+351 912 345 678');
    assert.equal(adminOrder.data().address.street, 'Test');
    assert.ok((await getDocs(query(collection(admin, 'orders'), orderBy('createdAt', 'desc')))).docs.some((item) => item.id === id));
    await assert.rejects(getDoc(doc(verified, 'orders', id)), denied);
    await assert.rejects(getDoc(doc(other, 'orders', id)), denied);
    await assert.rejects(getDoc(doc(unverified, 'orders', id)), denied);
    await assert.rejects(updateDoc(doc(verified, 'orders', id), { status: 'completed' }), denied);

    const history = (db, phone) => query(
      collection(db, 'orders'),
      where('userId', '==', ''),
      where('userPhoneE164', '==', phone),
      orderBy('createdAt', 'desc'),
    );
    await setDoc(doc(guest, 'orders', `${id}-legacy`), { ...order, userPhoneE164: '+351912345678' });
    await assert.rejects(getDoc(doc(verified, 'orders', `${id}-legacy`)), denied);
    await assert.rejects(getDocs(history(verified, '+351912345678')), denied);
    await assert.rejects(getDocs(history(other, '+351912345678')), denied);
    await assert.rejects(getDocs(history(unverified, '+351912345678')), denied);
    await setDoc(doc(verified, 'orders', `${id}-owned`), { ...order, userId: 'customer' });
    await getDocs(query(collection(verified, 'orders'), where('userId', '==', 'customer'), orderBy('createdAt', 'desc')));
    await assert.rejects(getDoc(doc(other, 'orders', `${id}-owned`)), denied);
    await updateDoc(doc(admin, 'orders', id), { status: 'preparing', updatedAt: serverTimestamp() });
  } finally {
    await Promise.all(apps.map(deleteApp));
  }
});
