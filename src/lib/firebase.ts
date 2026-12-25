import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// Payload validation bounds synchronized with firebase-blueprint.json
const MAX_DISPLAY_NAME = 120;
const MAX_EMAIL = 254;
const MAX_PHOTO_URL = 500;
const MAX_ITEMS_SUMMARY = 1000;
const MAX_ADDRESS = 500;
const MAX_PHONE = 30;
const MAX_DETAILS = 200;
const MAX_NOTE = 300;

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export interface SavedOrder {
  id: string;
  ownerId: string;
  orderNumber: string;
  itemsSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: 'transfer' | 'cod';
  customerName: string;
  phone: string;
  address: string;
  status: 'confirmed' | 'preparing' | 'delivered' | 'cancelled';
  createdAtLabel: string;
}

export interface SavedReservation {
  id: string;
  ownerId: string;
  refCode: string;
  mode: 'table' | 'cake';
  name: string;
  phone: string;
  date: string;
  time: string;
  details: string;
  note?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAtLabel: string;
}

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'เมื่อสักครู่';
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.email || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = clampString(user.displayName || user.email.split('@')[0] || 'สมาชิก', MAX_DISPLAY_NAME);
  const email = clampString(user.email, MAX_EMAIL);
  const photoURL = user.photoURL ? clampString(user.photoURL, MAX_PHOTO_URL) : undefined;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(userRef, payload);
    } else {
      const existingData = snap.data();
      const needsUpdate =
        existingData.displayName !== displayName ||
        (photoURL && existingData.photoURL !== photoURL);
      if (needsUpdate) {
        const updatePayload: Record<string, unknown> = {
          displayName,
          updatedAt: serverTimestamp(),
        };
        if (photoURL) updatePayload.photoURL = photoURL;
        await updateDoc(userRef, updatePayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function saveOrderToFirestore(
  user: User,
  input: {
    orderNumber: string;
    itemsSummary: string;
    itemCount: number;
    totalAmount: number;
    paymentMethod: 'transfer' | 'cod';
    customerName: string;
    phone: string;
    address: string;
  }
): Promise<void> {
  if (!user.emailVerified) return;
  const colPath = `users/${user.uid}/orders`;
  const orderRef = doc(collection(db, 'users', user.uid, 'orders'));

  try {
    await setDoc(orderRef, {
      ownerId: user.uid,
      orderNumber: clampString(input.orderNumber, 20),
      itemsSummary: clampString(input.itemsSummary, MAX_ITEMS_SUMMARY),
      itemCount: Math.max(1, Math.min(200, Math.round(input.itemCount))),
      totalAmount: Math.max(0, Math.min(500000, Number(input.totalAmount))),
      paymentMethod: input.paymentMethod,
      customerName: clampString(input.customerName, MAX_DISPLAY_NAME),
      phone: clampString(input.phone, MAX_PHONE),
      address: clampString(input.address, MAX_ADDRESS),
      status: 'confirmed',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

function getTimestampMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  return 0;
}

export async function fetchUserOrders(uid: string): Promise<SavedOrder[]> {
  const colPath = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) => {
        const data = docSnap.data();
        return {
          sortKey: getTimestampMillis(data.createdAt),
          item: {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? ''),
            orderNumber: String(data.orderNumber ?? ''),
            itemsSummary: String(data.itemsSummary ?? ''),
            itemCount: Number(data.itemCount ?? 0),
            totalAmount: Number(data.totalAmount ?? 0),
            paymentMethod: data.paymentMethod === 'cod' ? 'cod' : 'transfer',
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            address: String(data.address ?? ''),
            status:
              data.status === 'preparing' ||
              data.status === 'delivered' ||
              data.status === 'cancelled'
                ? data.status
                : 'confirmed',
            createdAtLabel: formatTimestamp(data.createdAt),
          } as SavedOrder,
        };
      })
      .sort((a, b) => b.sortKey - a.sortKey)
      .map((entry) => entry.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveReservationToFirestore(
  user: User,
  input: {
    refCode: string;
    mode: 'table' | 'cake';
    name: string;
    phone: string;
    date: string;
    time: string;
    details: string;
    note?: string;
  }
): Promise<void> {
  if (!user.emailVerified) return;
  const colPath = `users/${user.uid}/reservations`;
  const resRef = doc(collection(db, 'users', user.uid, 'reservations'));
  const cleanNote = input.note ? clampString(input.note, MAX_NOTE) : '';

  const payload: Record<string, unknown> = {
    ownerId: user.uid,
    refCode: clampString(input.refCode, 20),
    mode: input.mode,
    name: clampString(input.name, MAX_DISPLAY_NAME),
    phone: clampString(input.phone, MAX_PHONE),
    date: clampString(input.date, 20),
    time: clampString(input.time, 10),
    details: clampString(input.details, MAX_DETAILS),
    status: 'pending',
    createdAt: serverTimestamp(),
  };
  if (cleanNote) payload.note = cleanNote;

  try {
    await setDoc(resRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function fetchUserReservations(uid: string): Promise<SavedReservation[]> {
  const colPath = `users/${uid}/reservations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'reservations'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) => {
        const data = docSnap.data();
        return {
          sortKey: getTimestampMillis(data.createdAt),
          item: {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? ''),
            refCode: String(data.refCode ?? ''),
            mode: data.mode === 'cake' ? 'cake' : 'table',
            name: String(data.name ?? ''),
            phone: String(data.phone ?? ''),
            date: String(data.date ?? ''),
            time: String(data.time ?? ''),
            details: String(data.details ?? ''),
            note: typeof data.note === 'string' ? data.note : undefined,
            status:
              data.status === 'confirmed' || data.status === 'cancelled' ? data.status : 'pending',
            createdAtLabel: formatTimestamp(data.createdAt),
          } as SavedReservation,
        };
      })
      .sort((a, b) => b.sortKey - a.sortKey)
      .map((entry) => entry.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function cancelReservationInFirestore(
  uid: string,
  reservationId: string
): Promise<void> {
  const docPath = `users/${uid}/reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reservations', reservationId), {
      status: 'cancelled',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}
