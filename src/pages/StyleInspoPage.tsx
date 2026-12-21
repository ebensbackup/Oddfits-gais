import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import type { PageRoute, Product, StyleInspoLook } from '../types/store';
import { formatNaira } from '../utils/commerce';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Tilt3D } from '../components/Tilt3D';
import { isFlatlayAsset } from '../data/seedData';

interface StyleInspoPageProps {
  looks: StyleInspoLook[];
  products: Product[];
  onNavigate: (route: PageRoute) => void;
}

export function StyleInspoPage({
  looks,
  products,
  onNavigate,
}: StyleInspoPageProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % looks.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + looks.length) % looks.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, looks.length]);

  const activeLook = lightboxIndex !== null ? looks[lightboxIndex] : null;
  const activeLinkedProducts = activeLook
    ? products.filter((p) => activeLook.linkedProductIds.includes(p.id))
    : [];

  return (
    <div className="page-transition max-w-[1440px] mx-auto px-6 sm:px-8 py-12 lg:py-16">
      <ScrollReveal variant="up" className="pb-8 border-b border-[#0D0D0D]/10 mb-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E83D1F] mb-2">
          Editorial Lookbook · {looks.length} Streetwear Studies
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display font-extrabold uppercase text-[clamp(2.75rem,5.5vw,5rem)] leading-[0.88] text-[#0D0D0D]">
            Style Inspo
          </h1>
          <p className="text-sm text-[#0D0D0D]/65 max-w-md leading-relaxed">
            Proportions, concrete backdrops, and daily combinations worn by the ODD. FITS community. Tap any frame for full-screen view and direct piece links.
          </p>
        </div>
      </ScrollReveal>

      {/* Editorial balanced magazine grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-7">
        {looks.map((look, idx) => {
          const layoutClass =
            idx < 4
              ? 'md:col-span-6'
              : 'md:col-span-6 lg:col-span-3';
          const aspectClass =
            idx < 4
              ? 'aspect-[3/4]'
              : 'aspect-[4/3] lg:aspect-[3/4]';

          const linked = products.filter((p) => look.linkedProductIds.includes(p.id));
          const isFlat = isFlatlayAsset(look.image);

          return (
            <ScrollReveal
              key={look.id}
              variant={idx % 2 === 0 ? 'wipe' : 'tilt'}
              delay={(idx % 4) * 70}
              className={layoutClass}
            >
              <Tilt3D maxTilt={4.5} scaleOnHover={1.012} glareTone="light" className="rounded-[26px] h-full">
                <article className="glass-light rounded-[26px] p-2.5 h-full flex flex-col">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Open full-screen view for ${look.title}`}
                    className={`group relative w-full ${aspectClass} rounded-[18px] overflow-hidden block text-left ${
                      isFlat ? 'bg-[#EFECE2]' : 'bg-[#171717]'
                    }`}
                  >
                    <SafeImage
                      src={look.image}
                      alt={look.title}
                      objectPosition={isFlat ? 'center' : 'center 18%'}
                      className={`w-full h-full transition-transform duration-700 ease-out ${
                        isFlat
                          ? 'object-contain p-3 group-hover:scale-[1.04]'
                          : 'object-cover group-hover:scale-105'
                      }`}
                    />
                    <span className="absolute top-3.5 right-3.5 w-9 h-9 rounded-[12px] glass-dark text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="p-4 pt-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/55 mb-2">
                      <span>{look.location || 'Jos Editorial'}</span>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="hover:text-[#E83D1F] transition-colors"
                      >
                        Fullscreen
                      </button>
                    </div>
                    <h2 className="font-display font-bold uppercase text-2xl sm:text-3xl text-[#0D0D0D] leading-tight mb-2">
                      {look.title}
                    </h2>
                    <p className="text-sm text-[#0D0D0D]/70 leading-relaxed mb-4">
                      {look.caption}
                    </p>

                    {linked.length > 0 && (
                      <div className="mt-auto pt-4 border-t border-[#0D0D0D]/10 flex flex-wrap gap-x-4 gap-y-2">
                        {linked.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => onNavigate({ page: 'product', slug: prod.slug })}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D0D0D] hover:text-[#E83D1F] transition-colors"
                          >
                            <span>{prod.name}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </Tilt3D>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Full-Screen Liquid Glass Lightbox Viewer */}
      {activeLook && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0D0D]/88 backdrop-blur-2xl text-[#F5F2EB] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen look: ${activeLook.title}`}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close full-screen viewer"
            className="glass-btn-soft absolute top-5 right-5 z-20 w-11 h-11 rounded-[14px] glass-dark flex items-center justify-center hover:bg-[#E83D1F] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {looks.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + looks.length) % looks.length);
                }}
                aria-label="Previous look"
                className="glass-btn-soft absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-[14px] glass-dark flex items-center justify-center hover:bg-[#E83D1F] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % looks.length);
                }}
                aria-label="Next look"
                className="glass-btn-soft absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-[14px] glass-dark flex items-center justify-center hover:bg-[#E83D1F] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full glass-dark rounded-[28px] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-7 flex items-center justify-center rounded-[18px] bg-black/40 max-h-[72vh] overflow-hidden">
              <SafeImage
                src={activeLook.image}
                alt={activeLook.title}
                loading="eager"
                className="w-full h-full max-h-[72vh] object-contain"
              />
            </div>

            <div className="lg:col-span-5 space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] tabular-nums">
                Look {lightboxIndex + 1} of {looks.length}
                {activeLook.location ? ` · ${activeLook.location}` : ''}
              </p>
              <h2 className="font-display font-extrabold uppercase text-4xl sm:text-5xl leading-[0.92] text-white">
                {activeLook.title}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {activeLook.caption}
              </p>
              {activeLook.stylingNotes && (
                <div className="pt-4 border-t border-white/15">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50 mb-1.5">
                    Styling Note
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    {activeLook.stylingNotes}
                  </p>
                </div>
              )}

              {activeLinkedProducts.length > 0 && (
                <div className="pt-4 border-t border-white/15">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50 mb-3">
                    Shop This Look
                  </h3>
                  <div className="space-y-2.5">
                    {activeLinkedProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setLightboxIndex(null);
                          onNavigate({ page: 'product', slug: prod.slug });
                        }}
                        className="glass-btn-soft w-full rounded-[14px] flex items-center justify-between gap-3 p-3.5 bg-white/8 border border-white/15 hover:border-[#E83D1F] hover:bg-white/14 text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {prod.name}
                          </p>
                          <p className="font-mono text-xs text-white/60 tabular-nums">
                            {formatNaira(prod.price)}
                          </p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#E83D1F] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
