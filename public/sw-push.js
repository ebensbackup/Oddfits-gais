// Unified Web Push & Firebase Cloud Messaging handler imported by the Workbox service worker.
// Keeps offline caching and background push notifications inside a single scope ("/") worker.

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { notification: { body: event.data.text() } };
  }

  const notif = payload.notification || {};
  const data = payload.data || {};
  const fcmOptions = payload.fcmOptions || {};

  const title = notif.title || data.title || 'ODD. FITS';
  const body =
    notif.body || data.body || 'New drop just landed. Tap to view the latest pieces.';
  const rawUrl = fcmOptions.link || data.url || data.link || '/#/shop';

  const options = {
    body,
    icon: notif.icon || '/pwa-192x192.png',
    badge: '/favicon-32x32.png',
    image: notif.image || data.image || undefined,
    tag: data.tag || notif.tag || 'odd-fits-drop',
    renotify: true,
    vibrate: [120, 40, 120],
    data: { url: rawUrl },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrl = (event.notification.data && event.notification.data.url) || '/#/shop';
  let targetUrl = new URL('/#/shop', self.location.origin).href;

  try {
    const parsed = new URL(rawUrl, self.location.origin);
    if (parsed.origin === self.location.origin) {
      targetUrl = parsed.href;
    }
  } catch {
    // keep safe default same-origin URL
  }

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            if ('navigate' in client) {
              client.navigate(targetUrl).catch(() => {});
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
