import React, { useEffect, useState } from 'react';
import { BellRing, Check, Copy, ExternalLink, RefreshCw, Send } from 'lucide-react';
import { FCM_VAPID_KEY } from '../lib/firebase';
import {
  fetchPushSubscriberCount,
  showLocalNotificationPreview,
} from '../lib/notifications';

interface AdminDropAlertsPanelProps {
  onShowMessage: (type: 'ok' | 'err', text: string) => void;
}

export function AdminDropAlertsPanel({ onShowMessage }: AdminDropAlertsPanelProps) {
  const [subscriberCount, setSubscriberCount] = useState<number | null>(null);
  const [loadingCount, setLoadingCount] = useState(false);
  const [title, setTitle] = useState('New ODD. FITS Drop Is Live');
  const [body, setBody] = useState(
    'Fresh Graphic Tees, Checkered Shirts, Hoodies & Trucker Caps just landed. Tap to shop before they sell out.'
  );
  const [targetUrl, setTargetUrl] = useState('/#/shop');
  const [copiedField, setCopiedField] = useState<'title' | 'body' | null>(null);
  const [sendingTest, setSendingTest] = useState(false);

  const loadCount = async () => {
    setLoadingCount(true);
    try {
      const count = await fetchPushSubscriberCount();
      setSubscriberCount(count);
    } catch {
      setSubscriberCount(null);
    } finally {
      setLoadingCount(false);
    }
  };

  useEffect(() => {
    loadCount();
  }, []);

  const handleCopy = async (field: 'title' | 'body', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      onShowMessage('err', 'Could not copy to clipboard.');
    }
  };

  const handleTestOnDevice = async () => {
    setSendingTest(true);
    try {
      const sent = await showLocalNotificationPreview(title.trim() || 'ODD. FITS', body.trim(), targetUrl.trim() || '/#/shop');
      if (sent) {
        onShowMessage('ok', 'Test notification sent to this device.');
      } else {
        onShowMessage('err', 'Allow notifications in your browser to preview alerts.');
      }
    } catch (err) {
      onShowMessage('err', err instanceof Error ? err.message : 'Unable to send test notification.');
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display font-bold uppercase text-3xl">Drop Alerts</h2>
        <button
          type="button"
          onClick={loadCount}
          disabled={loadingCount}
          className="glass-btn-soft inline-flex items-center gap-2 rounded-[12px] border border-[#0D0D0D]/14 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-white disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingCount ? 'animate-spin' : ''}`} />
          <span>Refresh Count</span>
        </button>
      </div>

      {/* Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-light rounded-[20px] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/55 mb-1">
            Subscribed Devices
          </p>
          <p className="font-display font-bold text-3xl text-[#0D0D0D] tabular-nums">
            {subscriberCount === null ? '—' : subscriberCount}
          </p>
          <p className="text-xs text-[#0D0D0D]/60 mt-1">
            Shoppers opted in for push alerts
          </p>
        </div>

        <div className="glass-light rounded-[20px] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D0D0D]/55 mb-1">
            Background Push Key
          </p>
          <p className="font-display font-bold text-2xl text-[#0D0D0D]">
            {FCM_VAPID_KEY ? 'Connected' : 'Setup Optional'}
          </p>
          <p className="text-xs text-[#0D0D0D]/60 mt-1">
            {FCM_VAPID_KEY
              ? 'FCM tokens are saving automatically.'
              : 'Add VITE_FIREBASE_VAPID_KEY to collect remote FCM tokens.'}
          </p>
        </div>
      </div>

      {/* Draft & Send Composer */}
      <div className="glass-light rounded-[26px] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3 pb-4 border-b border-[#0D0D0D]/10">
          <span className="w-10 h-10 rounded-[12px] bg-[#E83D1F] text-white flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-display font-bold uppercase text-2xl leading-none">
              Compose Drop Notification
            </h3>
            <p className="text-xs text-[#0D0D0D]/65 mt-1.5 leading-relaxed">
              Preview how your alert looks on this device, then send it free to all subscribed phones via Firebase Messaging Campaigns.
            </p>
          </div>
        </div>

        <label className="block">
          <span className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60">
              Notification Title
            </span>
            <button
              type="button"
              onClick={() => handleCopy('title', title)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E83D1F] hover:underline"
            >
              {copiedField === 'title' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'title' ? 'Copied' : 'Copy'}</span>
            </button>
          </span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={65}
            className="w-full bg-white border border-[#0D0D0D]/20 rounded-[12px] px-3.5 py-2.5 text-sm"
          />
        </label>

        <label className="block">
          <span className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60">
              Notification Message
            </span>
            <button
              type="button"
              onClick={() => handleCopy('body', body)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E83D1F] hover:underline"
            >
              {copiedField === 'body' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'body' ? 'Copied' : 'Copy'}</span>
            </button>
          </span>
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={200}
            className="w-full bg-white border border-[#0D0D0D]/20 rounded-[12px] px-3.5 py-2.5 text-sm"
          />
        </label>

        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 block mb-1.5">
            Tap Destination
          </span>
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="/#/shop"
            className="w-full bg-white border border-[#0D0D0D]/20 rounded-[12px] px-3.5 py-2.5 text-sm font-mono"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={sendingTest}
            onClick={handleTestOnDevice}
            className="glass-btn-soft glass-accent inline-flex items-center gap-2 rounded-[12px] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:brightness-110 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{sendingTest ? 'Sending...' : 'Test on This Device'}</span>
          </button>

          <a
            href="https://console.firebase.google.com/project/oddfits-dae2f/messaging"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-soft inline-flex items-center gap-2 rounded-[12px] bg-[#0D0D0D] text-[#F5F2EB] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#E83D1F]"
          >
            <span>Open Firebase Messaging</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
