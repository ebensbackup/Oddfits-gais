import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type Collection,
  type PageRoute,
  type Product,
  type ProductCategory,
  type ProductStatus,
  type SiteSettings,
} from '../types/store';
import {
  filterAndSortProducts,
  getNonEmptyCollections,
  type SortOption,
} from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';

interface ShopPageProps {
  products: Product[];
  collections: Collection[];
  settings: SiteSettings;
  initialCollectionSlug?: string;
  initialCategory?: ProductCategory | 'All';
  onNavigate: (route: PageRoute) => void;
  onQuickAdd: (product: Product) => void;
}

export function ShopPage({
  products,
  collections,
  settings,
  initialCollectionSlug,
  initialCategory = 'All',
  onNavigate,
  onQuickAdd,
}: ShopPageProps) {
  const activeCollections = useMemo(
    () => getNonEmptyCollections(collections, products),
    [collections, products]
  );

  const initialColId = initialCollectionSlug
    ? collections.find((c) => c.slug === initialCollectionSlug)?.id || 'All'
    : 'All';

  const [search, setSearch] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<string>(initialColId);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState<ProductStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        collectionId: selectedCollection,
        category: selectedCategory,
        status: selectedStatus,
        sort: sortBy,
      }),
    [products, search, selectedCollection, selectedCategory, selectedStatus, sortBy]
  );

  const hasFilters =
    search.trim().length > 0 ||
    selectedCollection !== 'All' ||
    selectedCategory !== 'All' ||
    selectedStatus !== 'All';

  const resetFilters = () => {
    setSearch('');
    setSelectedCollection('All');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSortBy('featured');
  };

  return (
    <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-12 lg:py-16">
      {/* Page Heading */}
      <ScrollReveal variant="up" className="pb-8 border-b border-[#0D0D0D]/12 mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
          Catalog · {products.length} Total Pieces
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display font-extrabold uppercase text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.9] text-[#0D0D0D]">
            Shop All Fits
          </h1>
          <p className="text-sm text-[#0D0D0D]/65 max-w-md">
            Select your size, inspect product photography, and order directly on WhatsApp or bundle multiple pieces in your bag.
          </p>
        </div>
      </ScrollReveal>

      {/* Filter & Search Toolbar */}
      <div className="space-y-4 mb-10 glass-light rounded-[24px] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#0D0D0D]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tees, hoodies, cargo, colours..."
              aria-label="Search products"
              className="w-full rounded-[14px] bg-white/80 border border-[#0D0D0D]/12 pl-10 pr-9 py-2.5 text-sm placeholder:text-[#0D0D0D]/40 focus:outline-none focus:border-[#E83D1F] focus:bg-white transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0D0D0D]/50 hover:text-[#0D0D0D]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.1em] text-[#0D0D0D]/60">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="sr-only">Filter by collection</span>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                aria-label="Filter by collection"
                className="rounded-[12px] bg-white/80 border border-[#0D0D0D]/12 px-3 py-2.5 text-xs font-sans font-medium text-[#0D0D0D] focus:outline-none focus:border-[#E83D1F]"
              >
                <option value="All">All Collections</option>
                {activeCollections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name} ({col.productCount})
                  </option>
                ))}
              </select>
            </label>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as ProductStatus | 'All')}
              aria-label="Filter by availability"
              className="rounded-[12px] bg-white/80 border border-[#0D0D0D]/12 px-3 py-2.5 text-xs font-medium text-[#0D0D0D] focus:outline-none focus:border-[#E83D1F]"
            >
              <option value="All">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Preorder">Preorder</option>
              <option value="Limited Run">Limited Run</option>
              <option value="Sold Out">Sold Out</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-[12px] bg-white/80 border border-[#0D0D0D]/12 px-3 py-2.5 text-xs font-medium text-[#0D0D0D] focus:outline-none focus:border-[#E83D1F]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Category filter bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['All', ...PRODUCT_CATEGORIES] as Array<ProductCategory | 'All'>).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`glass-btn-soft rounded-[12px] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#0D0D0D] text-white border-[#0D0D0D] shadow-[0_8px_18px_-8px_rgba(13,13,13,0.45)]'
                    : 'bg-white/60 text-[#0D0D0D]/75 border-[#0D0D0D]/12 hover:bg-white hover:border-[#0D0D0D]/30 hover:text-[#0D0D0D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2 text-xs font-mono uppercase tracking-[0.1em] text-[#E83D1F] hover:underline whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/55 mb-6 tabular-nums">
        Showing {filteredProducts.length} of {products.length} pieces
      </p>

      {/* Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="glass-light rounded-[28px] px-6 py-16 text-center">
          <h2 className="font-display text-3xl font-bold uppercase mb-2">
            No matching pieces found
          </h2>
          <p className="text-sm text-[#0D0D0D]/65 mb-6">
            Try clearing your search or switching category and collection filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="glass-btn-soft glass-sheen rounded-[14px] bg-[#0D0D0D] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F]"
          >
            Show All Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, idx) => (
            <ScrollReveal key={product.id} variant="tilt" delay={(idx % 4) * 60}>
              <ProductCard
                product={product}
                whatsappNumber={settings.whatsappNumber}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onQuickAdd={onQuickAdd}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
