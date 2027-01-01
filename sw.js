/* BunnyPoints Web Push service worker */
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (_) { data = { body: event.data ? event.data.text() : '' }; }

  const title = data.title || 'BunnyPoints 🐰';
  const defaultUrl = data.category === 'chat' ? './?tab=chat' : './';
  const options = {
    body: data.body || 'You have a new BunnyPoints update.',
    icon: new URL('./icon-192.png', self.registration.scope).toString(),
    badge: new URL('./icon-192.png', self.registration.scope).toString(),
    tag: data.tag || 'bunnypoints-update',
    renotify: true,
    data: {
      url: data.url || defaultUrl,
      category: data.category || 'chat'
    }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = event.notification.data?.url || './?tab=chat';
  const targetUrlObj = new URL(rawUrl, self.registration.scope);
  if (!targetUrlObj.searchParams.has('tab')) {
    targetUrlObj.searchParams.set('tab', 'chat');
  }
  const targetUrl = targetUrlObj.toString();

  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        if (typeof client.postMessage === 'function') {
          client.postMessage({ type: 'OPEN_CHAT_NOTIFICATION', url: targetUrl });
        }
        return;
      }
    }
    if (clients.openWindow) {
      const openedClient = await clients.openWindow(targetUrl);
      if (openedClient && typeof openedClient.postMessage === 'function') {
        openedClient.postMessage({ type: 'OPEN_CHAT_NOTIFICATION', url: targetUrl });
      }
    }
  })());
});
