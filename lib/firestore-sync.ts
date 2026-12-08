'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_HOMEPAGE_SETTINGS,
  SEED_PRODUCTS,
  SEED_RECOMMENDATIONS,
  SEED_REVIEWS,
} from './seed-data';
import type {
  Banner,
  Category,
  Coupon,
  HomepageSettings,
  Product,
  Recommendation,
  Review,
  TrackingRecord,
} from '@/types/shopease';

export async function fetchPublicCatalogFromFirestore(): Promise<{
  seeded: boolean;
  products: Product[];
  categories: Category[];
  banners: Banner[];
  coupons: Coupon[];
  reviews: Review[];
  recommendations: Recommendation[];
  homepageSettings: HomepageSettings | null;
}> {
  try {
    const [prodSnap, catSnap, banSnap, coupSnap, revSnap, recSnap, setSnap] =
      await Promise.all([
        getDocs(collection(db, 'products')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'products')
        ),
        getDocs(collection(db, 'categories')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'categories')
        ),
        getDocs(collection(db, 'banners')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'banners')
        ),
        getDocs(collection(db, 'coupons')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'coupons')
        ),
        getDocs(collection(db, 'reviews')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'reviews')
        ),
        getDocs(collection(db, 'recommendations')).catch((e) =>
          handleFirestoreError(e, OperationType.LIST, 'recommendations')
        ),
        getDoc(doc(db, 'homepageSettings', 'global')).catch((e) =>
          handleFirestoreError(e, OperationType.GET, 'homepageSettings/global')
        ),
      ]);

    const products = prodSnap.docs.map((d) => d.data() as Product);
    return {
      seeded: products.length > 0,
      products,
      categories: catSnap.docs.map((d) => d.data() as Category),
      banners: banSnap.docs.map((d) => d.data() as Banner),
      coupons: coupSnap.docs.map((d) => d.data() as Coupon),
      reviews: revSnap.docs.map((d) => d.data() as Review),
      recommendations: recSnap.docs.map((d) => d.data() as Recommendation),
      homepageSettings: setSnap.exists() ? (setSnap.data() as HomepageSettings) : null,
    };
  } catch {
    return {
      seeded: false,
      products: [],
      categories: [],
      banners: [],
      coupons: [],
      reviews: [],
      recommendations: [],
      homepageSettings: null,
    };
  }
}

export async function seedCatalogToFirestoreOnce(): Promise<{ ok: boolean; count: number; message: string }> {
  if (!auth.currentUser) {
    return { ok: false, count: 0, message: 'Sign in with Google first to sync seed data to Firestore.' };
  }
  try {
    const sentinel = await getDoc(doc(db, 'homepageSettings', 'global'));
    if (sentinel.exists()) {
      return { ok: true, count: 0, message: 'Firestore already seeded.' };
    }

    const batch = writeBatch(db);
    for (const cat of SEED_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), cat);
    }
    for (const prod of SEED_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), prod);
    }
    for (const ban of SEED_BANNERS) {
      batch.set(doc(db, 'banners', ban.id), ban);
    }
    for (const coup of SEED_COUPONS) {
      batch.set(doc(db, 'coupons', coup.code), coup);
    }
    for (const rec of SEED_RECOMMENDATIONS) {
      batch.set(doc(db, 'recommendations', rec.id), rec);
    }
    batch.set(doc(db, 'homepageSettings', 'global'), SEED_HOMEPAGE_SETTINGS);
    await batch.commit();

    // Seed reviews in a second small batch
    const revBatch = writeBatch(db);
    for (const rev of SEED_REVIEWS) {
      revBatch.set(doc(db, 'reviews', rev.id), rev);
    }
    await revBatch.commit();

    return { ok: true, count: SEED_PRODUCTS.length, message: 'Seeded ShopEase catalog to Firestore.' };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function syncProductToFirestore(product: Product): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await setDoc(doc(db, 'products', product.id), product);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export function subscribeToOrderTracking(
  orderId: string,
  onData: (tracking: TrackingRecord) => void
): Unsubscribe | null {
  if (!auth.currentUser || !orderId) return null;
  const refDoc = doc(db, 'tracking', orderId);
  return onSnapshot(
    refDoc,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as TrackingRecord);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `tracking/${orderId}`);
    }
  );
}

export function subscribeToPublicProducts(onData: (products: Product[]) => void): Unsubscribe {
  const q = collection(db, 'products');
  return onSnapshot(
    q,
    (snap) => {
      if (!snap.empty) {
        onData(snap.docs.slice(0, 100).map((d) => d.data() as Product));
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );
}

export async function uploadImageToFirebaseStorage(
  folder: 'products' | 'profiles' | 'complaints',
  ownerId: string,
  file: File
): Promise<string> {
  if (!auth.currentUser) {
    // Fallback to browser Data URL in preview mode if Firebase Auth is not connected
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${ownerId}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export { limit };
