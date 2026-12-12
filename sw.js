// Offline site assets only. Authenticated requests are never handled here.
const VERSION = 'mysoulmate-v6';
const CORE = ["./0dd1a6b4b1-D30apH1C.woff2", "./20a50d5d25-w9exIk9i.woff2", "./4d199ea9c3-DsYZho2f.woff2", "./93eb798906-CJWMIGCx.woff2", "./UthmanTN1.woff2", "./UthmanicHafs.woff2", "./a0-BYCRxxN7.jpg", "./a2-CYfbcqKP.jpg", "./a3-BGu9ZNu_.jpg", "./amiri-quran-ar.woff2", "./apple-touch-icon.png", "./ayah-intro.mp3", "./clip.js", "./clip2.js", "./clip3.js", "./dua.m4a", "./e063772311-PfPtmrPZ.woff2", "./efb771b9d0-wRcqfVJx.woff2", "./hifz-app.js", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./index-CsBx0-Oc.js", "./index-m_i9g0Hi.css", "./index.html", "./ludo-sfx.js", "./ludo.css", "./ludo.js", "./manifest.webmanifest", "./media/537c53527026.woff2", "./media/68549ff9a1d7.jpg", "./media/714d40cf07db.woff2", "./media/8a96261caf02.jpg", "./media/99c49121cf1c.woff2", "./media/b5b1e48d05ec.woff2", "./media/caa2f572bcbb.woff2", "./media/e1b6a4913e07.jpg", "./media/emoji-point-light.svg", "./media/f226ba8b3008.mp4", "./media/f710f17b0994.woff2", "./media/fb9748d370c0.woff2", "./mqtt.min.js", "./mushaf.css", "./noautoplay.js", "./notifications.js", "./offline.html", "./pwa-register.js", "./quran-rnxPVaV1.js", "./song-Ce9rY80h.mp4", "./song3.m4a", "./song4.js", "./speech2.m4a", "./speech3.m4a"];
const STATIC = new Set(CORE.map(p => new URL(p, self.registration.scope).pathname));
const SHELL = new URL('./index.html', self.registration.scope);
const ROOT = new URL('./', self.registration.scope);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mysoulmate-') && k !== VERSION && !k.startsWith('mysoulmate-chat-session-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || req.headers.has('Authorization')) return;
  const shell = req.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === SHELL.pathname);
  if (!shell && !STATIC.has(url.pathname)) return;
  const key = shell ? SHELL.href : url.origin + url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    let response;
    try {
      response = await fetch(req);
      if (response.status === 200 && !response.redirected && !req.headers.has('range')) {
        try { await cache.put(key, response.clone()); } catch (_) {}
      }
      if (response.status < 500) return response;
    } catch (_) {}
    const saved = await cache.match(key);
    if (!saved) return response || Response.error();
    const range = req.headers.get('range');
    if (!range) return saved;
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    const body = await saved.blob();
    const total = body.size;
    const start = m && m[1] ? Number(m[1]) : (m && m[2] ? Math.max(0, total - Number(m[2])) : total);
    const end = m && m[1] && m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
    if (start > end) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + total}});
    return new Response(body.slice(start, end + 1), {status: 206, headers: {
      'Content-Type': saved.headers.get('Content-Type') || body.type,
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }});
  })());
});

// Push: show the server's generic title/body/tag when present (chat alert or
// scheduled reminder); fall back to the generic chat text. No chat content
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
