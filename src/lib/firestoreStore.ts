import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STYLE_INSPO,
} from '../data/seedData';
import type {
  Collection,
  Product,
  SiteSettings,
  StyleInspoLook,
} from '../types/store';
import {
  ADMIN_EMAILS,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';

function toIsoString(val: unknown): string | null {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return null;
}

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface StorefrontSnapshot {
  products: Product[];
  collections: Collection[];
  styleInspo: StyleInspoLook[];
  settings: SiteSettings;
  isLiveDatabaseData: boolean;
}

export async function fetchStorefrontData(): Promise<StorefrontSnapshot> {
  try {
    const [productsSnap, collectionsSnap, inspoSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(60))),
      getDocs(query(collection(db, 'collections'), orderBy('sortOrder', 'asc'), limit(24))),
      getDocs(query(collection(db, 'styleInspo'), orderBy('sortOrder', 'asc'), limit(24))),
      getDoc(doc(db, 'siteSettings', 'main')),
    ]);

    const liveProducts: Product[] = productsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: String(data.slug || d.id),
        description: String(data.description || ''),
        price: Number(data.price || 0),
        category: data.category,
        collectionIds: Array.isArray(data.collectionIds) ? data.collectionIds : [],
        sizes: Array.isArray(data.sizes) ? data.sizes : ['M'],
        colors: Array.isArray(data.colors) ? data.colors : [],
        status: data.status || 'In Stock',
        images: Array.isArray(data.images) ? data.images : [],
        featured: Boolean(data.featured),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        ownerId: data.ownerId,
      };
    });

    const liveCollections: Collection[] = collectionsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: String(data.slug || d.id),
        description: String(data.description || ''),
        bannerImage: String(data.bannerImage || ''),
        featured: Boolean(data.featured),
        sortOrder: Number(data.sortOrder || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        ownerId: data.ownerId,
      };
    });

    const liveInspo: StyleInspoLook[] = inspoSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        caption: String(data.caption || ''),
        image: String(data.image || ''),
        stylingNotes: String(data.stylingNotes || ''),
        location: String(data.location || ''),
        linkedProductIds: Array.isArray(data.linkedProductIds) ? data.linkedProductIds : [],
        sortOrder: Number(data.sortOrder || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        ownerId: data.ownerId,
      };
    });

    const settingsData = settingsSnap.exists() ? settingsSnap.data() : null;
    const liveSettings: SiteSettings = settingsData
      ? {
          brandName: String(settingsData.brandName || DEFAULT_SITE_SETTINGS.brandName),
          slogan: String(settingsData.slogan || DEFAULT_SITE_SETTINGS.slogan),
          heroHeadline: String(settingsData.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline),
          heroSubcopy: String(settingsData.heroSubcopy || DEFAULT_SITE_SETTINGS.heroSubcopy),
          heroImage: String(settingsData.heroImage || DEFAULT_SITE_SETTINGS.heroImage),
          announcementText: String(settingsData.announcementText || DEFAULT_SITE_SETTINGS.announcementText),
          announcementEnabled:
            typeof settingsData.announcementEnabled === 'boolean'
              ? settingsData.announcementEnabled
              : true,
          aboutHeading: String(settingsData.aboutHeading || DEFAULT_SITE_SETTINGS.aboutHeading),
          aboutBody: String(settingsData.aboutBody || DEFAULT_SITE_SETTINGS.aboutBody),
          whatsappNumber: String(settingsData.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber),
          instagramHandle: String(settingsData.instagramHandle || DEFAULT_SITE_SETTINGS.instagramHandle),
          supportEmail: String(settingsData.supportEmail || DEFAULT_SITE_SETTINGS.supportEmail),
          locationText: String(settingsData.locationText || DEFAULT_SITE_SETTINGS.locationText),
          updatedAt: toIsoString(settingsData.updatedAt),
          ownerId: settingsData.ownerId,
        }
      : DEFAULT_SITE_SETTINGS;

    const hasLiveContent = liveProducts.length > 0 || liveCollections.length > 0 || settingsSnap.exists();

    return {
      products: liveProducts.length > 0 ? liveProducts : DEFAULT_PRODUCTS,
      collections: liveCollections.length > 0 ? liveCollections : DEFAULT_COLLECTIONS,
      styleInspo: liveInspo.length > 0 ? liveInspo : DEFAULT_STYLE_INSPO,
      settings: liveSettings,
      isLiveDatabaseData: hasLiveContent,
    };
  } catch (error) {
    console.warn('Falling back to default catalog preview:', error);
    return {
      products: DEFAULT_PRODUCTS,
      collections: DEFAULT_COLLECTIONS,
      styleInspo: DEFAULT_STYLE_INSPO,
      settings: DEFAULT_SITE_SETTINGS,
      isLiveDatabaseData: false,
    };
  }
}

