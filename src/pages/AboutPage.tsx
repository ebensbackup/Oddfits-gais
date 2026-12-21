import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { PageRoute, SiteSettings } from '../types/store';
import { STUDIO_ASSETS } from '../data/seedData';
import { buildWhatsAppUrl } from '../utils/commerce';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Tilt3D } from '../components/Tilt3D';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello ODD. FITS! I have a question about sizing, preorders, or delivery.'
  );

  return (
    <div className="page-transition">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-3">
        <section className="relative overflow-hidden rounded-[32px] bg-[#0D0D0D] text-[#F5F2EB] py-16 lg:py-24 shadow-[0_30px_65px_-28px_rgba(13,13,13,0.48)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-12 w-80 h-80 rounded-full bg-[#E83D1F]/22 blur-[100px] animate-orb-drift"
          />
          <div className="relative max-w-[1440px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <ScrollReveal variant="left" className="lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E83D1F] mb-4">
                {settings.slogan}
              </p>
              <h1 className="font-display font-extrabold uppercase text-[clamp(2.85rem,5.5vw,5rem)] leading-[0.9] text-white mb-6 text-balance">
                {settings.aboutHeading}
              </h1>
              <p className="text-base text-white/78 leading-relaxed max-w-xl mb-8">
                {settings.aboutBody}
              </p>
              <div className="flex flex-wrap gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="glass-btn-soft glass-sheen glass-accent inline-flex items-center gap-2 rounded-[14px] text-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] hover:brightness-110"
                >
                  <span>Shop Drops</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-btn-soft inline-flex items-center gap-2 rounded-[14px] bg-white/12 border border-white/28 text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-white/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Talk to Us</span>
                </a>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="tilt" delay={120} className="lg:col-span-6">
              <Tilt3D maxTilt={5} scaleOnHover={1.015} glareTone="dark" className="rounded-[26px]">
                <div className="aspect-[4/3] rounded-[26px] overflow-hidden bg-[#171717] border border-white/15">
                  <SafeImage
                    src={settings.heroImage || STUDIO_ASSETS.hero}
                    alt="ODD. FITS lookbook story"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </Tilt3D>
            </ScrollReveal>
          </div>
        </section>
      </div>

      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 py-20">
        <ScrollReveal variant="up" className="mb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E83D1F] mb-2">
            How Ordering Works
          </p>
          <h2 className="font-display font-bold uppercase text-4xl sm:text-5xl text-[#0D0D0D]">
            Direct, Personal, Zero Friction.
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Select Your Fit',
              body: 'Browse collections, pick your preferred size and colour, or add multiple pieces into your bag for a single order.',
            },
            {
              step: '02',
              title: 'Send on WhatsApp',
              body: 'Tap Order Now to open WhatsApp directly with your product name, price in Naira, size, and quantity pre-filled automatically.',
            },
            {
              step: '03',
              title: 'Confirm & Receive',
              body: 'Our team confirms real-time stock, payment transfer details, and fast nationwide or international courier dispatch.',
            },
          ].map((item, idx) => (
            <ScrollReveal key={item.step} variant="tilt" delay={idx * 95}>
              <Tilt3D maxTilt={5} scaleOnHover={1.018} glareTone="light" className="rounded-[24px] h-full">
                <div className="glass-light rounded-[24px] p-7 h-full">
                  <span className="font-mono text-xs text-[#E83D1F] font-semibold block mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-display font-bold uppercase text-3xl text-[#0D0D0D] mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#0D0D0D]/70 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </Tilt3D>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal variant="scale" delay={100} className="mt-16 glass-light rounded-[28px] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="mb-4">
              <BrandLogo variant="black" size="md" />
            </div>
            <p className="text-sm text-[#0D0D0D]/75 max-w-md">
              Questions about bulk styling, custom collaborations, or preorder timelines? Reach our Jos desk straight on WhatsApp.
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-soft glass-sheen rounded-[14px] inline-flex items-center gap-2.5 bg-[#0D0D0D] text-white px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E83D1F] shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{settings.whatsappNumber}</span>
          </a>
        </ScrollReveal>
      </section>
    </div>
  );
}
