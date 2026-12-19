import {
  addDoc,
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  doc,
  type DocumentData,
  type FirestoreError,
  type QuerySnapshot,
} from 'firebase/firestore';
import { Address, typePaymentMethod } from '../types';
import { requireFirebase } from '../firebase';
import type { User } from 'firebase/auth';

export type OrderStatus = 'pending' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  items: OrderItem[];
  productsSubtotal: number;
  minimumOrderFee: number;
  deliveryFee: number;
  totalAmount: number;
  address: Address;
  paymentMethod: Exclude<typePaymentMethod, null>;
  notes: string;
  status: OrderStatus;
  createdAt?: { toDate: () => Date } | Date;
  updatedAt?: unknown;
}

export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'updatedAt'>;

export function createOrderCode() {
  return `ZB-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function saveOrder(order: NewOrder) {
  const { db: firestore } = requireFirebase();
  const result = await addDoc(collection(firestore, 'orders'), {
    ...order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return result.id;
}

function mapOrders(snapshot: QuerySnapshot<DocumentData>) {
  return snapshot.docs.map((orderDocument) => ({
    id: orderDocument.id,
    ...orderDocument.data(),
  })) as Order[];
}

export function subscribeOrdersForUser(
  userId: string,
  onOrders: (orders: Order[], fromCache: boolean) => void,
  onError: (error: FirestoreError) => void,
) {
  const { db: firestore } = requireFirebase();
  const ordersQuery = query(
    collection(firestore, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(
    ordersQuery,
    { includeMetadataChanges: true },
    (snapshot) => onOrders(mapOrders(snapshot), snapshot.metadata.fromCache),
    onError,
  );
}

export function subscribeAllOrders(
  onOrders: (orders: Order[]) => void,
  onError: (error: FirestoreError) => void,
) {
  const { db: firestore } = requireFirebase();
  return onSnapshot(
    query(collection(firestore, 'orders'), orderBy('createdAt', 'desc')),
    (snapshot) => onOrders(mapOrders(snapshot)),
    onError,
  );
}

export class OrderStatusChangedError extends Error {
  constructor() {
    super('Order status has changed');
  }
}

export async function updateOrderStatus(orderId: string, expectedStatus: OrderStatus, status: OrderStatus) {
  const { db: firestore } = requireFirebase();
  const reference = doc(firestore, 'orders', orderId);
  await runTransaction(firestore, async (transaction) => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists() || snapshot.data().status !== expectedStatus) throw new OrderStatusChangedError();
    transaction.update(reference, { status, updatedAt: serverTimestamp() });
  });
}

export async function getRegisteredCustomers() {
  const { db: firestore } = requireFirebase();
  const customers = await getDocs(query(collection(firestore, 'users'), orderBy('name')));
  return customers.docs
    .filter((customer) => customer.data().role === 'customer')
    .map((customer) => ({ ...customer.data(), id: customer.id }));
}

export async function deleteCustomer(user: User, uid: string) {
  const { db: firestore } = requireFirebase();
  const token = await user.getIdToken();
  const response = await fetch('/api/admin/customer', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Customer API: HTTP ${response.status}`);
  const result: unknown = await response.json();
  if (!result || typeof result !== 'object' || !('ok' in result) || result.ok !== true) {
    throw new Error('Invalid customer API response');
  }
  await setDoc(doc(firestore, 'users', uid), {
    uid,
    role: 'customer',
    deletedAt: serverTimestamp(),
  });
}
