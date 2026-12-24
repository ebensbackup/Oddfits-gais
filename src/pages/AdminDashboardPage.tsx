import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { STUDIO_ASSETS } from '../data/seedData';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteCollectionDoc,
  deleteProductDoc,
  deleteStyleInspoDoc,
  publishStarterCatalogToFirestore,
  saveCollectionDoc,
  saveProductDoc,
  saveSiteSettingsDoc,
  saveStyleInspoDoc,
} from '../lib/firestoreStore';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  STANDARD_SIZES,
  type Collection,
  type Product,
  type ProductCategory,
  type ProductStatus,
  type SiteSettings,
  type StyleInspoLook,
} from '../types/store';
import {
  formatNaira,
  getDirectImageLinkHint,
  parsePriceInput,
  slugify,
  validateCollectionInput,
  validateProductInput,
  validateSiteSettingsInput,
  validateStyleInspoInput,
} from '../utils/commerce';
import { AdminDropAlertsPanel } from '../components/AdminDropAlertsPanel';
import {
  ProductPhotosManager,
  SingleImageManager,
} from '../components/AdminImageManager';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';

type AdminTab = 'products' | 'collections' | 'inspo' | 'alerts' | 'settings';

interface AdminDashboardPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isLiveDatabaseData: boolean;
  products: Product[];
  collections: Collection[];
  styleInspo: StyleInspoLook[];
  settings: SiteSettings;
  onReloadStorefront: () => Promise<void>;
}

