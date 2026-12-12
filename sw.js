// My Soulmate PWA service worker. Bump VERSION on every site release so the
// next online open replaces the cached bundle (no reinstall).
const VERSION = 'mysoulmate-v1';
const CORE = ["./index.html", "./", "./manifest.webmanifest", "./sw.js", "./pwa-register.js", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./0dd1a6b4b1-D30apH1C.woff2", "./20a50d5d25-w9exIk9i.woff2", "./4d199ea9c3-DsYZho2f.woff2", "./93eb798906-CJWMIGCx.woff2", "./KFGQPC-HAFS-LICENSE.txt", "./UthmanTN1.woff2", "./UthmanicHafs.woff2", "./a0-BYCRxxN7.jpg", "./a2-CYfbcqKP.jpg", "./a3-BGu9ZNu_.jpg", "./amiri-quran-ar.woff2", "./ayah-intro.mp3", "./clip-preview.html", "./clip.js", "./clip2.js", "./clip3.js", "./dua.m4a", "./e063772311-PfPtmrPZ.woff2", "./efb771b9d0-wRcqfVJx.woff2", "./hifz-app.js", "./index-CsBx0-Oc.js", "./index-m_i9g0Hi.css", "./ludo-preview.html", "./ludo-sfx.js", "./ludo.css", "./ludo.js", "./media/537c53527026.woff2", "./media/68549ff9a1d7.jpg", "./media/714d40cf07db.woff2", "./media/8a96261caf02.jpg", "./media/99c49121cf1c.woff2", "./media/b5b1e48d05ec.woff2", "./media/caa2f572bcbb.woff2", "./media/e1b6a4913e07.jpg", "./media/emoji-point-light-LICENSE.txt", "./media/emoji-point-light.svg", "./media/f226ba8b3008.mp4", "./media/f710f17b0994.woff2", "./media/fb9748d370c0.woff2", "./mqtt.min.js", "./mushaf.css", "./noautoplay.js", "./prime-preview.html", "./quran-rnxPVaV1.js", "./song-Ce9rY80h.mp4", "./song-preview.html", "./song3.m4a", "./song4.js", "./speech2.m4a", "./speech3.m4a"];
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
  if (e.request.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('/index.html')) {
    e.respondWith(
      fetch(new Request(e.request, { cache: 'no-cache' })).then((r) => {
        const cp = r.clone();
        caches.open(VERSION).then((c) => c.put('./', cp));
        return r;
      }).catch(() => caches.match('./'))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((m) => m || fetch(e.request).then((r) => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); }
      return r;
    }))
  );
});
