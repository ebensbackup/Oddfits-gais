import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import type {
  Collection,
  PageRoute,
  Product,
  SiteSettings,
} from '../types/store';
import {
  buildProductOrderMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { isFlatlayAsset } from '../data/seedData';

interface ProductDetailPageProps {
  product: Product | undefined;
  allProducts: Product[];
  collections: Collection[];
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  allProducts,
  collections,
  settings,
  onNavigate,
  onAddToCart,
}: ProductDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[0] || 'Standard');
    setSelectedColor(product.colors[0] || '');
    setQuantity(1);
    setAddedFeedback(false);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase mb-3">
          Product not found
        </h1>
        <p className="text-sm text-[#0D0D0D]/65 mb-6">
          This piece may have been archived or moved to a new drop.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className="bg-[#0D0D0D] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F] transition-colors"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const isSoldOut = product.status === 'Sold Out';
  const activeImage = product.images[activeImageIdx] || product.images[0];
  const orderMessage = buildProductOrderMessage(
    product,
    selectedSize || product.sizes[0] || 'Standard',
    quantity,
    selectedColor
  );
  const whatsappOrderUrl = buildWhatsAppUrl(settings.whatsappNumber, orderMessage);

  const productCollections = collections.filter((c) =>
    product.collectionIds.includes(c.id)
  );
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.category === product.category || p.featured))
    .slice(0, 3);

  const handleAdd = () => {
    onAddToCart(
      product,
      selectedSize || product.sizes[0] || 'Standard',
      selectedColor,
      quantity
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="page-transition pb-24 lg:pb-16">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 pt-8 pb-16">
        {/* Back button */}
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D0D0D]/70 hover:text-[#E83D1F] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </button>

        {/* Contiguous two-column PDP layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery Left */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-light rounded-[28px] p-2.5">
              <div className="aspect-[3/4] max-h-[740px] w-full rounded-[19px] bg-[#EFECE2] overflow-hidden">
                <SafeImage
                  src={activeImage}
                  alt={`${product.name} view ${activeImageIdx + 1}`}
                  loading="eager"
                  objectPosition={isFlatlayAsset(activeImage) ? 'center' : 'center 18%'}
                  className={`w-full h-full ${
                    isFlatlayAsset(activeImage) ? 'object-contain p-4 sm:p-6' : 'object-cover'
                  }`}
                />
              </div>
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View photo ${idx + 1} of ${product.name}`}
                    className={`glass-btn-soft aspect-[3/4] rounded-[16px] overflow-hidden bg-[#EFECE2] border-2 p-1 transition-colors ${
                      activeImageIdx === idx
                        ? 'border-[#E83D1F] shadow-[0_8px_20px_-8px_rgba(232,61,31,0.45)]'
                        : 'border-white/70 hover:border-[#0D0D0D]/40'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      objectPosition={isFlatlayAsset(img) ? 'center' : 'center 18%'}
                      className={`w-full h-full rounded-[11px] ${
                        isFlatlayAsset(img) ? 'object-contain' : 'object-cover'
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Liquid Glass Purchase Module Right */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="glass-light rounded-[28px] p-5 sm:p-7">
              {/* Quiet metadata line */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/55 mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    isSoldOut
                      ? 'text-[#0D0D0D]/50'
                      : 'text-[#E83D1F] font-semibold'
                  }
                >
                  {product.status}
                </span>
              </div>

              <h1 className="font-display font-extrabold uppercase text-[clamp(2.1rem,3.6vw,3rem)] leading-[0.94] text-[#0D0D0D] mb-2.5">
                {product.name}
              </h1>

              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0D0D0D] pb-4 mb-4 border-b border-[#0D0D0D]/10">
                {formatNaira(product.price)}
              </p>

              <p className="text-sm text-[#0D0D0D]/75 leading-relaxed mb-5">
                {product.description}
              </p>

              {/* Colour selector */}
              {product.colors.length > 0 && (
                <div className="mb-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/60 mb-2">
                    Colour: <span className="text-[#0D0D0D] font-semibold">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => {
                      const active = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`glass-btn-soft rounded-[12px] px-3.5 py-1.5 text-xs font-medium border ${
                            active
                              ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                              : 'bg-white/65 text-[#0D0D0D] border-[#0D0D0D]/14 hover:bg-white'
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size selector */}
              <div className="mb-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/60 mb-2">
                  Select Size: <span className="text-[#0D0D0D] font-semibold">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`glass-btn-soft rounded-[12px] min-w-[48px] px-3 py-2 font-mono text-xs font-semibold border ${
                          active
                            ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                            : 'bg-white/75 text-[#0D0D0D] border-[#0D0D0D]/14 hover:border-[#E83D1F]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity stepper */}
              <div className="mb-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/60 mb-2">
                  Quantity
                </p>
                <div className="inline-flex items-center rounded-[12px] border border-[#0D0D0D]/14 bg-white/75 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-11 text-center font-mono text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {quantity > 1 && (
                  <span className="ml-4 font-mono text-xs text-[#0D0D0D]/60 tabular-nums">
                    Total: {formatNaira(product.price * quantity)}
                  </span>
                )}
              </div>

              {/* Actions */}
              {isSoldOut ? (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-[14px] py-3.5 bg-[#0D0D0D]/15 text-[#0D0D0D]/55 text-xs font-bold uppercase tracking-[0.16em] cursor-not-allowed"
                >
                  Currently Sold Out
                </button>
              ) : (
                <div className="space-y-2.5">
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-btn-soft glass-sheen glass-accent w-full rounded-[14px] inline-flex items-center justify-center gap-2.5 text-white py-3.5 px-6 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order Now on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="glass-btn-soft glass-sheen w-full rounded-[14px] inline-flex items-center justify-center gap-2.5 bg-[#0D0D0D] text-white py-3.5 px-6 text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#222222] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4 text-[#E83D1F]" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Bag</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Collections list & Ordering note */}
              <div className="mt-6 pt-5 border-t border-[#0D0D0D]/10 space-y-3 text-xs text-[#0D0D0D]/65">
                <p>
                  No upfront online payment required. Tapping Order Now opens WhatsApp with your exact product, size, and quantity pre-filled.
                </p>
                {productCollections.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
                    <span className="font-mono uppercase tracking-[0.1em] text-[#0D0D0D]/45">
                      In:
                    </span>
                    {productCollections.map((col, idx) => (
                      <React.Fragment key={col.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'collection', slug: col.slug })}
                          className="underline decoration-[#0D0D0D]/30 hover:text-[#E83D1F] hover:decoration-[#E83D1F]"
                        >
                          {col.name}
                        </button>
                        {idx < productCollections.length - 1 && (
                          <span aria-hidden="true">·</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#0D0D0D]/10">
            <ScrollReveal variant="up" className="mb-8">
              <h2 className="font-display font-bold uppercase text-3xl sm:text-4xl text-[#0D0D0D]">
                Complete The Fit
              </h2>
            </ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel, idx) => (
                <ScrollReveal key={rel.id} variant="tilt" delay={idx * 80}>
                  <ProductCard
                    product={rel}
                    whatsappNumber={settings.whatsappNumber}
                    onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                    onQuickAdd={(item) =>
                      onAddToCart(item, item.sizes[0] || 'Standard', item.colors[0] || '', 1)
                    }
                  />
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating mobile Liquid Glass quick order dock */}
      {!isSoldOut && (
        <div className="lg:hidden fixed bottom-3 inset-x-3 z-30 glass-dark rounded-[20px] text-white px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{product.name}</p>
            <p className="font-mono text-xs text-[#F5F2EB]/75 tabular-nums">
              {formatNaira(product.price)} · Size {selectedSize}
            </p>
          </div>
          <a
            href={whatsappOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-soft glass-accent inline-flex items-center gap-1.5 rounded-[12px] text-white px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Order</span>
          </a>
        </div>
      )}
    </div>
  );
}
