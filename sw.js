// My Soulmate PWA service worker.
// Offline shell = a separate minimal non-personal view ONLY. The full site HTML
// and personal assets are never cached. Bump VERSION when the offline shell changes.
const VERSION = 'mysoulmate-v3';
const CORE = [
  './offline.html',
  './quran-rnxPVaV1.js',
  './UthmanicHafs.woff2',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
];
const CORE_PATHS = new Set(CORE.map((u) => new URL(u, self.location).pathname));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('mysoulmate-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // auth, API, chat, media: never cached
  if (e.request.mode === 'navigate') {
    // Real site always comes from the network and is never stored; when the
    // network is down, show the minimal non-personal offline view instead.
    e.respondWith(
      fetch(new Request(e.request, { cache: 'reload' }))
        .catch(() => caches.match('./offline.html'))
    );
    return;
  }
  if (CORE_PATHS.has(u.pathname)) {
    e.respondWith(
      caches.match(e.request).then((m) => m || fetch(e.request).then((r) => {
        if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); }
        return r;
      }))
    );
  }
  // Anything else (full site assets, personal media): network only, never cached.
});

// Push: show the server's generic title/body/tag when present (chat alert or
// daily wird reminder); fall back to the generic chat text. No chat content
// is ever carried or displayed. The tag collapses repeats of the same event.
self.addEventListener('push', (e) => {
  const n = { title: 'My Soulmate', body: 'عندك رسالة جديدة ♥️', tag: 'new-message' };
  try {
    const d = e.data ? e.data.json() : null;
    if (d && typeof d === 'object') {
      if (typeof d.title === 'string' && d.title) n.title = d.title;
      if (typeof d.body === 'string' && d.body) n.body = d.body;
      if (typeof d.tag === 'string' && d.tag) n.tag = d.tag;
    }
  } catch (err) {}
  e.waitUntil(self.registration.showNotification(n.title, {
    body: n.body,
    tag: n.tag,
    renotify: false,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: './' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
      for (const c of cs) { if ('focus' in c) return c.focus(); }
      return clients.openWindow('./');
    })
  );
});
