// Offline site assets only. Authenticated requests are never handled here.
const VERSION = 'mysoulmate-v14';
const CORE = ["./0dd1a6b4b1-D30apH1C.woff2", "./20a50d5d25-w9exIk9i.woff2", "./4d199ea9c3-DsYZho2f.woff2", "./93eb798906-CJWMIGCx.woff2", "./UthmanTN1.woff2", "./UthmanicHafs.woff2", "./a0-BYCRxxN7.jpg", "./a2-CYfbcqKP.jpg", "./a3-BGu9ZNu_.jpg", "./amiri-quran-ar.woff2", "./apple-touch-icon.png", "./ayah-intro.mp3", "./clip.js", "./clip2.js", "./clip3.js", "./dua.m4a", "./e063772311-PfPtmrPZ.woff2", "./efb771b9d0-wRcqfVJx.woff2", "./hifz-app.js", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./index-CsBx0-Oc.js", "./index-m_i9g0Hi.css", "./index.html", "./in-app-reminders.js", "./jealousy-meter.js", "./ludo-sfx.js", "./ludo.css", "./ludo.js", "./manifest.webmanifest", "./media/537c53527026.woff2", "./media/68549ff9a1d7.jpg", "./media/714d40cf07db.woff2", "./media/8a96261caf02.jpg", "./media/99c49121cf1c.woff2", "./media/b5b1e48d05ec.woff2", "./media/caa2f572bcbb.woff2", "./media/e1b6a4913e07.jpg", "./media/emoji-point-light.svg", "./media/f226ba8b3008.mp4", "./media/f710f17b0994.woff2", "./media/fb9748d370c0.woff2", "./mqtt.min.js", "./mushaf.css", "./noautoplay.js", "./notifications.js", "./offline.html", "./pwa-register.js", "./quran-rnxPVaV1.js", "./song-Ce9rY80h.mp4", "./song3.m4a", "./song4.js", "./speech2.m4a", "./speech3.m4a"];
const STATIC = new Set(CORE.map(p => new URL(p, self.registration.scope).pathname));
const SHELL = new URL('./index.html', self.registration.scope);
const ROOT = new URL('./', self.registration.scope);

// A slow or captive connection must not hold the cached app open indefinitely.
const FALLBACK_VERSIONS = ['mysoulmate-v13','mysoulmate-v12','mysoulmate-v11','mysoulmate-v10','mysoulmate-v9','mysoulmate-v8','mysoulmate-v7','mysoulmate-v6'];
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
  for (const cacheName of FALLBACK_VERSIONS) {
    const old = await caches.match(key, {cacheName});
    if (old) return old;
  }
}
const NL_SB='https://utujojbvhmrrqvgztirl.supabase.co';
const NL_KEY="sb_publishable_w6ZcWksA7Omlr__aM_pRVQ_LyxyFRLB"
let nlSbToken=null;
// iOS can kill this worker at any time; the token must survive a restart.
function nlTokDb(){return new Promise((res,rej)=>{const q=indexedDB.open('nl-hls',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
async function nlTokSet(t){try{const db=await nlTokDb();await new Promise((res,rej)=>{const x=db.transaction('kv','readwrite');x.objectStore('kv').put(t,'tok');x.oncomplete=res;x.onerror=()=>rej(x.error);});db.close();}catch(_){}}
async function nlTokGet(){try{const db=await nlTokDb();const v=await new Promise((res,rej)=>{const x=db.transaction('kv','readonly').objectStore('kv').get('tok');x.onsuccess=()=>res(x.result||null);x.onerror=()=>rej(x.error);});db.close();return v;}catch(_){return null;}}
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SB-TOKEN'){nlSbToken=e.data.token||null;if(nlSbToken)nlTokSet(nlSbToken);}});
async function nlHlsProxy(rel){
  if(!nlSbToken)nlSbToken=await nlTokGet();
  if(!nlSbToken)return new Response('sign in required',{status:401});
  const H={'apikey':NL_KEY,'Authorization':'Bearer '+nlSbToken};
  const base=NL_SB+'/storage/v1/object/authenticated/gallery-media/'+rel.split('/').map(encodeURIComponent).join('/');
  if(rel.endsWith('.m3u8')){
    const r=await fetch(base,{headers:H,cache:'no-store'});
    if(!r.ok)return new Response('upstream '+r.status,{status:r.status});
    const text=await r.text();
    const out=text.split('\n').map(l=>{const t=l.trim();return (!t||t.startsWith('#'))?l:('/hls/'+t);}).join('\n');
    return new Response(out,{headers:{'content-type':'application/vnd.apple.mpegurl','cache-control':'no-store'}});
  }
  const r=await fetch(base,{headers:H,cache:'no-store'});
  return new Response(r.body,{status:r.status,headers:{'content-type':'video/mp2t','cache-control':'no-store'}});
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(VERSION);
      // Do not let a single optional asset or a weak connection prevent activation.
      await Promise.all(CORE.map(async path => {
        try {
          const req = new Request(path,{cache:'reload'});
          const r = await requestWithin(req,4000);
          if (r.ok && !r.redirected) await Promise.race([cache.put(req,r),new Promise(resolve=>setTimeout(resolve,5000))]);
        } catch (_) {}
      }));
    } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mysoulmate-') && k !== VERSION && !FALLBACK_VERSIONS.includes(k) && !k.startsWith('mysoulmate-chat-session-')).map(k => caches.delete(k))))
    .catch(() => {}).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || req.headers.has('Authorization')) return;
  // Protected HLS proxy: playlist + segments from the private gallery-media bucket,
  // authorized with the signed-in site user's token (handed over via postMessage).
  if (url.pathname.startsWith('/hls/')) { e.respondWith(nlHlsProxy(url.pathname.slice(5))); return; }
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
      response = await requestWithin(req,saved ? 2300 : 12000,shell || (saved && !req.headers.has('range') && /\.(js|css)$/.test(url.pathname)));
      if (response.status === 200 && !response.redirected && !req.headers.has('range')) {
        const copy = response.clone();
        const store = caches.open(VERSION).then(c => c.put(key,copy)).catch(() => {});
        done(Promise.race([store,new Promise(resolve => setTimeout(resolve,4000))]));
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
