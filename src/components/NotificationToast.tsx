import React, { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { listenForegroundMessages } from '../lib/notifications';

interface ForegroundNotice {
  title: string;
  body: string;
  url: string;
}

export function NotificationToast() {
  const [notice, setNotice] = useState<ForegroundNotice | null>(null);

  useEffect(() => {
    let unsub: (() => void) | null = null;
    let active = true;

    listenForegroundMessages((payload) => {
      if (!active) return;
      setNotice(payload);
      window.setTimeout(() => {
        setNotice((curr) => (curr?.body === payload.body ? null : curr));
      }, 6500);
    }).then((fn) => {
      if (active) unsub = fn;
      else fn?.();
    });

    return () => {
      active = false;
      unsub?.();
    };
  }, []);

  if (!notice) return null;

  const handleOpen = () => {
    const raw = notice.url || '/#/shop';
    setNotice(null);
    if (raw.startsWith('/#') || raw.startsWith('#')) {
      window.location.hash = raw.replace(/^\/?/, '');
      return;
    }
    try {
      const parsed = new URL(raw, window.location.origin);
      if (parsed.origin === window.location.origin) {
        window.location.href = parsed.href;
      }
    } catch {
      window.location.hash = '#/shop';
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 right-4 z-[90] w-[calc(100vw-2rem)] max-w-sm rounded-[18px] bg-[#0D0D0D]/94 backdrop-blur-2xl border border-white/18 text-[#F5F2EB] p-4 shadow-[0_20px_50px_-14px_rgba(13,13,13,0.65)]"
    >
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-[11px] bg-[#E83D1F] text-white flex items-center justify-center shrink-0">
          <BellRing className="w-4 h-4" />
        </span>
        <button
          type="button"
          onClick={handleOpen}
          className="flex-1 text-left min-w-0"
        >
          <p className="font-display font-bold uppercase tracking-wide text-lg leading-tight truncate">
            {notice.title}
          </p>
          <p className="text-xs text-[#F5F2EB]/75 mt-1 leading-relaxed">
            {notice.body}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setNotice(null)}
          aria-label="Dismiss notification"
          className="w-7 h-7 rounded-[8px] hover:bg-white/12 flex items-center justify-center shrink-0 text-[#F5F2EB]/60 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
