// My Soulmate notification opt-in (chat UI). Dummy-data prep: subscribes via Web Push
// and registers the endpoint with the user's OWN session token. No privileged keys.
(function () {
  var VAPID_PUBLIC = 'BFB6xEptOj-fo7NcIvy7_DMKqztuPURnFfkmGxOH8C-Ziqm8ZNYcD71_dpVvjRAK3n9oyUXo0bog_rZGYXRlSJw';
  var SUPA = 'https://utujojbvhmrrqvgztirl.supabase.co';
  var KEY = 'sb_publishable_w6ZcWksA7Omlr__aM_pRVQ_LyxyFRLB';
  var WHO = { X: 'loma', O: 'nourhan' };
  var btn = null, getSess = null;
  var BIND = 'nlPushAccount';
  function sessionKey(s){return s&&WHO[s.who]&&s.cacheId?WHO[s.who]+':'+s.cacheId:null;}
  function sessionNow(){try{return JSON.parse(localStorage.getItem('nlSess')||'null')}catch(_){return null}}
  function binding(){try{return JSON.parse(localStorage.getItem(BIND)||'null')}catch(_){return null}}
  function locked(fn){return navigator.locks?navigator.locks.request('nl-push-subscription',fn):Promise.resolve().then(fn);}
  async function activeSubscription(){
    var reg=await navigator.serviceWorker.getRegistration();
    return reg?reg.pushManager.getSubscription():null;
  }
  async function unbind(key){
    var bound=binding();
    if(key&&bound&&bound.key!==key)return;
    try{localStorage.removeItem(BIND)}catch(_){}
    var sub=await activeSubscription();
    if(sub)await sub.unsubscribe();
  }
  window.nlReleasePush=function(oldSess){
    if(!supported())return Promise.resolve();
    return locked(function(){return unbind(sessionKey(oldSess))}).catch(function(){});
  };

  function supported() {
    return 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator;
  }
  function narrow(){ try { return matchMedia('(max-width: 420px)').matches; } catch (e) { return false; } }
  var BELL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2.5px"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  function setState(text, disabled, on) {
    if (!btn) return;
    btn.setAttribute('aria-label', text);
    var label = text.replace(/^[^ ]+ /, '');
    btn.innerHTML = narrow() ? (BELL + (on ? '<b style="font-size:11px">✓</b>' : (disabled ? '<b style="font-size:11px">✕</b>' : ''))) : (BELL + ' ' + label);
    btn.disabled = !!disabled;
    btn.style.opacity = disabled ? '.55' : '1';
    btn.dataset.on = on ? '1' : '';
  }
  function flash(text, ms) {
    setState(text, true);
    setTimeout(refresh, ms || 2500);
  }
  async function subscribed() {
    try {
      var key=sessionKey(sessionNow()), bound=binding();
      if (!key||!bound||bound.key!==key) return false;
      var sub=await activeSubscription();
      return !!sub && sub.endpoint===bound.endpoint;
    } catch (e) { return false; }
  }
  async function refresh() {
    if (!btn || !supported()) return;
    if (!navigator.onLine) return setState('🔔 محتاجة نت', true);
    var p = Notification.permission;
    if (p === 'granted' && (await subscribed())) return setState('🔔 شغالة ✓', false, true);
    if (p === 'granted') return setState('🔔 فعّلي الإشعارات', false);
    if (p === 'denied') return setState('🔔 مقفولة من المتصفح', false);
    setState('🔔 فعّلي الإشعارات', false);
  }
  function b64urlToUint8(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    var pad = (4 - (s.length % 4)) % 4;
    var raw = atob(s + '='.repeat(pad));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  async function enable() {
    if (!navigator.onLine) {flash('🔔 محتاجة نت');return false;}
    if (Notification.permission === 'denied') {flash('🔔 افتحها من إعدادات المتصفح',3500);return false;}
    var perm = await Notification.requestPermission();
    if (perm !== 'granted') {await refresh();return false;}
    var sess=getSess&&getSess(), key=sessionKey(sess);
    if (!key||!sess.access_token) {flash('🔔 سجّل دخول الأول');return false;}
    try {
      await locked(async function(){
        if(sessionKey(sessionNow())!==key)throw new Error('session changed');
        if(await subscribed())return;
        var old=await activeSubscription();if(old)await unbind(null);
        var reg=await navigator.serviceWorker.ready;
        var sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64urlToUint8(VAPID_PUBLIC)});
        try {
          var j=sub.toJSON();
          var headers={apikey:KEY,authorization:'Bearer '+sess.access_token,'content-type':'application/json'};
          var body=JSON.stringify({who:WHO[sess.who],endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth});
          var r=await fetch(SUPA+'/rest/v1/push_subscriptions',{method:'POST',headers:headers,body:body,signal:AbortSignal.timeout(10000)});
          if(!r.ok||sessionKey(sessionNow())!==key)throw new Error('registration failed or session changed');
          localStorage.setItem(BIND,JSON.stringify({key:key,endpoint:j.endpoint}));
        }catch(e){await sub.unsubscribe();throw e;}
      });
      await refresh();return true;
    } catch (e) { flash('🔔 حصلت مشكلة، جرب تاني', 3000);return false; }
  }
  async function showFirstPrompt() {
    if(!supported()||!navigator.onLine||Notification.permission==='denied')return;
    var s=sessionNow(), who=s&&WHO[s.who], key=sessionKey(s), seen='nlNotificationIntro_v1_'+who;
    if(!who||!key||!document.body.classList.contains('nlRev')||document.querySelector('dialog[open],#nlGate,#nlPushIntro'))return;
    try{if(localStorage.getItem(seen)||await subscribed()||sessionKey(sessionNow())!==key)return}catch(_){}
    if(!document.body.classList.contains('nlRev')||document.querySelector('dialog[open],#nlGate,#nlPushIntro'))return;
    var d=document.createElement('dialog');d.id='nlPushIntro';d.dir='rtl';d.setAttribute('aria-labelledby','nlPushIntroTitle');
    d.innerHTML='<style>#nlPushIntro{color:#fff;background:#241440;border:1px solid #8956ab;border-radius:24px;padding:24px;max-width:min(348px,calc(100vw - 28px));box-sizing:border-box;text-align:center;font-family:inherit}#nlPushIntro::backdrop{background:#110a22cd}#nlPushIntro h2{font-size:21px;margin:10px 0}#nlPushIntro p{font-size:15px;line-height:1.7;color:#eee0f6}#nlPushIntro button{font:inherit;padding:12px 15px;border-radius:13px;border:0;width:100%;cursor:pointer}#nlPushEnable{font-weight:bold!important;background:linear-gradient(135deg,#fb72b6,#9b5af5);color:#1a092b}#nlPushLater{background:transparent;color:#ead9f8;margin-top:6px}</style><div aria-hidden="true" style="font-size:30px">🔔</div><h2 id="nlPushIntroTitle">تفعّل الإشعارات؟</h2><p>يوصلك تنبيه للرسائل ومواقيت الصلاة والورد والأذكار، حتى لو التطبيق مقفول.</p><button type="button" id="nlPushEnable">فعّل الإشعارات</button><button type="button" id="nlPushLater">مش دلوقتي</button><p id="nlPushIntroStatus" role="status" style="margin:4px 0 0"></p>';
    function remember(){try{localStorage.setItem(seen,'1')}catch(_){}d.close();d.remove()}
    d.addEventListener('cancel',function(e){e.preventDefault();remember()});
    d.querySelector('#nlPushLater').onclick=remember;
    d.querySelector('#nlPushEnable').onclick=async function(){
      if(sessionKey(sessionNow())!==key){d.close();d.remove();return;}
      var btn=this;btn.disabled=true;var status=d.querySelector('#nlPushIntroStatus');status.textContent='';
      if(await enable()){remember();return;}
      if(Notification.permission==='denied'){remember();return;}
      status.textContent='الإشعارات لسه متفعّلتش. جرّب تاني أو فعّلها من الجرس في الشات.';btn.disabled=false;
    };
    document.body.appendChild(d);d.showModal();
  }
  var waitTimer=0;
  function scheduleIntro(){clearTimeout(waitTimer);waitTimer=setTimeout(showFirstPrompt,600);}
  window.addEventListener('online',scheduleIntro);
  window.addEventListener('pageshow',scheduleIntro);
  document.addEventListener('close',scheduleIntro,true);
  window.nlOfferPush=scheduleIntro;
  window.nlNotifyButton = function (sessGetter) {
    if (!supported()) return null;
    getSess = sessGetter;
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'nlNotify';
      btn.setAttribute('style', 'margin-inline-start:auto;background:rgba(255,255,255,.14);border:0;color:#fff;border-radius:999px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap');
      btn.addEventListener('click', enable);
      window.addEventListener('online', refresh);
      window.addEventListener('offline', refresh);
      window.addEventListener('storage',function(e){if(e.key==='nlSess'||e.key===null){var x=binding();if(x&&x.key!==sessionKey(sessionNow()))locked(function(){return unbind(x.key)}).finally(refresh);else refresh();}});
      var x=binding();if(x&&x.key!==sessionKey(sessionNow()))locked(function(){return unbind(x.key)}).catch(function(){});
    }
    refresh();
    return btn;
  };
})();
