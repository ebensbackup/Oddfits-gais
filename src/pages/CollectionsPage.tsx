import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type Collection,
  type PageRoute,
  type Product,
  type ProductCategory,
  type SiteSettings,
} from '../types/store';
import {
  filterAndSortProducts,
  getNonEmptyCollections,
  type SortOption,
} from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Tilt3D } from '../components/Tilt3D';
import { isFlatlayAsset } from '../data/seedData';

interface CollectionsDirectoryProps {
  collections: Collection[];
  products: Product[];
  onNavigate: (route: PageRoute) => void;
}

export function CollectionsDirectoryPage({
  collections,
  products,
  onNavigate,
}: CollectionsDirectoryProps) {
  const nonEmpty = useMemo(
    () => getNonEmptyCollections(collections, products),
    [collections, products]
  );

  return (
    <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-12 lg:py-16">
      <ScrollReveal variant="up" className="pb-8 border-b border-[#0D0D0D]/10 mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
          Drops & Categories
        </p>
        <h1 className="font-display font-extrabold uppercase text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.9] text-[#0D0D0D]">
          Collections
        </h1>
      </ScrollReveal>

      {nonEmpty.length === 0 ? (
        <div className="glass-light rounded-[28px] p-14 text-center">
          <p className="font-display text-3xl font-bold uppercase mb-2">
            No active collections yet
          </p>
          <p className="text-sm text-[#0D0D0D]/65">
            Collections appear here automatically once products are assigned to them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {nonEmpty.map((col, idx) => (
            <ScrollReveal key={col.id} variant="tilt" delay={(idx % 2) * 100}>
              <Tilt3D maxTilt={5} scaleOnHover={1.015} glareTone="light" className="rounded-[26px] h-full">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'collection', slug: col.slug })}
                  className="group glass-light rounded-[26px] p-2.5 block w-full text-left h-full"
                >
                  <div className={`aspect-[16/10] rounded-[18px] overflow-hidden relative ${isFlatlayAsset(col.bannerImage) ? 'bg-[#EFECE2]' : 'bg-[#171717]'}`}>
                    <SafeImage
                      src={col.bannerImage}
                      alt={col.name}
                      objectPosition={isFlatlayAsset(col.bannerImage) ? 'center' : 'center 18%'}
                      className={`w-full h-full transition-transform duration-700 ease-out ${
                        isFlatlayAsset(col.bannerImage)
                          ? 'object-contain p-4 group-hover:scale-[1.04]'
                          : 'object-cover group-hover:scale-105'
                      }`}
                    />
                    {!isFlatlayAsset(col.bannerImage) && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/70 via-transparent to-transparent" />
                    )}
                    <span className="absolute bottom-3.5 left-4 px-3 py-1 rounded-[10px] glass-dark font-mono text-[11px] uppercase tracking-[0.14em] text-white/95 tabular-nums">
                      {col.productCount} {col.productCount === 1 ? 'Piece' : 'Pieces'}
                    </span>
                  </div>
                  <div className="p-4 pt-5 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display font-bold uppercase text-3xl text-[#0D0D0D] group-hover:text-[#E83D1F] transition-colors mb-1.5">
                        {col.name}
                      </h2>
                      <p className="text-sm text-[#0D0D0D]/65 leading-relaxed max-w-md">
                        {col.description}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-[12px] bg-[#0D0D0D] text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-[#E83D1F] group-hover:rotate-12">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </Tilt3D>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

interface CollectionDetailProps {
  collection: Collection | undefined;
  products: Product[];
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
  onQuickAdd: (product: Product) => void;
}

export function CollectionDetailPage({
  collection,
  products,
  settings,
  onNavigate,
  onQuickAdd,
}: CollectionDetailProps) {
  const [category, setCategory] = useState<ProductCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  if (!collection) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase mb-3">
          Collection not found
        </h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'collections' })}
          className="glass-btn-soft rounded-[14px] bg-[#0D0D0D] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F]"
        >
          View Collections
        </button>
      </div>
    );
  }

  const items = useMemo(
    () =>
      filterAndSortProducts(products, {
        collectionId: collection.id,
        category,
        sort: sortBy,
      }),
    [products, collection.id, category, sortBy]
  );

  return (
    <div className="page-transition">
      {/* Collection Banner */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-3">
        <section className={`relative min-h-[340px] sm:min-h-[400px] flex items-end overflow-hidden rounded-[32px] shadow-[0_28px_60px_-28px_rgba(13,13,13,0.35)] ${isFlatlayAsset(collection.bannerImage) ? 'bg-[#EFECE2]' : 'bg-[#0D0D0D]'} text-white`}>
          <SafeImage
            src={collection.bannerImage}
            alt={collection.name}
            loading="eager"
            objectPosition={isFlatlayAsset(collection.bannerImage) ? '78% center' : 'center 18%'}
            className={`absolute inset-0 w-full h-full ${
              isFlatlayAsset(collection.bannerImage)
                ? 'object-contain object-right p-4 sm:p-8'
                : 'object-cover'
            }`}
          />
          {!isFlatlayAsset(collection.bannerImage) && (
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/85 via-[#0D0D0D]/40 to-[#0D0D0D]/15"
              aria-hidden="true"
            />
          )}
          <div className="relative z-10 w-full p-5 sm:p-10">
            <div className="glass-dark rounded-[24px] p-6 sm:p-8 max-w-2xl">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'collections' })}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-[#E83D1F] transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Collections</span>
              </button>
              <h1 className="font-display font-extrabold uppercase text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.9] mb-2.5">
                {collection.name}
              </h1>
              <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                {collection.description}
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 py-12 lg:py-16">
        <div className="glass-light rounded-[20px] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto">
            {(['All', ...PRODUCT_CATEGORIES] as Array<ProductCategory | 'All'>).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`glass-btn-soft rounded-[12px] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap border ${
                  category === cat
                    ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                    : 'bg-white/65 text-[#0D0D0D]/75 border-[#0D0D0D]/12 hover:bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort collection products"
            className="rounded-[12px] bg-white/80 border border-[#0D0D0D]/12 px-3 py-2 text-xs font-medium text-[#0D0D0D]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>

        {items.length === 0 ? (
          <div className="glass-light rounded-[26px] p-12 text-center">
            <p className="text-sm text-[#0D0D0D]/65 mb-4">
              No pieces match this category inside {collection.name}.
            </p>
            <button
              type="button"
              onClick={() => setCategory('All')}
              className="glass-btn-soft rounded-[14px] bg-[#0D0D0D] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {items.map((product, idx) => (
              <ScrollReveal key={product.id} variant="tilt" delay={(idx % 3) * 80}>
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
    </div>
  );
}
