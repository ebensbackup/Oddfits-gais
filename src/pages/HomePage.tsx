import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import type {
  Collection,
  PageRoute,
  Product,
  SiteSettings,
  StyleInspoLook,
} from '../types/store';
import { buildWhatsAppUrl, getNonEmptyCollections } from '../utils/commerce';
import { BrandLogo } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Tilt3D } from '../components/Tilt3D';
import { isFlatlayAsset, STUDIO_ASSETS } from '../data/seedData';

interface HomePageProps {
  settings: SiteSettings;
  products: Product[];
  collections: Collection[];
  styleInspo: StyleInspoLook[];
  onNavigate: (route: PageRoute) => void;
  onQuickAdd: (product: Product) => void;
}

export function HomePage({
  settings,
  products,
  collections,
  styleInspo,
  onNavigate,
  onQuickAdd,
}: HomePageProps) {
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 900) {
          setParallaxY(Math.round(y * 0.16));
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const visibleCollections = getNonEmptyCollections(collections, products);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);
  const previewLooks = styleInspo.slice(0, 3);
  const waGeneral = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello ODD. FITS! I would like to place an order or ask about your latest collection.'
  );

  const isMascotHero = settings.heroImage === STUDIO_ASSETS.heroMascot;

  return (
    <div className="page-transition">
      {/* 1. Editorial Campaign Hero with floating Liquid Glass card */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-3">
        {isMascotHero ? (
          <section className="relative bg-[#F5F2EB] text-[#0D0D0D] overflow-hidden rounded-[28px] sm:rounded-[34px] min-h-[540px] lg:min-h-[76vh] flex flex-col lg:flex-row lg:items-center shadow-[0_28px_64px_-24px_rgba(13,13,13,0.16)] border border-white/85">
            {/* Soft ambient sky-blue & orange-red glow orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-12 w-72 h-72 rounded-full bg-[#3BA4EC]/16 blur-3xl animate-orb-drift"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-[#E83D1F]/10 blur-3xl animate-float-slow"
            />

            {/* Desktop background artwork anchored cleanly right so mascot + blue wordmark sit unobstructed */}
            <div
              className="hidden lg:block absolute inset-0 will-change-transform"
              style={{ transform: `translate3d(0, ${parallaxY * 0.55}px, 0)` }}
            >
              <SafeImage
                src={settings.heroImage}
                alt="ODD. FITS mascot wearing ODDLY trucker cap and REVOLUTION checkered shirt"
                loading="eager"
                className="w-full h-full object-contain object-right pr-2 py-2"
              />
            </div>

            {/* Mobile top showcase frame keeping full mascot & wordmark uncropped */}
            <div className="lg:hidden relative w-full aspect-[4/3] sm:aspect-[16/10] bg-[#F5F2EB] overflow-hidden">
              <SafeImage
                src={settings.heroImage}
                alt="ODD. FITS mascot wearing ODDLY trucker cap and REVOLUTION checkered shirt"
                loading="eager"
                className="w-full h-full object-contain object-center scale-[1.22] translate-x-[-16%]"
              />
            </div>

            {/* Floating Liquid Glass intro card */}
            <div className="relative z-10 w-full px-4 sm:px-7 lg:px-10 pb-5 sm:pb-8 lg:py-10">
              <div className="glass-light rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 lg:p-8 max-w-full lg:max-w-[500px] shadow-[0_24px_56px_-22px_rgba(13,13,13,0.18)]">
                <div className="animate-enter mb-3">
                  <BrandLogo variant="black" size="lg" />
                </div>
                <p className="animate-enter-delay-1 inline-flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D0D0D]/80 mb-2">
                  <span className="w-5 h-[2px] rounded-full bg-[#E83D1F] shrink-0" aria-hidden="true" />
                  <span>{settings.slogan}</span>
                </p>
                <h1 className="animate-enter-delay-1 font-display font-extrabold uppercase text-[#0D0D0D] text-[clamp(2.25rem,4.6vw,3.95rem)] leading-[0.9] tracking-tight text-balance mb-3">
                  {settings.heroHeadline}
                </h1>
                <p className="animate-enter-delay-2 text-xs sm:text-[14px] text-[#0D0D0D]/75 max-w-md leading-relaxed mb-5 sm:mb-6">
                  {settings.heroSubcopy}
                </p>
                <div className="animate-enter-delay-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'shop' })}
                    className="glass-btn-soft glass-sheen glass-accent inline-flex items-center gap-2 rounded-[14px] text-white px-5 sm:px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'inspo' })}
                    className="glass-btn-soft glass-sheen inline-flex items-center gap-2 rounded-[14px] bg-[#0D0D0D] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#222222]"
                  >
                    <span>Style Inspo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative bg-[#0D0D0D] text-[#F5F2EB] overflow-hidden rounded-[28px] sm:rounded-[34px] min-h-[76vh] lg:min-h-[80vh] flex items-end shadow-[0_32px_70px_-28px_rgba(13,13,13,0.45)] border border-white/25">
            <div
              className="absolute inset-0 will-change-transform"
              style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
            >
              <SafeImage
                src={settings.heroImage}
                alt="ODD. FITS streetwear campaign"
                loading="eager"
                className="w-full h-full object-cover object-[center_14%] lg:object-[center_22%] lg:translate-x-[12%] lg:scale-[1.12]"
              />
            </div>
            {/* Soft ambient glow orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -left-16 w-72 h-72 rounded-full bg-[#E83D1F]/22 blur-3xl animate-orb-drift"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 right-6 w-64 h-64 rounded-full bg-[#F5F2EB]/12 blur-3xl animate-float-slow"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/80 via-[#0D0D0D]/22 to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/65 via-[#0D0D0D]/15 to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 w-full px-4 sm:px-7 lg:px-9 pt-56 sm:pt-32 pb-4 sm:pb-7 lg:pb-9">
              <div className="glass-dark rounded-[24px] sm:rounded-[28px] p-5 sm:p-6 lg:p-7 max-w-full sm:max-w-[460px] lg:max-w-[500px]">
                <div className="animate-enter mb-2.5 sm:mb-3">
                  <BrandLogo variant="white" size="lg" />
                </div>
                <p className="animate-enter-delay-1 inline-flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#F5F2EB] mb-2">
                  <span className="w-5 h-[2px] rounded-full bg-[#E83D1F] shrink-0" aria-hidden="true" />
                  <span>{settings.slogan}</span>
                </p>
                <h1 className="animate-enter-delay-1 font-display font-extrabold uppercase text-[#FFFFFF] text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[0.9] tracking-tight text-balance mb-3">
                  {settings.heroHeadline}
                </h1>
                <p className="animate-enter-delay-2 text-xs sm:text-[14px] text-[#F5F2EB]/88 max-w-md leading-relaxed mb-5 sm:mb-6">
                  {settings.heroSubcopy}
                </p>
                <div className="animate-enter-delay-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'shop' })}
                    className="glass-btn-soft glass-sheen glass-accent inline-flex items-center gap-2 rounded-[14px] text-white px-5 sm:px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'inspo' })}
                    className="glass-btn-soft glass-sheen inline-flex items-center gap-2 rounded-[14px] bg-white/14 backdrop-blur-md border border-white/30 text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/24 hover:border-white/55"
                  >
                    <span>Style Inspo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* 2. Featured Collections (Only non-empty collections shown) */}
      {visibleCollections.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 sm:px-8 py-16 lg:py-24">
          <ScrollReveal variant="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#0D0D0D]/10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
                01. Curated Drops
              </p>
              <h2 className="font-display font-bold uppercase text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] text-[#0D0D0D]">
                Featured Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'collections' })}
              className="glass-btn-soft inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white self-start sm:self-auto"
            >
              <span>Explore All Collections</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {visibleCollections.slice(0, 4).map((col, idx) => {
              const isFlat = isFlatlayAsset(col.bannerImage);
              const spanClass =
                idx === 0 || idx === 3
                  ? 'md:col-span-7 h-[300px] sm:h-[360px] md:h-[400px]'
                  : 'md:col-span-5 h-[300px] sm:h-[360px] md:h-[400px]';
              return (
                <ScrollReveal
                  key={col.id}
                  variant="tilt"
                  delay={idx * 75}
                  className={spanClass}
                >
                  <Tilt3D
                    maxTilt={5}
                    scaleOnHover={1.014}
                    glareTone={isFlat ? 'light' : 'dark'}
                    className="w-full h-full rounded-[24px]"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'collection', slug: col.slug })}
                      className={`group relative w-full h-full rounded-[24px] overflow-hidden text-left block border border-white/40 shadow-[0_20px_48px_-22px_rgba(13,13,13,0.28)] ${
                        isFlat ? 'bg-[#EFECE2]' : 'bg-[#171717]'
                      }`}
                    >
                      <SafeImage
                        src={col.bannerImage}
                        alt={col.name}
                        objectPosition={isFlat ? 'center' : 'center 18%'}
                        className={`w-full h-full transition-transform duration-700 ease-out ${
                          isFlat
                            ? 'object-contain p-5 pb-20 sm:p-7 sm:pb-24 group-hover:scale-[1.04]'
                            : 'object-cover group-hover:scale-105'
                        }`}
                      />
                      {!isFlat && (
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/80 via-[#0D0D0D]/15 to-transparent"
                          aria-hidden="true"
                        />
                      )}
                      <div className="absolute inset-x-3 bottom-3 p-4 rounded-[18px] glass-dark flex items-end justify-between gap-4">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5F2EB]/75 mb-1 tabular-nums">
                            {col.productCount} {col.productCount === 1 ? 'Piece' : 'Pieces'}
                          </p>
                          <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl text-white leading-none group-hover:text-[#E83D1F] transition-colors">
                            {col.name}
                          </h3>
                        </div>
                        <span className="w-10 h-10 rounded-[12px] bg-[#F5F2EB] text-[#0D0D0D] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-[#E83D1F] group-hover:text-white group-hover:rotate-12">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  </Tilt3D>
                </ScrollReveal>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Featured Products Grid */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 pb-16 lg:pb-24">
        <ScrollReveal variant="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#0D0D0D]/10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
              02. Direct WhatsApp Release
            </p>
            <h2 className="font-display font-bold uppercase text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] text-[#0D0D0D]">
              Featured Pieces
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="glass-btn-soft inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white self-start sm:self-auto"
          >
            <span>View Full Catalog ({products.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {displayFeatured.map((product, idx) => (
            <ScrollReveal key={product.id} variant="tilt" delay={(idx % 3) * 85}>
              <ProductCard
                product={product}
                whatsappNumber={settings.whatsappNumber}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onQuickAdd={onQuickAdd}
              />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 4. Brand Philosophy / Manifesto Block with Ambient Orbs & Floating 3D Glass Card */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6">
        <section className="relative bg-[#0D0D0D] text-[#F5F2EB] overflow-hidden rounded-[32px] shadow-[0_32px_70px_-28px_rgba(13,13,13,0.5)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#E83D1F]/22 blur-[100px] animate-orb-drift"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-8 w-80 h-80 rounded-full bg-[#F5F2EB]/10 blur-[90px] animate-float-slow"
          />

          <div className="relative px-6 sm:px-10 lg:px-14 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <ScrollReveal variant="left" className="lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E83D1F] mb-4">
                03. Brand Philosophy
              </p>
              <h2 className="font-display font-extrabold uppercase text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.92] text-white text-balance mb-6">
                {settings.aboutHeading}
              </h2>
              <p className="text-base text-[#F5F2EB]/78 leading-relaxed max-w-2xl mb-8">
                {settings.aboutBody}
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="glass-btn-soft glass-sheen inline-flex items-center gap-2 rounded-[14px] bg-white/12 backdrop-blur-md border border-white/28 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white hover:text-[#0D0D0D]"
                >
                  <span>Read Our Story</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={waGeneral}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-btn-soft inline-flex items-center gap-2 rounded-[14px] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#E83D1F] hover:text-white hover:bg-white/10"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="scale" delay={140} className="lg:col-span-5">
              <Tilt3D maxTilt={6} scaleOnHover={1.02} glareTone="dark" className="rounded-[28px]">
                <div className="animate-float-slow glass-dark-solid rounded-[28px] p-7 sm:p-9">
                  <div className="mb-7">
                    <BrandLogo variant="white" size="lg" />
                  </div>
                  <dl className="divide-y divide-white/10 text-sm">
                    <div className="py-4 flex items-center justify-between gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
                        Ordering Channel
                      </dt>
                      <dd className="font-semibold text-white">Direct WhatsApp</dd>
                    </div>
                    <div className="py-4 flex items-center justify-between gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
                        Jersey Weight
                      </dt>
                      <dd className="font-mono tabular-nums text-white">280gsm – 460gsm</dd>
                    </div>
                    <div className="py-4 flex items-center justify-between gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
                        Silhouette
                      </dt>
                      <dd className="font-semibold text-white">Boxy / Oversized</dd>
                    </div>
                    <div className="py-4 flex items-center justify-between gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
                        Dispatch
                      </dt>
                      <dd className="font-semibold text-white">Nationwide & Global</dd>
                    </div>
                  </dl>
                </div>
              </Tilt3D>
            </ScrollReveal>
          </div>
        </section>
      </div>

      {/* 5. Style Inspo Preview */}
      {previewLooks.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 sm:px-8 py-16 lg:py-24">
          <ScrollReveal variant="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#0D0D0D]/10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
                04. Editorial Archive
              </p>
              <h2 className="font-display font-bold uppercase text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] text-[#0D0D0D]">
                Style Inspo
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'inspo' })}
              className="glass-btn-soft inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white self-start sm:self-auto"
            >
              <span>Explore All Looks</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {previewLooks.map((look, idx) => (
              <ScrollReveal key={look.id} variant="tilt" delay={idx * 95}>
                <Tilt3D maxTilt={6} scaleOnHover={1.018} glareTone="light" className="rounded-[24px] h-full">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'inspo' })}
                    className="group glass-light rounded-[24px] p-2.5 block w-full text-left h-full"
                  >
                    <div className="aspect-[3/4] rounded-[15px] overflow-hidden bg-[#EFECE2] mb-3.5">
                      <SafeImage
                        src={look.image}
                        alt={look.title}
                        objectPosition={isFlatlayAsset(look.image) ? 'center' : 'center 18%'}
                        className={`w-full h-full transition-transform duration-700 ease-out ${
                          isFlatlayAsset(look.image)
                            ? 'object-contain p-3 group-hover:scale-[1.04]'
                            : 'object-cover group-hover:scale-105'
                        }`}
                      />
                    </div>
                    <div className="px-2 pb-1.5">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/55 mb-1">
                        {look.location || 'ODD. FITS Lookbook'}
                      </p>
                      <h3 className="text-base font-semibold text-[#0D0D0D] group-hover:text-[#E83D1F] transition-colors">
                        {look.title}
                      </h3>
                    </div>
                  </button>
                </Tilt3D>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
