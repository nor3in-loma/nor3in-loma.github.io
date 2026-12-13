// Scoped gallery test worker - controls ONLY /hls-test/hls/* requests.
const NL_SB='https://utujojbvhmrrqvgztirl.supabase.co';
const NL_KEY="sb_publishable_w6ZcWksA7Omlr__aM_pRVQ_LyxyFRLB"
let nlSbToken=null;
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SB-TOKEN')nlSbToken=e.data.token||null;});
async function nlHlsProxy(rel){
  if(!nlSbToken)return new Response('sign in required',{status:401});
  const H={'apikey':NL_KEY,'Authorization':'Bearer '+nlSbToken};
  const base=NL_SB+'/storage/v1/object/authenticated/gallery-media/'+rel.split('/').map(encodeURIComponent).join('/');
  if(rel.endsWith('.m3u8')){
    const r=await fetch(base,{headers:H,cache:'no-store'});
    if(!r.ok)return new Response('upstream '+r.status,{status:r.status});
    const text=await r.text();
    // Segment lines stay relative: they resolve against this playlist's /hls-test/hls/ URL,
    // which is exactly the prefix this scoped worker intercepts.
    return new Response(text,{headers:{'content-type':'application/vnd.apple.mpegurl','cache-control':'no-store'}});
  }
  const r=await fetch(base,{headers:H,cache:'no-store'});
  return new Response(r.body,{status:r.status,headers:{'content-type':'video/mp2t','cache-control':'no-store'}});
}
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  if(u.pathname.startsWith('/hls-test/hls/'))e.respondWith(nlHlsProxy(u.pathname.slice(14)));
});
// Self-clean: if this worker's script is gone (test removed), unregister.
self.addEventListener('activate',e=>{e.waitUntil((async()=>{try{const r=await fetch(self.location.href,{cache:'no-store'});if(r.status===404)await self.registration.unregister();}catch(_){}})());});
