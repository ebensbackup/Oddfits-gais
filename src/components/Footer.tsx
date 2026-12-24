import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import type { Collection, PageRoute, SiteSettings } from '../types/store';
import { buildWhatsAppUrl } from '../utils/commerce';
import { BrandLogo } from './BrandLogo';
import { NotificationToggle } from './NotificationToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  settings: SiteSettings;
  collections: Collection[];
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ settings, collections, onNavigate }: FooterProps) {
  const whatsappLink = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello ODD. FITS! I would like to inquire about your latest drops and delivery options.'
  );
  const instagramUrl = `https://instagram.com/${settings.instagramHandle.replace(/^@/, '')}`;

  return (
    <footer className="relative overflow-hidden bg-[#0D0D0D] text-[#F5F2EB] rounded-t-[32px] border-t border-white/10 mt-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E83D1F]/16 blur-3xl animate-orb-drift"
      />
      <div className="relative max-w-[1440px] mx-auto px-6 sm:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              aria-label="Back to ODD. FITS home"
              className="mb-5 inline-block"
            >
              <BrandLogo variant="white" size="lg" />
            </button>
            <p className="text-sm text-[#F5F2EB]/70 leading-relaxed max-w-sm mb-6">
              {settings.slogan} Contemporary streetwear built around oversized proportions,
              heavyweight textiles, and raw graphic expression.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn-soft glass-sheen glass-accent inline-flex items-center gap-2.5 rounded-[14px] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:brightness-110"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <PWAInstallButton variant="footer" />
              <NotificationToggle variant="footer" />
            </div>
          </div>

          {/* Shop links */}
          <div className="md:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F2EB]/50 mb-4">
              Shop
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="text-[#F5F2EB]/80 hover:text-[#E83D1F] transition-colors"
                >
                  All Pieces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'collections' })}
                  className="text-[#F5F2EB]/80 hover:text-[#E83D1F] transition-colors"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'inspo' })}
                  className="text-[#F5F2EB]/80 hover:text-[#E83D1F] transition-colors"
                >
                  Style Inspo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="text-[#F5F2EB]/80 hover:text-[#E83D1F] transition-colors"
                >
                  Our Story
                </button>
              </li>
            </ul>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F2EB]/50 mb-4">
              Collections
            </h3>
            <ul className="space-y-3 text-sm">
              {collections.slice(0, 5).map((col) => (
                <li key={col.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'collection', slug: col.slug })}
                    className="text-[#F5F2EB]/80 hover:text-[#E83D1F] transition-colors text-left"
                  >
                    {col.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F2EB]/50 mb-4">
              Orders & Support
            </h3>
            <ul className="space-y-3 text-sm text-[#F5F2EB]/80">
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#E83D1F] transition-colors font-mono text-[13px] tabular-nums"
                >
                  {settings.whatsappNumber}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#E83D1F] transition-colors"
                >
                  Instagram · {settings.instagramHandle}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="hover:text-[#E83D1F] transition-colors"
                >
                  {settings.supportEmail}
                </a>
              </li>
              <li className="text-[#F5F2EB]/55 text-xs pt-1 leading-relaxed">
                {settings.locationText}
                <br />
                Mon – Sat · 9:00 AM – 7:00 PM WAT
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F2EB]/50">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Direct WhatsApp Ordering</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'admin' })}
              className="hover:text-[#F5F2EB] transition-colors"
            >
              Owner Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
