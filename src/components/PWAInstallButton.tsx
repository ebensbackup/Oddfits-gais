import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'menu' | 'footer';
  onAction?: () => void;
}

export function PWAInstallButton({
  variant = 'header',
  onAction,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Never show once running in standalone installed mode
  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onAction?.();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const handleCloseIOSGuide = () => {
    setShowIOSGuide(false);
    onAction?.();
  };

  const buttonClasses =
    variant === 'header'
      ? 'glass-btn-soft inline-flex items-center gap-1.5 rounded-[12px] bg-white/65 border border-[#0D0D0D]/14 text-[#0D0D0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 hover:bg-[#0D0D0D] hover:text-[#F5F2EB] min-h-[40px]'
      : variant === 'menu'
        ? 'mt-2 flex items-center justify-center gap-2 rounded-[12px] bg-white/12 border border-white/18 text-[#F5F2EB] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F] hover:border-[#E83D1F] transition-colors'
        : 'glass-btn-soft inline-flex items-center gap-2.5 rounded-[14px] bg-white/10 border border-white/20 text-[#F5F2EB] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-white/20 hover:border-white/35';

  const label = isInstallable ? 'Install App' : variant === 'header' ? 'Get App' : 'Install App';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClasses}
        aria-label={isInstallable ? 'Install ODD. FITS app' : 'How to install ODD. FITS on iPhone or iPad'}
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" strokeWidth={1.9} />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" strokeWidth={1.9} />
        )}
        <span>{label}</span>
      </button>

      {showIOSGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-guide-title"
            className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#0D0D0D]/60 backdrop-blur-sm p-4"
            onClick={handleCloseIOSGuide}
          >
            <div
              className="w-full max-w-sm rounded-[24px] bg-[#F5F2EB]/96 backdrop-blur-2xl border border-white/80 shadow-[0_24px_60px_-16px_rgba(13,13,13,0.45)] p-6 text-[#0D0D0D]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E83D1F] block mb-1">
                    iPhone &amp; iPad
                  </span>
                  <h3
                    id="pwa-ios-guide-title"
                    className="font-display text-2xl font-bold uppercase tracking-wide leading-none"
                  >
                    Add ODD. FITS to Home Screen
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCloseIOSGuide}
                  aria-label="Close install instructions"
                  className="w-9 h-9 rounded-[12px] bg-[#0D0D0D]/6 hover:bg-[#0D0D0D] hover:text-[#F5F2EB] flex items-center justify-center transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-sm text-[#0D0D0D]/80 mb-6">
                <li className="flex items-center gap-3 p-3 rounded-[14px] bg-white/65 border border-[#0D0D0D]/8">
                  <span className="w-8 h-8 rounded-[10px] bg-[#0D0D0D] text-[#F5F2EB] flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4" />
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-center gap-3 p-3 rounded-[14px] bg-white/65 border border-[#0D0D0D]/8">
                  <span className="w-8 h-8 rounded-[10px] bg-[#E83D1F] text-white flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={handleCloseIOSGuide}
                className="w-full rounded-[14px] bg-[#0D0D0D] text-[#F5F2EB] py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F] transition-colors"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
