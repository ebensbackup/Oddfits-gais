import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PageRoute } from '../types/store';
import { BrandLogo } from './BrandLogo';
import { NotificationToggle } from './NotificationToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  announcementText: string;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
}

const NAV_ITEMS: Array<{ label: string; target: PageRoute; matchPages: PageRoute['page'][] }> = [
  { label: 'Shop', target: { page: 'shop' }, matchPages: ['shop', 'product'] },
  { label: 'Collections', target: { page: 'collections' }, matchPages: ['collections', 'collection'] },
  { label: 'Style Inspo', target: { page: 'inspo' }, matchPages: ['inspo'] },
  { label: 'About', target: { page: 'about' }, matchPages: ['about'] },
  { label: 'Admin', target: { page: 'admin' }, matchPages: ['admin'] },
];

export function Header({
  route,
  onNavigate,
  cartCount,
  onOpenCart,
  announcementText,
  showAnnouncement,
  onDismissAnnouncement,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) {
          setScrollProgress(0);
          return;
        }
        const pct = Math.min(1, Math.max(0, window.scrollY / docHeight));
        setScrollProgress(pct);
      });
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      cancelAnimationFrame(rafId);
    };
  }, [route.page]);

  const handleNav = (target: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Single slim dismissible announcement marquee (<= 32px) */}
      {showAnnouncement && announcementText.trim().length > 0 && (
        <div className="relative bg-[#0D0D0D]/92 backdrop-blur-md text-[#F5F2EB] h-7 sm:h-8 flex items-center overflow-hidden border-b border-white/10">
          <div className="flex-1 overflow-hidden pr-9">
            <div className="animate-marquee items-center whitespace-nowrap">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] px-8 inline-flex items-center gap-4"
                >
                  <span>{announcementText}</span>
                  <span className="text-[#E83D1F]" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissAnnouncement}
            aria-label="Dismiss announcement"
            className="absolute right-0 top-0 h-7 sm:h-8 w-8 flex items-center justify-center bg-[#0D0D0D]/90 text-[#F5F2EB]/70 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating soft-edge Liquid Glass 3-zone top bar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-2">
        <header className="glass-nav rounded-[20px] overflow-hidden">
          <div className="px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-6">
            {/* Zone 1: Brand logo badge */}
            <button
              type="button"
              onClick={() => handleNav({ page: 'home' })}
              aria-label="ODD. FITS Home"
              className="shrink-0 rounded-[12px] glass-btn-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E83D1F]"
            >
              <BrandLogo variant="white-on-black" size="sm" />
            </button>

            {/* Zone 2: 5 concise single-line text nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-[13px] font-semibold tracking-[0.06em] uppercase"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = item.matchPages.includes(route.page);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNav(item.target)}
                    className={`relative whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E83D1F] ${
                      isActive
                        ? 'text-[#E83D1F]'
                        : 'text-[#0D0D0D]/80 hover:text-[#0D0D0D]'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#E83D1F] transition-transform origin-left duration-300 ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Primary actions (optional Install + Bag drawer trigger) + mobile menu toggle */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:flex">
                <PWAInstallButton variant="header" />
              </div>
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Open shopping bag with ${cartCount} items`}
                className="glass-btn-soft glass-sheen inline-flex items-center gap-2 rounded-[12px] bg-[#0D0D0D] text-[#F5F2EB] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_-8px_rgba(13,13,13,0.45)] px-3.5 sm:px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 hover:bg-[#E83D1F] hover:border-white/30 min-h-[40px]"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                <span>Bag</span>
                <span className="font-mono tabular-nums">({cartCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                className="md:hidden glass-btn-soft inline-flex items-center justify-center w-10 h-10 rounded-[12px] bg-white/60 border border-[#0D0D0D]/12 text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#F5F2EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile slide-down glass menu */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile navigation"
              className="md:hidden bg-[#0D0D0D]/90 backdrop-blur-2xl text-[#F5F2EB] border-t border-white/12 px-5 py-4 flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = item.matchPages.includes(route.page);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNav(item.target)}
                    className={`text-left py-2.5 px-3 rounded-[12px] font-display text-3xl font-bold uppercase tracking-wide transition-colors ${
                      isActive
                        ? 'text-[#E83D1F] bg-white/8'
                        : 'text-[#F5F2EB] hover:text-[#E83D1F] hover:bg-white/6'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <PWAInstallButton
                variant="menu"
                onAction={() => setMobileMenuOpen(false)}
              />
              <NotificationToggle variant="menu" />
            </nav>
          )}

          {/* Thin GPU-composited scroll progress rail nestled along bottom edge */}
          <div
            className="h-[2px] w-full bg-[#0D0D0D]/5 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#E83D1F] origin-left will-change-transform rounded-r-full"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        </header>
      </div>
    </div>
  );
}
