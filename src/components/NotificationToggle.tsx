import React, { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import {
  getNotificationState,
  subscribeToDropAlerts,
  unsubscribeFromDropAlerts,
  type NotificationState,
} from '../lib/notifications';

interface NotificationToggleProps {
  variant?: 'footer' | 'menu';
}

export function NotificationToggle({ variant = 'footer' }: NotificationToggleProps) {
  const [state, setState] = useState<NotificationState>('unsupported');
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    setState(getNotificationState());
  }, []);

  if (state === 'unsupported') {
    return null;
  }

  const handleToggle = async () => {
    setHint(null);
    if (state === 'ios-install-required') {
      setHint('Tap Share → Add to Home Screen first to enable iPhone drop alerts.');
      return;
    }
    if (state === 'denied') {
      setHint('Notifications are blocked — allow them in your browser site settings.');
      return;
    }

    setBusy(true);
    try {
      if (state === 'granted') {
        await unsubscribeFromDropAlerts();
        setState('default');
        setHint('Drop alerts turned off on this device.');
      } else {
        const res = await subscribeToDropAlerts();
        setState(res.state);
        setHint(res.message);
      }
    } finally {
      setBusy(false);
      window.setTimeout(() => setHint(null), 4500);
    }
  };

  const buttonClasses =
    variant === 'menu'
      ? 'mt-2 flex items-center justify-center gap-2 rounded-[12px] bg-white/10 border border-white/16 text-[#F5F2EB] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F] hover:border-[#E83D1F] transition-colors disabled:opacity-60'
      : 'glass-btn-soft inline-flex items-center gap-2.5 rounded-[14px] bg-white/10 border border-white/20 text-[#F5F2EB] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-white/20 hover:border-white/35 disabled:opacity-60';

  const isOn = state === 'granted';
  const Icon = isOn ? BellRing : state === 'denied' ? BellOff : Bell;
  const label = busy
    ? 'Updating...'
    : isOn
      ? 'Alerts On'
      : state === 'denied'
        ? 'Alerts Blocked'
        : 'Drop Alerts';

  return (
    <div className={variant === 'menu' ? 'flex flex-col' : 'inline-flex flex-col items-start gap-1.5'}>
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className={buttonClasses}
        aria-pressed={isOn}
        aria-label={isOn ? 'Turn off drop alert notifications' : 'Turn on drop alert notifications'}
      >
        <Icon className={`w-4 h-4 shrink-0 ${isOn ? 'text-[#E83D1F]' : ''}`} strokeWidth={1.9} />
        <span>{label}</span>
      </button>
      {hint && (
        <span className="text-[11px] text-[#F5F2EB]/70 max-w-[260px] leading-snug">
          {hint}
        </span>
      )}
    </div>
  );
}
