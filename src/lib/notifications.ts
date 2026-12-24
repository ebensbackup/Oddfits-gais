import {
  collection,
  doc,
  getCountFromServer,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
} from 'firebase/messaging';
import { FCM_VAPID_KEY, app, db } from './firebase';

export type NotificationPlatform = 'android' | 'ios' | 'desktop' | 'other';

export type NotificationState =
  | 'unsupported'
  | 'ios-install-required'
  | 'default'
  | 'granted'
  | 'denied';

const SUB_STATE_KEY = 'odd_fits_drop_alerts_v1';

interface StoredSubState {
  subscribed: boolean;
  subscriberId?: string;
  token?: string;
}

export function detectPlatform(): NotificationPlatform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  if (/android/.test(ua)) return 'android';
  if (/macintosh|windows|linux/.test(ua)) return 'desktop';
  return 'other';
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function getNotificationState(): NotificationState {
  if (typeof window === 'undefined') return 'unsupported';
  const platform = detectPlatform();
  const hasPushApis = 'Notification' in window && 'serviceWorker' in navigator;

  // iOS Safari only exposes Web Push inside a Home Screen installed PWA (iOS 16.4+)
  if (platform === 'ios' && !isStandaloneMode() && !hasPushApis) {
    return 'ios-install-required';
  }
  if (!hasPushApis) return 'unsupported';

  if (Notification.permission === 'denied') return 'denied';
  if (Notification.permission === 'granted') {
    const stored = readStoredSubState();
    return stored.subscribed ? 'granted' : 'default';
  }
  return 'default';
}

function readStoredSubState(): StoredSubState {
  try {
    const raw = window.localStorage.getItem(SUB_STATE_KEY);
    if (!raw) return { subscribed: false };
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as StoredSubState) : { subscribed: false };
  } catch {
    return { subscribed: false };
  }
}

function writeStoredSubState(state: StoredSubState): void {
  try {
    window.localStorage.setItem(SUB_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32);
  }
  // Fallback deterministic alphanumeric ID if SubtleCrypto unavailable
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return `sub-${hash.toString(16)}`;
}

export async function showLocalNotificationPreview(
  title: string,
  body: string,
  url = '/#/shop'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    return false;
  }
  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') return false;

  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(title, {
    body,
    icon: '/pwa-192x192.png',
    badge: '/favicon-32x32.png',
    tag: 'odd-fits-drop-preview',
    data: { url },
  });
  return true;
}

export async function subscribeToDropAlerts(): Promise<{
  ok: boolean;
  state: NotificationState;
  hasFcmToken: boolean;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    const platform = detectPlatform();
    if (platform === 'ios' && !isStandaloneMode()) {
      return {
        ok: false,
        state: 'ios-install-required',
        hasFcmToken: false,
        message: 'On iPhone, add ODD. FITS to your Home Screen first to turn on alerts.',
      };
    }
    return {
      ok: false,
      state: 'unsupported',
      hasFcmToken: false,
      message: 'Notifications are not supported in this browser.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission === 'denied') {
    writeStoredSubState({ subscribed: false });
    return {
      ok: false,
      state: 'denied',
      hasFcmToken: false,
      message: 'Notifications are blocked. Enable them in your browser site settings.',
    };
  }
  if (permission !== 'granted') {
    return {
      ok: false,
      state: 'default',
      hasFcmToken: false,
      message: 'Notification prompt dismissed.',
    };
  }

  const registration = await navigator.serviceWorker.ready;
  const platform = detectPlatform();
  let token = '';
  let subscriberId = '';

  // Register real FCM token when Web Push VAPID key is configured
  if (FCM_VAPID_KEY) {
    try {
      const supported = await isSupported();
      if (supported) {
        const messaging = getMessaging(app);
        token = await getToken(messaging, {
          vapidKey: FCM_VAPID_KEY,
          serviceWorkerRegistration: registration,
        });
        if (token) {
          subscriberId = await sha256Hex(token);
          const stored = readStoredSubState();
          const ref = doc(db, 'pushSubscribers', subscriberId);
          if (stored.subscriberId === subscriberId && stored.token === token) {
            await updateDoc(ref, {
              platform,
              subscribed: true,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              token,
              platform,
              subscribed: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
    } catch (err) {
      console.warn('FCM token registration skipped:', err);
    }
  }

  writeStoredSubState({
    subscribed: true,
    subscriberId: subscriberId || undefined,
    token: token || undefined,
  });

  // Deliver instant welcome confirmation on the device
  await registration.showNotification('ODD. FITS Drop Alerts On', {
    body: "You're first in line — we'll notify you when new tees, caps, shirts & hoodies land.",
    icon: '/pwa-192x192.png',
    badge: '/favicon-32x32.png',
    tag: 'odd-fits-welcome',
    data: { url: '/#/shop' },
  });

  return {
    ok: true,
    state: 'granted',
    hasFcmToken: Boolean(token),
    message: token
      ? 'Drop Alerts enabled on this device.'
      : 'Notifications enabled on this device.',
  };
}

export async function unsubscribeFromDropAlerts(): Promise<void> {
  const stored = readStoredSubState();
  if (stored.subscriberId && stored.token) {
    try {
      await updateDoc(doc(db, 'pushSubscribers', stored.subscriberId), {
        subscribed: false,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // ignore if doc already removed or offline
    }
  }
  if (FCM_VAPID_KEY) {
    try {
      const supported = await isSupported();
      if (supported) {
        await deleteToken(getMessaging(app));
      }
    } catch {
      // ignore token cleanup errors
    }
  }
  writeStoredSubState({ subscribed: false });
}

export async function fetchPushSubscriberCount(): Promise<number> {
  const q = query(
    collection(db, 'pushSubscribers'),
    where('subscribed', '==', true)
  );
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

export async function listenForegroundMessages(
  onPayload: (payload: { title: string; body: string; url: string }) => void
): Promise<(() => void) | null> {
  if (typeof window === 'undefined' || !FCM_VAPID_KEY) return null;
  try {
    const supported = await isSupported();
    if (!supported) return null;
    const messaging = getMessaging(app);
    return onMessage(messaging, (msg: MessagePayload) => {
      const title = msg.notification?.title || msg.data?.title || 'ODD. FITS';
      const body = msg.notification?.body || msg.data?.body || 'New drop just landed.';
      const url = msg.fcmOptions?.link || msg.data?.url || '/#/shop';
      onPayload({ title, body, url });
    });
  } catch {
    return null;
  }
}
