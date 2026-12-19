import {
  addDoc,
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  doc,
  type DocumentData,
  type FirestoreError,
  type QuerySnapshot,
} from 'firebase/firestore';
import { Address, typePaymentMethod } from '../types';
import { requireFirebase } from '../firebase';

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

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'orders', orderId), { status, updatedAt: serverTimestamp() });
}

export async function getRegisteredCustomers() {
  const { db: firestore } = requireFirebase();
  const customers = await getDocs(query(collection(firestore, 'users'), orderBy('name')));
  return customers.docs
    .map((customer) => customer.data())
    .filter((customer) => customer.role === 'customer');
}
