import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-[14px] bg-[#0D0D0D]/92 backdrop-blur-xl border border-white/15 text-[#F5F2EB] px-4 py-2.5 text-xs font-medium shadow-[0_14px_32px_-12px_rgba(13,13,13,0.55)]"
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E83D1F] opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E83D1F]" />
      </span>
      <WifiOff className="w-3.5 h-3.5 text-[#E83D1F] shrink-0" />
      <span>Offline — Showing saved catalog</span>
    </div>
  );
}
