import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import type { Product } from '../types/store';
import {
  buildProductOrderMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../utils/commerce';
import { isFlatlayAsset } from '../data/seedData';
import { SafeImage } from './SafeImage';
import { Tilt3D } from './Tilt3D';

interface ProductCardProps {
  product: Product;
  whatsappNumber: string;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  whatsappNumber,
  onOpenProduct,
  onQuickAdd,
}: ProductCardProps) {
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const primaryIsFlatlay = isFlatlayAsset(primaryImage);
  const secondaryIsFlatlay = isFlatlayAsset(secondaryImage);
  const isSoldOut = product.status === 'Sold Out';
  const defaultSize = product.sizes[0] || 'Standard';
  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildProductOrderMessage(product, defaultSize, 1, product.colors[0])
  );

  return (
    <Tilt3D
      maxTilt={6}
      scaleOnHover={1.018}
      glareTone="light"
      className="h-full rounded-[24px]"
    >
      <article className="group flex flex-col h-full glass-light rounded-[24px] p-2.5 transition-shadow duration-300 hover:shadow-[0_28px_56px_-22px_rgba(13,13,13,0.28)]">
        {/* Nested uniform 3:4 studio image well (r_inner = 24 - 10 = 14px -> rounded-[15px]) */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-[15px] bg-[#EFECE2]">
          <button
            type="button"
            onClick={() => onOpenProduct(product.slug)}
            aria-label={`View ${product.name}`}
            className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#E83D1F]"
          >
            <SafeImage
              src={primaryImage}
              alt={product.name}
              objectPosition={primaryIsFlatlay ? 'center' : 'center 20%'}
              className={`w-full h-full transition-transform duration-700 ease-out ${
                primaryIsFlatlay
                  ? 'object-contain p-3 group-hover:scale-[1.04]'
                  : 'object-cover group-hover:scale-105'
              }`}
            />
            {secondaryImage && (
              <SafeImage
                src={secondaryImage}
                alt={`${product.name} alternate angle`}
                objectPosition={secondaryIsFlatlay ? 'center' : 'center 20%'}
                className={`absolute inset-0 w-full h-full bg-[#EFECE2] opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${
                  secondaryIsFlatlay ? 'object-contain p-3' : 'object-cover'
                }`}
              />
            )}
          </button>

          {/* Subtle frosted status label */}
          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[10px] backdrop-blur-md border font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${
              isSoldOut
                ? 'bg-[#0D0D0D]/80 text-white/80 border-white/15'
                : product.status === 'Preorder' || product.status === 'Limited Run'
                ? 'bg-[#E83D1F]/90 text-white border-white/25'
                : 'bg-[#F5F2EB]/90 text-[#0D0D0D] border-[#0D0D0D]/10'
            }`}
          >
            {product.status}
          </span>

          {/* Floating Liquid Glass quick-action dock on hover */}
          {!isSoldOut && (
            <div className="absolute inset-x-2.5 bottom-2.5 p-1.5 rounded-[14px] glass-dark translate-y-[125%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out flex gap-1.5 z-10">
              <button
                type="button"
                onClick={() => onQuickAdd(product)}
                className="glass-btn-soft glass-sheen flex-1 rounded-[10px] bg-[#F5F2EB] text-[#0D0D0D] py-2 text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-[#E83D1F] hover:text-white"
              >
                Add to Bag
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Order ${product.name} on WhatsApp`}
                className="glass-btn-soft glass-accent text-white px-3 py-2 rounded-[10px] inline-flex items-center justify-center hover:brightness-110"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>

        {/* Clean editorial metadata */}
        <div className="px-2.5 pt-3.5 pb-2 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.1em] text-[#0D0D0D]/55 mb-1.5">
            <span>{product.category}</span>
            <span>{product.sizes.slice(0, 4).join(' / ')}{product.sizes.length > 4 ? '+' : ''}</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenProduct(product.slug)}
            className="text-left group/title mb-2"
          >
            <h3 className="text-[15px] font-semibold leading-snug text-[#0D0D0D] group-hover/title:text-[#E83D1F] transition-colors">
              {product.name}
            </h3>
          </button>

          <div className="mt-auto pt-3 border-t border-[#0D0D0D]/8 flex items-center justify-between gap-3">
            <span className="font-mono text-[15px] font-semibold tabular-nums text-[#0D0D0D]">
              {formatNaira(product.price)}
            </span>
            <button
              type="button"
              onClick={() => onOpenProduct(product.slug)}
              className="glass-btn-soft inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white whitespace-nowrap"
            >
              <span>{isSoldOut ? 'Details' : 'Order'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </article>
    </Tilt3D>
  );
}
