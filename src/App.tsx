import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STYLE_INSPO,
} from './data/seedData';
import { auth, testConnection } from './lib/firebase';
import { checkIsAdmin, fetchStorefrontData } from './lib/firestoreStore';
import type {
  CartItem,
  Collection,
  PageRoute,
  Product,
  SiteSettings,
  StyleInspoLook,
} from './types/store';
import { calculateCartCount, makeCartKey } from './utils/commerce';
import { BrandLogo } from './components/BrandLogo';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NotificationToast } from './components/NotificationToast';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  CollectionDetailPage,
  CollectionsDirectoryPage,
} from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { StyleInspoPage } from './pages/StyleInspoPage';

const CART_STORAGE_KEY = 'odd_fits_cart_v1';

function parseHashRoute(hash: string): PageRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { page: 'home' };
  const parts = clean.split('/').filter(Boolean);
  switch (parts[0]) {
    case 'shop':
      return { page: 'shop' };
    case 'collections':
      return parts[1]
        ? { page: 'collection', slug: decodeURIComponent(parts[1]) }
        : { page: 'collections' };
    case 'product':
      return parts[1]
        ? { page: 'product', slug: decodeURIComponent(parts[1]) }
        : { page: 'shop' };
    case 'style-inspo':
      return { page: 'inspo' };
    case 'about':
      return { page: 'about' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

function toHashPath(route: PageRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop':
      return '#/shop';
    case 'collections':
      return '#/collections';
    case 'collection':
      return `#/collections/${encodeURIComponent(route.slug)}`;
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'inspo':
      return '#/style-inspo';
    case 'about':
      return '#/about';
    case 'admin':
      return '#/admin';
  }
}

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { page: 'home' }
  );

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [collections, setCollections] = useState<Collection[]>(DEFAULT_COLLECTIONS);
  const [styleInspo, setStyleInspo] = useState<StyleInspoLook[]>(DEFAULT_STYLE_INSPO);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isLiveDatabaseData, setIsLiveDatabaseData] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() =>
    typeof window !== 'undefined' ? loadStoredCart() : []
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Brief brand curtain loader (skipped with ?autostart=1 or reduced motion)
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  useEffect(() => {
    if (!showLoader) return;
    const timer = window.setTimeout(() => setShowLoader(false), 1150);
    return () => window.clearTimeout(timer);
  }, [showLoader]);

  const reloadStorefront = useCallback(async () => {
    const snap = await fetchStorefrontData();
    setProducts(snap.products);
    setCollections(snap.collections);
    setStyleInspo(snap.styleInspo);
    setSettings(snap.settings);
    setIsLiveDatabaseData(snap.isLiveDatabaseData);
  }, []);

  // Startup connection check & catalog load
  useEffect(() => {
    testConnection();
    reloadStorefront();
  }, [reloadStorefront]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminOk = await checkIsAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota failures
    }
  }, [cart]);

  // Hash routing listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Dynamic SEO document title per route
  useEffect(() => {
    const base = `${settings.brandName} — ${settings.slogan}`;
    if (route.page === 'shop') {
      document.title = `Shop All | ${settings.brandName}`;
    } else if (route.page === 'collections') {
      document.title = `Collections | ${settings.brandName}`;
    } else if (route.page === 'collection') {
      const col = collections.find((c) => c.slug === route.slug);
      document.title = col ? `${col.name} | ${settings.brandName}` : base;
    } else if (route.page === 'product') {
      const prod = products.find((p) => p.slug === route.slug);
      document.title = prod ? `${prod.name} | ${settings.brandName}` : base;
    } else if (route.page === 'inspo') {
      document.title = `Style Inspo | ${settings.brandName}`;
    } else if (route.page === 'about') {
      document.title = `About | ${settings.brandName}`;
    } else if (route.page === 'admin') {
      document.title = `Admin Dashboard | ${settings.brandName}`;
    } else {
      document.title = base;
    }
  }, [route, products, collections, settings.brandName, settings.slogan]);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const nextHash = toHashPath(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity: number) => {
      const key = makeCartKey(product.id, size, color);
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price: product.price,
            size,
            color,
            quantity: Math.max(1, quantity),
            image: product.images[0] || '',
            status: product.status,
          },
        ];
      });
      setCartOpen(true);
    },
    []
  );

  const quickAdd = useCallback(
    (product: Product) => {
      addToCart(
        product,
        product.sizes[0] || 'Standard',
        product.colors[0] || '',
        1
      );
    },
    [addToCart]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const cartCount = calculateCartCount(cart);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col text-[#0D0D0D]">
        {/* Creative loading transition curtain */}
        {showLoader && (
          <div
            className="loader-curtain fixed inset-0 z-[100] bg-[#0D0D0D] overflow-hidden flex flex-col items-center justify-center gap-4"
            aria-hidden="true"
          >
            <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-[#E83D1F]/25 blur-[90px]" />
            <div className="relative z-10 flex flex-col items-center gap-4">
              <BrandLogo variant="white" size="xl" />
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#E83D1F]">
                Wear Different. Stay Odd.
              </span>
            </div>
          </div>
        )}

        <Header
          route={route}
          onNavigate={navigate}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          announcementText={settings.announcementText}
          showAnnouncement={settings.announcementEnabled && !announcementDismissed}
          onDismissAnnouncement={() => setAnnouncementDismissed(true)}
        />

        <main className="flex-1">
          {route.page === 'home' && (
            <HomePage
              settings={settings}
              products={products}
              collections={collections}
              styleInspo={styleInspo}
              onNavigate={navigate}
              onQuickAdd={quickAdd}
            />
          )}

          {route.page === 'shop' && (
            <ShopPage
              products={products}
              collections={collections}
              settings={settings}
              initialCollectionSlug={route.collectionSlug}
              initialCategory={route.category}
              onNavigate={navigate}
              onQuickAdd={quickAdd}
            />
          )}

          {route.page === 'collections' && (
            <CollectionsDirectoryPage
              collections={collections}
              products={products}
              onNavigate={navigate}
            />
          )}

          {route.page === 'collection' && (
            <CollectionDetailPage
              collection={collections.find((c) => c.slug === route.slug)}
              products={products}
              settings={settings}
              onNavigate={navigate}
              onQuickAdd={quickAdd}
            />
          )}

          {route.page === 'product' && (
            <ProductDetailPage
              product={products.find((p) => p.slug === route.slug)}
              allProducts={products}
              collections={collections}
              settings={settings}
              onNavigate={navigate}
              onAddToCart={addToCart}
            />
          )}

          {route.page === 'inspo' && (
            <StyleInspoPage
              looks={styleInspo}
              products={products}
              onNavigate={navigate}
            />
          )}

          {route.page === 'about' && (
            <AboutPage settings={settings} onNavigate={navigate} />
          )}

          {route.page === 'admin' && (
            <AdminDashboardPage
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              isLiveDatabaseData={isLiveDatabaseData}
              products={products}
              collections={collections}
              styleInspo={styleInspo}
              settings={settings}
              onReloadStorefront={reloadStorefront}
            />
          )}
        </main>

        <Footer
          settings={settings}
          collections={collections}
          onNavigate={navigate}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cart}
          whatsappNumber={settings.whatsappNumber}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onClearCart={() => setCart([])}
        />

        <OfflineIndicator />
        <NotificationToast />
      </div>
    </ErrorBoundary>
  );
}