export function AdminDashboardPage({
  user,
  authReady,
  isAdmin,
  isLiveDatabaseData,
  products,
  collections,
  styleInspo,
  settings,
  onReloadStorefront,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<{
    isNew: boolean;
    id: string;
    name: string;
    slug: string;
    description: string;
    price: string;
    category: ProductCategory;
    collectionIds: string[];
    sizesText: string;
    colorsText: string;
    status: ProductStatus;
    images: string[];
    featured: boolean;
  } | null>(null);

  // Collection editor state
  const [editingCollection, setEditingCollection] = useState<{
    isNew: boolean;
    id: string;
    name: string;
    slug: string;
    description: string;
    bannerImage: string;
    sortOrder: string;
    featured: boolean;
  } | null>(null);

  // Style Inspo editor state
  const [editingLook, setEditingLook] = useState<{
    isNew: boolean;
    id: string;
    title: string;
    caption: string;
    image: string;
    stylingNotes: string;
    location: string;
    linkedProductIds: string[];
    sortOrder: string;
  } | null>(null);

  // Site settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const anyModalOpen = Boolean(editingProduct || editingCollection || editingLook);
  useEffect(() => {
    if (!anyModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyModalOpen]);

  const showMessage = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handlePublishStarter = async () => {
    setBusy(true);
    try {
      await publishStarterCatalogToFirestore();
      await onReloadStorefront();
      showMessage('ok', 'Starter catalog, collections, Style Inspo, and settings saved to database.');
    } catch (err) {
      showMessage('err', err instanceof Error ? err.message : 'Failed to publish starter catalog.');
    } finally {
      setBusy(false);
    }
  };

  // --- Auth gate views ---
  if (!authReady) {
    return (
      <div className="max-w-lg mx-auto px-6 py-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#0D0D0D]/60">
          Verifying administrator session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-20">
        <div className="max-w-md mx-auto glass-dark-solid rounded-[28px] text-[#F5F2EB] p-8 sm:p-10">
          <div className="mb-6">
            <BrandLogo variant="white" size="md" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E83D1F] mb-2">
            Protected Area
          </p>
          <h1 className="font-display font-extrabold uppercase text-4xl leading-none mb-3">
            Owner Admin Sign-In
          </h1>
          <p className="text-sm text-white/75 leading-relaxed mb-7">
            Sign in with your authorized Google account to add or edit products, prices, collections, banners, and Style Inspo looks. Customers cannot access these controls.
          </p>

          {authError && (
            <div className="mb-5 p-3 rounded-[12px] bg-[#E83D1F]/20 border border-[#E83D1F] text-xs text-white">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="glass-btn-soft glass-sheen glass-accent w-full rounded-[14px] py-3.5 px-5 text-white text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 disabled:opacity-60"
          >
            {signingIn ? 'Signing In...' : 'Sign In With Google'}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-20">
        <div className="max-w-md mx-auto glass-light rounded-[28px] p-8 sm:p-10 text-center">
          <h1 className="font-display font-bold uppercase text-4xl mb-3">
            Access Restricted
          </h1>
          <p className="text-sm text-[#0D0D0D]/70 leading-relaxed mb-2">
            You are signed in as <span className="font-semibold text-[#0D0D0D]">{user.email}</span>, which does not have administrator permissions for ODD. FITS.
          </p>
          <p className="text-xs text-[#0D0D0D]/55 mb-7">
            Please sign out and sign in with the authorized store owner account.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="glass-btn-soft glass-sheen inline-flex items-center gap-2 rounded-[14px] bg-[#0D0D0D] text-white px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#E83D1F]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  // --- Save handlers ---
  const ensureFriendlyError = (err: unknown, fallback: string): string => {
    if (err instanceof Error) {
      try {
        const parsed = JSON.parse(err.message) as { error?: string };
        if (parsed?.error) return parsed.error;
      } catch {
        // Plain error message
      }
      return err.message;
    }
    return fallback;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setModalError(null);
    const priceNum = parsePriceInput(editingProduct.price);
    const sizes = editingProduct.sizesText.split(',').map((s) => s.trim()).filter(Boolean);
    const colors = editingProduct.colorsText.split(',').map((s) => s.trim()).filter(Boolean);
    const images = editingProduct.images.map((s) => s.trim()).filter(Boolean);
    const finalSlug = editingProduct.slug.trim() || slugify(editingProduct.name);
    const finalId = editingProduct.isNew
      ? `${finalSlug || 'item'}-${Date.now().toString(36)}`.replace(/[^a-zA-Z0-9_-]/g, '')
      : editingProduct.id;

    const validation = validateProductInput({
      name: editingProduct.name,
      slug: finalSlug,
      description: editingProduct.description,
      price: priceNum,
      category: editingProduct.category,
      collectionIds: editingProduct.collectionIds,
      sizes,
      colors,
      status: editingProduct.status,
      images,
    });
    if (!validation.valid) {
      setModalError(validation.errors[0]);
      return;
    }
    const imageHint = images.map(getDirectImageLinkHint).find(Boolean);
    if (imageHint) {
      setModalError(imageHint);
      return;
    }

    setBusy(true);
    try {
      // If editing/adding before the catalog was seeded, keep all starter items intact.
      if (!isLiveDatabaseData) {
        await publishStarterCatalogToFirestore();
      }
      await saveProductDoc(
        {
          id: finalId,
          name: editingProduct.name.trim(),
          slug: finalSlug,
          description: editingProduct.description.trim(),
          price: priceNum,
          category: editingProduct.category,
          collectionIds: editingProduct.collectionIds,
          sizes,
          colors,
          status: editingProduct.status,
          images,
          featured: editingProduct.featured,
        },
        editingProduct.isNew
      );
      await onReloadStorefront();
      setEditingProduct(null);
      setModalError(null);
      showMessage('ok', editingProduct.isNew ? 'Product added live.' : 'Product saved live.');
    } catch (err) {
      const msg = ensureFriendlyError(err, 'Unable to save product.');
      setModalError(msg);
      showMessage('err', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setBusy(true);
    try {
      await deleteProductDoc(product.id);
      await onReloadStorefront();
      showMessage('ok', `Deleted "${product.name}".`);
    } catch (err) {
      showMessage('err', err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCollection) return;
    setModalError(null);
    const finalSlug = editingCollection.slug.trim() || slugify(editingCollection.name);
    const sortNum = Number(editingCollection.sortOrder || 0);
    const finalId = editingCollection.isNew
      ? finalSlug.replace(/[^a-zA-Z0-9_-]/g, '') || `col-${Date.now().toString(36)}`
      : editingCollection.id;

    const validation = validateCollectionInput({
      name: editingCollection.name,
      slug: finalSlug,
      description: editingCollection.description,
      bannerImage: editingCollection.bannerImage,
      sortOrder: sortNum,
    });
    if (!validation.valid) {
      setModalError(validation.errors[0]);
      return;
    }
    const hint = getDirectImageLinkHint(editingCollection.bannerImage);
    if (hint) {
      setModalError(hint);
      return;
    }

    setBusy(true);
    try {
      if (!isLiveDatabaseData) {
        await publishStarterCatalogToFirestore();
      }
      await saveCollectionDoc(
        {
          id: finalId,
          name: editingCollection.name.trim(),
          slug: finalSlug,
          description: editingCollection.description.trim(),
          bannerImage: editingCollection.bannerImage.trim(),
          sortOrder: sortNum,
          featured: editingCollection.featured,
        },
        editingCollection.isNew
      );
      await onReloadStorefront();
      setEditingCollection(null);
      setModalError(null);
      showMessage('ok', editingCollection.isNew ? 'Collection created.' : 'Collection updated.');
    } catch (err) {
      const msg = ensureFriendlyError(err, 'Unable to save collection.');
      setModalError(msg);
      showMessage('err', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCollection = async (col: Collection) => {
    setBusy(true);
    try {
      await deleteCollectionDoc(col.id);
      await onReloadStorefront();
      showMessage('ok', `Removed collection "${col.name}".`);
    } catch (err) {
      showMessage('err', err instanceof Error ? err.message : 'Unable to delete collection.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLook) return;
    setModalError(null);
    const sortNum = Number(editingLook.sortOrder || 0);
    const finalId = editingLook.isNew
      ? `look-${Date.now().toString(36)}`
      : editingLook.id;

    const validation = validateStyleInspoInput({
      title: editingLook.title,
      caption: editingLook.caption,
      image: editingLook.image,
      stylingNotes: editingLook.stylingNotes,
      location: editingLook.location,
      linkedProductIds: editingLook.linkedProductIds,
    });
    if (!validation.valid) {
      setModalError(validation.errors[0]);
      return;
    }
    const hint = getDirectImageLinkHint(editingLook.image);
    if (hint) {
      setModalError(hint);
      return;
    }

    setBusy(true);
    try {
      if (!isLiveDatabaseData) {
        await publishStarterCatalogToFirestore();
      }
      await saveStyleInspoDoc(
        {
          id: finalId,
          title: editingLook.title.trim(),
          caption: editingLook.caption.trim(),
          image: editingLook.image.trim(),
          stylingNotes: editingLook.stylingNotes.trim(),
          location: editingLook.location.trim(),
          linkedProductIds: editingLook.linkedProductIds,
          sortOrder: sortNum,
        },
        editingLook.isNew
      );
      await onReloadStorefront();
      setEditingLook(null);
      setModalError(null);
      showMessage('ok', editingLook.isNew ? 'Style Inspo look added.' : 'Look updated.');
    } catch (err) {
      const msg = ensureFriendlyError(err, 'Unable to save look.');
      setModalError(msg);
      showMessage('err', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLook = async (look: StyleInspoLook) => {
    setBusy(true);
    try {
      await deleteStyleInspoDoc(look.id);
      await onReloadStorefront();
      showMessage('ok', `Deleted "${look.title}".`);
    } catch (err) {
      showMessage('err', err instanceof Error ? err.message : 'Unable to delete look.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSiteSettingsInput(settingsDraft);
    if (!validation.valid) {
      showMessage('err', validation.errors[0]);
      return;
    }
    setBusy(true);
    try {
      await saveSiteSettingsDoc(settingsDraft);
      await onReloadStorefront();
      showMessage('ok', 'Website settings updated live.');
    } catch (err) {
      showMessage('err', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-10 lg:py-14">
      {/* Admin Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#0D0D0D]/15 mb-8">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authenticated Owner · {user.email}</span>
          </p>
          <h1 className="font-display font-extrabold uppercase text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.9] text-[#0D0D0D]">
            Store Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isLiveDatabaseData && (
            <button
              type="button"
              disabled={busy}
              onClick={handlePublishStarter}
              className="glass-btn-soft glass-accent inline-flex items-center gap-2 rounded-[12px] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] hover:brightness-110 disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              <span>Publish Starter Catalog</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onReloadStorefront();
              showMessage('ok', 'Refreshed from database.');
            }}
            className="glass-btn-soft inline-flex items-center gap-2 rounded-[12px] border border-[#0D0D0D]/14 bg-white/75 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="glass-btn-soft inline-flex items-center gap-2 rounded-[12px] bg-[#0D0D0D] text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#E83D1F]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mb-6 px-4 py-3 text-sm flex items-center justify-between gap-4 border ${
            feedback.type === 'ok'
              ? 'bg-white border-[#0D0D0D]/25 text-[#0D0D0D]'
              : 'bg-[#E83D1F] border-[#E83D1F] text-white'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 text-[#E83D1F]" />}
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss message">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Database guidance notice when viewing preview seed */}
      {!isLiveDatabaseData && (
        <div className="mb-8 rounded-[16px] bg-[#EAE4D7] border border-[#0D0D0D]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#0D0D0D]/80 leading-relaxed">
            <strong className="text-[#0D0D0D]">Starter catalog active.</strong> Editing any price, photo, or product automatically saves all 9 pieces, 4 collections, 8 Style Inspo looks, and settings to your live database — or tap <em>Publish Starter Catalog</em> above anytime.
          </div>
        </div>
      )}

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Products', value: products.length },
          { label: 'Collections', value: collections.length },
          { label: 'Style Inspo', value: styleInspo.length },
          { label: 'Data Source', value: isLiveDatabaseData ? 'Live DB' : 'Starter' },
        ].map((stat) => (
          <div key={stat.label} className="glass-light rounded-[20px] p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/55 mb-1">
              {stat.label}
            </p>
            <p className="font-display font-bold text-3xl text-[#0D0D0D] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#0D0D0D]/10">
        {(
          [
            { id: 'products', label: 'Products' },
            { id: 'collections', label: 'Collections' },
            { id: 'inspo', label: 'Style Inspo' },
            { id: 'alerts', label: 'Drop Alerts' },
            { id: 'settings', label: 'Website & Banners' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id === 'settings') setSettingsDraft(settings);
            }}
            className={`glass-btn-soft rounded-[12px] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] whitespace-nowrap border ${
              activeTab === tab.id
                ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                : 'bg-white/70 text-[#0D0D0D]/75 border-[#0D0D0D]/12 hover:bg-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold uppercase text-3xl">Manage Products</h2>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setEditingProduct({
                  isNew: true,
                  id: '',
                  name: '',
                  slug: '',
                  description: '',
                  price: '35000',
                  category: 'Graphic Tees',
                  collectionIds: collections[0] ? [collections[0].id] : [],
                  sizesText: 'S, M, L, XL',
                  colorsText: 'Washed Black',
                  status: 'In Stock',
                  images: [STUDIO_ASSETS.teeCream],
                  featured: true,
                });
              }}
              className="glass-btn-soft glass-accent inline-flex items-center gap-2 rounded-[12px] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:brightness-110"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto glass-light rounded-[22px]">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="bg-[#0D0D0D] text-[#F5F2EB] font-mono text-[11px] uppercase tracking-[0.12em]">
                <tr>
                  <th className="py-3.5 px-4">Item</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Sizes</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0D0D0D]/10">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#F5F2EB]/60">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-14 bg-[#EAE4D7] shrink-0 overflow-hidden">
                          <SafeImage src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#0D0D0D]">{prod.name}</p>
                          <p className="font-mono text-[11px] text-[#0D0D0D]/50">
                            {prod.featured ? 'Featured · ' : ''}
                            {prod.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#0D0D0D]/75">{prod.category}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-semibold">
                      {formatNaira(prod.price)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">{prod.status}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#0D0D0D]/65">
                      {prod.sizes.join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setModalError(null);
                          setEditingProduct({
                            isNew: false,
                            id: prod.id,
                            name: prod.name,
                            slug: prod.slug,
                            description: prod.description,
                            price: String(prod.price),
                            category: prod.category,
                            collectionIds: prod.collectionIds,
                            sizesText: prod.sizes.join(', '),
                            colorsText: prod.colors.join(', '),
                            status: prod.status,
                            images: [...prod.images],
                            featured: prod.featured,
                          });
                        }}
                        aria-label={`Edit ${prod.name}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#0D0D0D]/20 text-xs font-semibold mr-2 hover:bg-[#0D0D0D] hover:text-white transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteProduct(prod)}
                        aria-label={`Delete ${prod.name}`}
                        className="inline-flex items-center justify-center p-1.5 border border-[#0D0D0D]/20 text-[#0D0D0D]/70 hover:bg-[#E83D1F] hover:border-[#E83D1F] hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COLLECTIONS */}
      {activeTab === 'collections' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold uppercase text-3xl">Manage Collections</h2>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setEditingCollection({
                  isNew: true,
                  id: '',
                  name: '',
                  slug: '',
                  description: '',
                  bannerImage: STUDIO_ASSETS.hero,
                  sortOrder: String(collections.length + 1),
                  featured: true,
                });
              }}
              className="inline-flex items-center gap-2 bg-[#E83D1F] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#0D0D0D] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Collection</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => {
              const assignedCount = products.filter((p) => p.collectionIds.includes(col.id)).length;
              return (
                <div key={col.id} className="glass-light rounded-[22px] p-2.5 flex flex-col">
                  <div className="aspect-[16/9] rounded-[15px] bg-[#171717] overflow-hidden">
                    <SafeImage src={col.bannerImage} alt={col.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/55 mb-1 tabular-nums">
                      Order {col.sortOrder} · {assignedCount} assigned {assignedCount === 1 ? 'piece' : 'pieces'}
                    </p>
                    <h3 className="font-display font-bold uppercase text-2xl mb-2">{col.name}</h3>
                    <p className="text-sm text-[#0D0D0D]/70 mb-5 flex-1">{col.description}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setModalError(null);
                          setEditingCollection({
                            isNew: false,
                            id: col.id,
                            name: col.name,
                            slug: col.slug,
                            description: col.description,
                            bannerImage: col.bannerImage,
                            sortOrder: String(col.sortOrder),
                            featured: col.featured,
                          });
                        }}
                        className="flex-1 py-2 border border-[#0D0D0D]/20 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#0D0D0D] hover:text-white transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteCollection(col)}
                        aria-label={`Delete ${col.name}`}
                        className="px-3 py-2 border border-[#0D0D0D]/20 hover:bg-[#E83D1F] hover:border-[#E83D1F] hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: STYLE INSPO */}
      {activeTab === 'inspo' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold uppercase text-3xl">Manage Style Inspo</h2>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setEditingLook({
                  isNew: true,
                  id: '',
                  title: '',
                  caption: '',
                  image: STUDIO_ASSETS.inspoBlueAf1,
                  stylingNotes: '',
                  location: 'Jos',
                  linkedProductIds: [],
                  sortOrder: String(styleInspo.length + 1),
                });
              }}
              className="inline-flex items-center gap-2 bg-[#E83D1F] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#0D0D0D] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Look</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {styleInspo.map((look) => (
              <div key={look.id} className="glass-light rounded-[22px] p-2.5 flex flex-col">
                <div className="aspect-[3/4] max-h-72 rounded-[15px] bg-[#171717] overflow-hidden">
                  <SafeImage src={look.image} alt={look.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/55 mb-1">
                    {look.location || 'Editorial'}
                  </p>
                  <h3 className="font-display font-bold uppercase text-2xl mb-2">{look.title}</h3>
                  <p className="text-sm text-[#0D0D0D]/70 mb-5 flex-1">{look.caption}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalError(null);
                        setEditingLook({
                          isNew: false,
                          id: look.id,
                          title: look.title,
                          caption: look.caption,
                          image: look.image,
                          stylingNotes: look.stylingNotes,
                          location: look.location,
                          linkedProductIds: look.linkedProductIds,
                          sortOrder: String(look.sortOrder),
                        });
                      }}
                      className="flex-1 py-2 border border-[#0D0D0D]/20 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#0D0D0D] hover:text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteLook(look)}
                      aria-label={`Delete ${look.title}`}
                      className="px-3 py-2 border border-[#0D0D0D]/20 hover:bg-[#E83D1F] hover:border-[#E83D1F] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: DROP ALERTS */}
      {activeTab === 'alerts' && (
        <AdminDropAlertsPanel onShowMessage={showMessage} />
      )}

      {/* TAB 5: WEBSITE SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="max-w-3xl glass-light rounded-[26px] p-6 sm:p-8 space-y-6">
          <h2 className="font-display font-bold uppercase text-3xl pb-4 border-b border-[#0D0D0D]/10">
            Brand, Banners & Contact Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Brand Name</span>
              <input
                type="text"
                required
                value={settingsDraft.brandName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Slogan</span>
              <input
                type="text"
                required
                value={settingsDraft.slogan}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, slogan: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>

          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Hero Headline</span>
            <input
              type="text"
              required
              value={settingsDraft.heroHeadline}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })}
              className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
            />
          </label>

          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Hero Subcopy</span>
            <textarea
              rows={2}
              required
              value={settingsDraft.heroSubcopy}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubcopy: e.target.value })}
              className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
            />
          </label>

          <SingleImageManager
            label="Hero Banner Image"
            value={settingsDraft.heroImage}
            onChange={(url) => setSettingsDraft({ ...settingsDraft, heroImage: url })}
          />

          <div className="pt-4 border-t border-[#0D0D0D]/10 space-y-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={settingsDraft.announcementEnabled}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, announcementEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#E83D1F]"
              />
              <span>Show Announcement Ticker Banner</span>
            </label>
            <input
              type="text"
              required
              value={settingsDraft.announcementText}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })}
              className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="pt-4 border-t border-[#0D0D0D]/10 space-y-4">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">About Section Heading</span>
              <input
                type="text"
                required
                value={settingsDraft.aboutHeading}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, aboutHeading: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">About Manifesto Copy</span>
              <textarea
                rows={4}
                required
                value={settingsDraft.aboutBody}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, aboutBody: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#0D0D0D]/10">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">WhatsApp Order Number</span>
              <input
                type="text"
                required
                value={settingsDraft.whatsappNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm font-mono"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Instagram Handle</span>
              <input
                type="text"
                required
                value={settingsDraft.instagramHandle}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Support Email</span>
              <input
                type="email"
                required
                value={settingsDraft.supportEmail}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">Location & Delivery Line</span>
              <input
                type="text"
                required
                value={settingsDraft.locationText}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, locationText: e.target.value })}
                className="w-full border border-[#0D0D0D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="bg-[#E83D1F] text-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#0D0D0D] transition-colors disabled:opacity-60"
          >
            {busy ? 'Saving...' : 'Save Website Settings'}
          </button>
        </form>
      )}

      {/* PRODUCT EDITOR MODAL (Portaled above sticky Header) */}
      {editingProduct &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] bg-[#0D0D0D]/65 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct.isNew ? 'Add New Product' : 'Edit Product'}
          >
            <form
              onSubmit={handleSaveProduct}
              className="bg-[#F5F2EB] rounded-t-[26px] sm:rounded-[28px] border border-white/80 shadow-2xl w-full max-w-2xl max-h-[94dvh] sm:max-h-[92vh] flex flex-col overflow-hidden"
            >
              <div className="shrink-0 flex items-center justify-between border-b border-[#0D0D0D]/15 px-5 sm:px-8 py-4 bg-[#F5F2EB]">
                <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl leading-none">
                  {editingProduct.isNew ? 'Add New Product' : 'Edit Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingProduct(null);
                  }}
                  aria-label="Close editor"
                  className="w-9 h-9 rounded-[10px] border border-[#0D0D0D]/15 bg-white flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Name</span>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          name: e.target.value,
                          slug: editingProduct.isNew ? slugify(e.target.value) : editingProduct.slug,
                        })
                      }
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                  <label className="block">
                    <span className="flex items-center justify-between font-mono text-[11px] uppercase text-[#0D0D0D]/60 mb-1">
                      <span>Price (NGN ₦)</span>
                      {Number.isFinite(parsePriceInput(editingProduct.price)) &&
                        parsePriceInput(editingProduct.price) > 0 && (
                          <span className="text-[#E83D1F] font-semibold tabular-nums">
                            {formatNaira(parsePriceInput(editingProduct.price))}
                          </span>
                        )}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="35000"
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: e.target.value.replace(/[^\d,]/g, ''),
                        })
                      }
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Category</span>
                    <select
                      value={editingProduct.category}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, category: e.target.value as ProductCategory })
                      }
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Availability</span>
                    <select
                      value={editingProduct.status}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, status: e.target.value as ProductStatus })
                      }
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                    >
                      {PRODUCT_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Slug (auto-filled from name)</span>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) => setEditingProduct({ ...editingProduct, slug: slugify(e.target.value) })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-xs font-mono focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Description</span>
                  <textarea
                    rows={3}
                    required
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">
                      Sizes (comma separated)
                    </span>
                    <input
                      type="text"
                      required
                      value={editingProduct.sizesText}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sizesText: e.target.value })}
                      placeholder={STANDARD_SIZES.join(', ')}
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">
                      Colours (comma separated)
                    </span>
                    <input
                      type="text"
                      value={editingProduct.colorsText}
                      onChange={(e) => setEditingProduct({ ...editingProduct, colorsText: e.target.value })}
                      placeholder="Washed Black, Warm Cream"
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                </div>

                <div>
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-2">
                    Assign Collections
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {collections.map((col) => {
                      const checked = editingProduct.collectionIds.includes(col.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              collectionIds: checked
                                ? editingProduct.collectionIds.filter((id) => id !== col.id)
                                : [...editingProduct.collectionIds, col.id],
                            })
                          }
                          className={`rounded-[10px] px-3 py-2 text-xs font-semibold border transition-colors ${
                            checked
                              ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                              : 'bg-white text-[#0D0D0D]/75 border-[#0D0D0D]/20'
                          }`}
                        >
                          {col.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ProductPhotosManager
                  images={editingProduct.images}
                  onChange={(images) => setEditingProduct({ ...editingProduct, images })}
                />

                <label className="inline-flex items-center gap-2.5 text-sm font-semibold py-1">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#E83D1F]"
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>

              <div className="shrink-0 px-5 sm:px-8 py-4 border-t border-[#0D0D0D]/15 bg-[#F5F2EB] space-y-3">
                {modalError && (
                  <div className="rounded-[12px] bg-[#E83D1F] text-white px-3.5 py-2.5 text-xs font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{modalError}</span>
                  </div>
                )}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setEditingProduct(null);
                    }}
                    className="rounded-[12px] px-5 py-2.5 border border-[#0D0D0D]/20 bg-white text-xs font-semibold uppercase tracking-[0.12em] min-h-[42px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-[12px] px-6 py-2.5 bg-[#E83D1F] text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#0D0D0D] transition-colors disabled:opacity-60 min-h-[42px]"
                  >
                    {busy ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* COLLECTION EDITOR MODAL (Portaled above sticky Header) */}
      {editingCollection &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] bg-[#0D0D0D]/65 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingCollection.isNew ? 'New Collection' : 'Edit Collection'}
          >
            <form
              onSubmit={handleSaveCollection}
              className="bg-[#F5F2EB] rounded-t-[26px] sm:rounded-[28px] border border-white/80 shadow-2xl w-full max-w-lg max-h-[94dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="shrink-0 flex items-center justify-between border-b border-[#0D0D0D]/15 px-5 sm:px-8 py-4 bg-[#F5F2EB]">
                <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl leading-none">
                  {editingCollection.isNew ? 'New Collection' : 'Edit Collection'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingCollection(null);
                  }}
                  aria-label="Close editor"
                  className="w-9 h-9 rounded-[10px] border border-[#0D0D0D]/15 bg-white flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-4">
                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Collection Name</span>
                  <input
                    type="text"
                    required
                    value={editingCollection.name}
                    onChange={(e) =>
                      setEditingCollection({
                        ...editingCollection,
                        name: e.target.value,
                        slug: editingCollection.isNew ? slugify(e.target.value) : editingCollection.slug,
                      })
                    }
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Slug</span>
                    <input
                      type="text"
                      required
                      value={editingCollection.slug}
                      onChange={(e) => setEditingCollection({ ...editingCollection, slug: slugify(e.target.value) })}
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-xs font-mono focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Sort Order</span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={editingCollection.sortOrder}
                      onChange={(e) => setEditingCollection({ ...editingCollection, sortOrder: e.target.value })}
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Description</span>
                  <textarea
                    rows={3}
                    required
                    value={editingCollection.description}
                    onChange={(e) => setEditingCollection({ ...editingCollection, description: e.target.value })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>
                <SingleImageManager
                  label="Banner Image"
                  value={editingCollection.bannerImage}
                  onChange={(url) => setEditingCollection({ ...editingCollection, bannerImage: url })}
                />
              </div>

              <div className="shrink-0 px-5 sm:px-8 py-4 border-t border-[#0D0D0D]/15 bg-[#F5F2EB] space-y-3">
                {modalError && (
                  <div className="rounded-[12px] bg-[#E83D1F] text-white px-3.5 py-2.5 text-xs font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{modalError}</span>
                  </div>
                )}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setEditingCollection(null);
                    }}
                    className="rounded-[12px] px-5 py-2.5 border border-[#0D0D0D]/20 bg-white text-xs font-semibold uppercase min-h-[42px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-[12px] px-6 py-2.5 bg-[#E83D1F] text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#0D0D0D] transition-colors disabled:opacity-60 min-h-[42px]"
                  >
                    {busy ? 'Saving...' : 'Save Collection'}
                  </button>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* STYLE INSPO EDITOR MODAL (Portaled above sticky Header) */}
      {editingLook &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] bg-[#0D0D0D]/65 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingLook.isNew ? 'Add Style Inspo Look' : 'Edit Look'}
          >
            <form
              onSubmit={handleSaveLook}
              className="bg-[#F5F2EB] rounded-t-[26px] sm:rounded-[28px] border border-white/80 shadow-2xl w-full max-w-lg max-h-[94dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="shrink-0 flex items-center justify-between border-b border-[#0D0D0D]/15 px-5 sm:px-8 py-4 bg-[#F5F2EB]">
                <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl leading-none">
                  {editingLook.isNew ? 'Add Style Inspo Look' : 'Edit Look'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingLook(null);
                  }}
                  aria-label="Close editor"
                  className="w-9 h-9 rounded-[10px] border border-[#0D0D0D]/15 bg-white flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-4">
                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Look Title</span>
                  <input
                    type="text"
                    required
                    value={editingLook.title}
                    onChange={(e) => setEditingLook({ ...editingLook, title: e.target.value })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Location</span>
                    <input
                      type="text"
                      value={editingLook.location}
                      onChange={(e) => setEditingLook({ ...editingLook, location: e.target.value })}
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Sort Order</span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={editingLook.sortOrder}
                      onChange={(e) => setEditingLook({ ...editingLook, sortOrder: e.target.value })}
                      className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#E83D1F]"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Caption</span>
                  <textarea
                    rows={2}
                    required
                    value={editingLook.caption}
                    onChange={(e) => setEditingLook({ ...editingLook, caption: e.target.value })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-1">Styling Notes</span>
                  <textarea
                    rows={2}
                    value={editingLook.stylingNotes}
                    onChange={(e) => setEditingLook({ ...editingLook, stylingNotes: e.target.value })}
                    className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-sm focus:outline-none focus:border-[#E83D1F]"
                  />
                </label>
                <SingleImageManager
                  label="Look Photo"
                  value={editingLook.image}
                  onChange={(url) => setEditingLook({ ...editingLook, image: url })}
                />

                <div>
                  <span className="font-mono text-[11px] uppercase text-[#0D0D0D]/60 block mb-2">
                    Link Shop Pieces (up to 8)
                  </span>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                    {products.map((p) => {
                      const checked = editingLook.linkedProductIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            setEditingLook({
                              ...editingLook,
                              linkedProductIds: checked
                                ? editingLook.linkedProductIds.filter((id) => id !== p.id)
                                : editingLook.linkedProductIds.length < 8
                                ? [...editingLook.linkedProductIds, p.id]
                                : editingLook.linkedProductIds,
                            })
                          }
                          className={`rounded-[8px] px-2.5 py-1.5 text-xs border ${
                            checked
                              ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                              : 'bg-white text-[#0D0D0D]/75 border-[#0D0D0D]/20'
                          }`}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="shrink-0 px-5 sm:px-8 py-4 border-t border-[#0D0D0D]/15 bg-[#F5F2EB] space-y-3">
                {modalError && (
                  <div className="rounded-[12px] bg-[#E83D1F] text-white px-3.5 py-2.5 text-xs font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{modalError}</span>
                  </div>
                )}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setEditingLook(null);
                    }}
                    className="rounded-[12px] px-5 py-2.5 border border-[#0D0D0D]/20 bg-white text-xs font-semibold uppercase min-h-[42px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-[12px] px-6 py-2.5 bg-[#E83D1F] text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#0D0D0D] transition-colors disabled:opacity-60 min-h-[42px]"
                  >
                    {busy ? 'Saving...' : 'Save Look'}
                  </button>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
