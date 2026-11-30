import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  SAMPLE_CONTENT_ITEMS,
  SAMPLE_LAUNCH_TASKS,
  SAMPLE_PRODUCTS,
} from '../constants/sampleData';
import type {
  ContentItem,
  ContentType,
  LaunchTask,
  Marketplace,
  ProductInput,
  ProductProfile,
  UserProfile,
} from '../types/studio';

function truncate(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => truncate(String(t), 60))
    .filter((t) => t.length > 0)
    .slice(0, 20);
}

export async function ensureUserProfile(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<UserProfile> {
  const path = `users/${params.uid}`;
  const ref = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const newProfile = {
      uid: params.uid,
      email: truncate(params.email, 256),
      displayName: truncate(params.displayName || 'Creator', 120),
      brandName: 'Studio Imprint',
      defaultMarketplace: 'Etsy' as Marketplace,
      tonePreference: 'Clear, warm, and benefit-led',
      seededSampleData: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return {
      ...newProfile,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName: string;
    brandName: string;
    defaultMarketplace: Marketplace;
    tonePreference: string;
  },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: truncate(updates.displayName || 'Creator', 120),
      brandName: truncate(updates.brandName, 120),
      defaultMarketplace: updates.defaultMarketplace,
      tonePreference: truncate(updates.tonePreference, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedInitialSampleData(uid: string): Promise<void> {
  const batch = writeBatch(db);
  const createdProductIds: string[] = [];

  for (const sample of SAMPLE_PRODUCTS) {
    const productId = makeDocId('prod');
    createdProductIds.push(productId);
    batch.set(doc(db, 'products', productId), {
      userId: uid,
      name: truncate(sample.name, 160),
      category: truncate(sample.category, 100),
      marketplace: sample.marketplace,
      audience: truncate(sample.audience, 240),
      format: truncate(sample.format, 160),
      features: truncate(sample.features, 2500),
      price: Math.max(0, Math.min(100000, Number(sample.price) || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const item of SAMPLE_CONTENT_ITEMS) {
    const product = SAMPLE_PRODUCTS[item.productIndex];
    const productId = createdProductIds[item.productIndex] || '';
    const contentId = makeDocId('cnt');
    batch.set(doc(db, 'contentItems', contentId), {
      userId: uid,
      productId,
      productName: truncate(product.name, 160),
      marketplace: product.marketplace,
      type: item.type,
      title: truncate(item.title, 200),
      body: truncate(item.body, 25000),
      tags: sanitizeTags(item.tags),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const task of SAMPLE_LAUNCH_TASKS) {
    const product = SAMPLE_PRODUCTS[task.productIndex];
    const productId = createdProductIds[task.productIndex];
    const taskId = makeDocId('tsk');
    batch.set(doc(db, 'launchTasks', taskId), {
      userId: uid,
      productId,
      productName: truncate(product.name, 160),
      marketplace: product.marketplace,
      day: task.day,
      title: truncate(task.title, 180),
      channel: truncate(task.channel, 60),
      description: truncate(task.description, 1000),
      completed: task.completed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', uid), {
    seededSampleData: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export function subscribeProducts(
  uid: string,
  onData: (items: ProductProfile[]) => void,
): Unsubscribe {
  const path = 'products';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('updatedAt', 'desc'),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ProductProfile[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ProductProfile, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function createProduct(uid: string, input: ProductInput): Promise<string> {
  const id = makeDocId('prod');
  const path = `products/${id}`;
  try {
    await setDoc(doc(db, 'products', id), {
      userId: uid,
      name: truncate(input.name, 160),
      category: truncate(input.category, 100),
      marketplace: input.marketplace,
      audience: truncate(input.audience, 240),
      format: truncate(input.format, 160),
      features: truncate(input.features, 2500),
      price: Math.max(0, Math.min(100000, Number(input.price) || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(productId: string, input: ProductInput): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      name: truncate(input.name, 160),
      category: truncate(input.category, 100),
      marketplace: input.marketplace,
      audience: truncate(input.audience, 240),
      format: truncate(input.format, 160),
      features: truncate(input.features, 2500),
      price: Math.max(0, Math.min(100000, Number(input.price) || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeContentItems(
  uid: string,
  onData: (items: ContentItem[]) => void,
): Unsubscribe {
  const path = 'contentItems';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('updatedAt', 'desc'),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ContentItem[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ContentItem, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function saveContentItem(
  uid: string,
  input: {
    productId: string;
    productName: string;
    marketplace: Marketplace;
    type: ContentType;
    title: string;
    body: string;
    tags: string[];
  },
): Promise<string> {
  const id = makeDocId('cnt');
  const path = `contentItems/${id}`;
  try {
    await setDoc(doc(db, 'contentItems', id), {
      userId: uid,
      productId: truncate(input.productId, 128),
      productName: truncate(input.productName || 'Standalone Listing', 160),
      marketplace: input.marketplace,
      type: input.type,
      title: truncate(input.title, 200),
      body: truncate(input.body, 25000),
      tags: sanitizeTags(input.tags),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateContentItem(
  contentId: string,
  updates: {
    title: string;
    body: string;
    tags: string[];
    marketplace: Marketplace;
    productName: string;
  },
): Promise<void> {
  const path = `contentItems/${contentId}`;
  try {
    await updateDoc(doc(db, 'contentItems', contentId), {
      title: truncate(updates.title, 200),
      body: truncate(updates.body, 25000),
      tags: sanitizeTags(updates.tags),
      marketplace: updates.marketplace,
      productName: truncate(updates.productName, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContentItem(contentId: string): Promise<void> {
  const path = `contentItems/${contentId}`;
  try {
    await deleteDoc(doc(db, 'contentItems', contentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeLaunchTasks(
  uid: string,
  onData: (items: LaunchTask[]) => void,
): Unsubscribe {
  const path = 'launchTasks';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('day', 'asc'),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: LaunchTask[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LaunchTask, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function createLaunchTasksBatch(
  uid: string,
  product: Pick<ProductProfile, 'id' | 'name' | 'marketplace'>,
  tasks: Array<{ day: number; title: string; channel: string; description: string }>,
): Promise<void> {
  const batch = writeBatch(db);
  for (const task of tasks.slice(0, 14)) {
    const id = makeDocId('tsk');
    const safeDay = Math.max(1, Math.min(7, Math.round(Number(task.day) || 1)));
    batch.set(doc(db, 'launchTasks', id), {
      userId: uid,
      productId: truncate(product.id, 128),
      productName: truncate(product.name, 160),
      marketplace: product.marketplace,
      day: safeDay,
      title: truncate(task.title, 180),
      channel: truncate(task.channel || 'Launch', 60),
      description: truncate(task.description, 1000),
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'launchTasks');
  }
}

export async function toggleLaunchTask(taskId: string, completed: boolean): Promise<void> {
  const path = `launchTasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'launchTasks', taskId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLaunchTask(taskId: string): Promise<void> {
  const path = `launchTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'launchTasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