export async function saveProductDoc(product: Omit<Product, 'createdAt' | 'updatedAt' | 'ownerId'>, isNew: boolean): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');
  const path = `products/${product.id}`;
  let op: OperationType = isNew ? OperationType.CREATE : OperationType.UPDATE;
  try {
    const ref = doc(db, 'products', product.id);
    const existingSnap = await getDoc(ref);
    const fields = {
      name: product.name.trim(),
      slug: product.slug.trim(),
      description: product.description.trim(),
      price: Number(product.price),
      category: product.category,
      collectionIds: product.collectionIds.slice(0, 10),
      sizes: product.sizes.slice(0, 10),
      colors: product.colors.slice(0, 10),
      status: product.status,
      images: product.images.slice(0, 8),
      featured: Boolean(product.featured),
      updatedAt: serverTimestamp(),
    };
    if (!existingSnap.exists()) {
      op = OperationType.CREATE;
      await setDoc(ref, {
        ...fields,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      op = OperationType.UPDATE;
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, op, path);
  }
}

export async function deleteProductDoc(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCollectionDoc(
  item: Omit<Collection, 'createdAt' | 'updatedAt' | 'ownerId'>,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');
  const path = `collections/${item.id}`;
  let op: OperationType = isNew ? OperationType.CREATE : OperationType.UPDATE;
  try {
    const ref = doc(db, 'collections', item.id);
    const existingSnap = await getDoc(ref);
    const fields = {
      name: item.name.trim(),
      slug: item.slug.trim(),
      description: item.description.trim(),
      bannerImage: item.bannerImage.trim(),
      featured: Boolean(item.featured),
      sortOrder: Number(item.sortOrder || 0),
      updatedAt: serverTimestamp(),
    };
    if (!existingSnap.exists()) {
      op = OperationType.CREATE;
      await setDoc(ref, {
        ...fields,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      op = OperationType.UPDATE;
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, op, path);
  }
}

export async function deleteCollectionDoc(id: string): Promise<void> {
  const path = `collections/${id}`;
  try {
    await deleteDoc(doc(db, 'collections', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStyleInspoDoc(
  look: Omit<StyleInspoLook, 'createdAt' | 'updatedAt' | 'ownerId'>,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');
  const path = `styleInspo/${look.id}`;
  let op: OperationType = isNew ? OperationType.CREATE : OperationType.UPDATE;
  try {
    const ref = doc(db, 'styleInspo', look.id);
    const existingSnap = await getDoc(ref);
    const fields = {
      title: look.title.trim(),
      caption: look.caption.trim(),
      image: look.image.trim(),
      stylingNotes: look.stylingNotes.trim(),
      location: look.location.trim(),
      linkedProductIds: look.linkedProductIds.slice(0, 8),
      sortOrder: Number(look.sortOrder || 0),
      updatedAt: serverTimestamp(),
    };
    if (!existingSnap.exists()) {
      op = OperationType.CREATE;
      await setDoc(ref, {
        ...fields,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      op = OperationType.UPDATE;
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, op, path);
  }
}

export async function deleteStyleInspoDoc(id: string): Promise<void> {
  const path = `styleInspo/${id}`;
  try {
    await deleteDoc(doc(db, 'styleInspo', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettingsDoc(settings: SiteSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');
  const path = 'siteSettings/main';
  try {
    const ref = doc(db, 'siteSettings', 'main');
    const existingSnap = await getDoc(ref);
    const payload = {
      brandName: settings.brandName.trim(),
      slogan: settings.slogan.trim(),
      heroHeadline: settings.heroHeadline.trim(),
      heroSubcopy: settings.heroSubcopy.trim(),
      heroImage: settings.heroImage.trim(),
      announcementText: settings.announcementText.trim(),
      announcementEnabled: Boolean(settings.announcementEnabled),
      aboutHeading: settings.aboutHeading.trim(),
      aboutBody: settings.aboutBody.trim(),
      whatsappNumber: settings.whatsappNumber.trim(),
      instagramHandle: settings.instagramHandle.trim(),
      supportEmail: settings.supportEmail.trim(),
      locationText: settings.locationText.trim(),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, ownerId: uid });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishStarterCatalogToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');

  const [existingCols, existingProds, existingLooks, existingSettings] = await Promise.all([
    getDocs(query(collection(db, 'collections'), limit(50))),
    getDocs(query(collection(db, 'products'), limit(100))),
    getDocs(query(collection(db, 'styleInspo'), limit(50))),
    getDoc(doc(db, 'siteSettings', 'main')),
  ]);

  const colIds = new Set(existingCols.docs.map((d) => d.id));
  const prodIds = new Set(existingProds.docs.map((d) => d.id));
  const lookIds = new Set(existingLooks.docs.map((d) => d.id));

  for (const col of DEFAULT_COLLECTIONS) {
    if (!colIds.has(col.id)) {
      await saveCollectionDoc(col, true);
    }
  }
  for (const prod of DEFAULT_PRODUCTS) {
    if (!prodIds.has(prod.id)) {
      await saveProductDoc(prod, true);
    }
  }
  for (const look of DEFAULT_STYLE_INSPO) {
    if (!lookIds.has(look.id)) {
      await saveStyleInspoDoc(look, true);
    }
  }
  if (!existingSettings.exists()) {
    await saveSiteSettingsDoc(DEFAULT_SITE_SETTINGS);
  }
}
