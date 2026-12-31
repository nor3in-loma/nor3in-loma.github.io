// Offline site assets only. Authenticated requests are never handled here.
const VERSION = 'mysoulmate-v26';
const CORE = ["./gallery-hls-1.7.5.min.js","./0dd1a6b4b1-D30apH1C.woff2", "./20a50d5d25-w9exIk9i.woff2", "./4d199ea9c3-DsYZho2f.woff2", "./93eb798906-CJWMIGCx.woff2", "./UthmanTN1.woff2", "./UthmanicHafs.woff2", "./a0-BYCRxxN7.jpg", "./a2-CYfbcqKP.jpg", "./a3-BGu9ZNu_.jpg", "./amiri-quran-ar.woff2", "./apple-touch-icon.png", "./ayah-intro.mp3", "./clip.js", "./clip2.js", "./clip3.js", "./clip6.js", "./dua.m4a", "./e063772311-PfPtmrPZ.woff2", "./efb771b9d0-wRcqfVJx.woff2", "./hifz-app.js", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./index-CsBx0-Oc.js", "./index-m_i9g0Hi.css", "./index.html", "./in-app-reminders.js", "./jealousy-meter.js", "./ludo-sfx.js", "./ludo.css", "./ludo.js", "./manifest.webmanifest", "./media/537c53527026.woff2", "./media/68549ff9a1d7.jpg", "./media/714d40cf07db.woff2", "./media/8a96261caf02.jpg", "./media/99c49121cf1c.woff2", "./media/b5b1e48d05ec.woff2", "./media/caa2f572bcbb.woff2", "./media/e1b6a4913e07.jpg", "./media/emoji-point-light.svg", "./media/f226ba8b3008.mp4", "./media/f710f17b0994.woff2", "./media/fb9748d370c0.woff2", "./mqtt.min.js", "./mushaf.css", "./noautoplay.js", "./notifications.js", "./offline.html", "./pwa-register.js", "./quran-rnxPVaV1.js", "./song-Ce9rY80h.mp4", "./song3.m4a", "./song4.js", "./speech2.m4a", "./speech3.m4a", "./song-kol-sana.m4a"];
const STATIC = new Set(CORE.map(p => new URL(p, self.registration.scope).pathname));
const SHELL = new URL('./index.html', self.registration.scope);
const ROOT = new URL('./', self.registration.scope);
// Repair a missed precache when a bundled song is first played using HTTP Range.
// This list is explicit; it never includes authenticated or user media.
const SONG_PATHS = new Set(['song-Ce9rY80h.mp4','song3.m4a','speech2.m4a','speech3.m4a','song-kol-sana.m4a'].map(path => new URL(path, ROOT).pathname));
const songFills = new Map();
function fillSongCopy(url,key) {
  if (songFills.has(key)) return songFills.get(key);
  const fill = requestWithin(new Request(url.href,{cache:'reload',mode:'same-origin',credentials:'omit'}),8000,true)
    .then(response => {
      const length=Number(response.headers.get('content-length'));
      if (response.status!==200 || response.redirected || !(length>0&&length<=2*1024*1024)) return;
      return caches.open(VERSION).then(cache => cache.put(key,response));
    }).catch(() => {}).finally(() => songFills.delete(key));
  songFills.set(key,fill);
  return fill;
}

// A slow or captive connection must not hold the cached app open indefinitely.
const FALLBACK_VERSIONS = ['mysoulmate-v16','mysoulmate-v15','mysoulmate-v14','mysoulmate-v13','mysoulmate-v12','mysoulmate-v11','mysoulmate-v10','mysoulmate-v9','mysoulmate-v8','mysoulmate-v7','mysoulmate-v6'];
function requestWithin(req, ms, fullBody) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => { if (controller) controller.abort(); reject(new Error('network timeout')); }, ms);
  });
  const opts = controller ? {signal:controller.signal} : {};
  const response = fetch(req, opts).then(async r => {
    if (!fullBody || !r.ok || r.redirected) return r;
    await r.clone().arrayBuffer();
    return r;
  });
  return Promise.race([response, deadline]).finally(() => clearTimeout(timer));
}
async function useCache(key) {
  const c = await caches.open(VERSION);
  const saved = await c.match(key);
  if (saved) return saved;
  // A song copy from an older cache version can be half-saved; never serve one.
  if (SONG_PATHS.has(new URL(key).pathname)) return;
  for (const cacheName of FALLBACK_VERSIONS) {
    const old = await caches.match(key, {cacheName});
    if (old) return old;
  }
}
// One-time cleanup: v14 briefly persisted the HLS token in IndexedDB; remove that store entirely.
self.addEventListener('activate',e=>{e.waitUntil((async()=>{try{await new Promise((res,rej)=>{const q=indexedDB.deleteDatabase('nl-hls');q.onsuccess=res;q.onerror=()=>rej(q.error);q.onblocked=res;});}catch(_){}})());});
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(VERSION);
      // Do not let a single optional asset or a weak connection prevent activation.
      await Promise.all(CORE.map(async path => {
        try {
          const req = new Request(path,{cache:'reload'});
          // Audio and video need longer than the small shell files to save offline on a phone.
          const r = await requestWithin(req,/\.(m4a|mp3|mp4)$/.test(path)?15000:4000);
          if (r.ok && !r.redirected) await Promise.race([cache.put(req,r),new Promise(resolve=>setTimeout(resolve,5000))]);
        } catch (_) {}
      }));
    } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mysoulmate-') && k !== VERSION && !FALLBACK_VERSIONS.includes(k) && !k.startsWith('mysoulmate-chat-session-') && !k.startsWith('mysoulmate-gallery-session-v1-')).map(k => caches.delete(k))))
    .catch(() => {}).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || req.headers.has('Authorization')) return;
  const shell = req.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === SHELL.pathname);
  if (!shell && !STATIC.has(url.pathname)) return;
  const key = shell ? SHELL.href : url.origin + url.pathname;
  let done;
  const write = new Promise(resolve => { done = resolve; });
  e.waitUntil(write);
  e.respondWith((async () => {
    let response;
    // On a fresh install, honor the browser network budget if no copy exists.
    const lookup = useCache(key).catch(() => undefined);
    const saved = await Promise.race([lookup,new Promise(resolve=>setTimeout(resolve,250))]);
    try {
      response = await requestWithin(shell ? new Request(req,{cache:'no-cache'}) : req,saved ? 2300 : 12000,shell || (saved && !req.headers.has('range') && /\.(js|css)$/.test(url.pathname)));
      if (response.status === 200 && !response.redirected && !req.headers.has('range')) {
        const copy = response.clone();
        const store = caches.open(VERSION).then(c => c.put(key,copy)).catch(() => {});
        done(Promise.race([store,new Promise(resolve => setTimeout(resolve,4000))]));
      } else if (!saved && response.status === 206 && req.headers.has('range') && SONG_PATHS.has(url.pathname)) {
        done(fillSongCopy(url,key));
      } else done();
      if (response.status < 500) return response;
    } catch (_) { done(); }
    if (!saved) {
      const late = await Promise.race([lookup,new Promise(resolve=>setTimeout(resolve,250))]);
      if (late && !req.headers.has('range')) return late;
      if (shell) return response || (await Promise.race([useCache(new URL('./offline.html',ROOT).href).catch(() => null),new Promise(resolve=>setTimeout(resolve,250))])) || Response.error();
      return response || Response.error();
    }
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
