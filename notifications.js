// My Soulmate notification opt-in (chat UI). Dummy-data prep: subscribes via Web Push
// and registers the endpoint with the user's OWN session token. No privileged keys.
(function () {
  var VAPID_PUBLIC = 'BFB6xEptOj-fo7NcIvy7_DMKqztuPURnFfkmGxOH8C-Ziqm8ZNYcD71_dpVvjRAK3n9oyUXo0bog_rZGYXRlSJw';
  var SUPA = 'https://utujojbvhmrrqvgztirl.supabase.co';
  var KEY = 'sb_publishable_w6ZcWksA7Omlr__aM_pRVQ_LyxyFRLB';
  var WHO = { X: 'loma', O: 'nourhan' };
  var btn = null, getSess = null;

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
      var reg = await navigator.serviceWorker.ready;
      return !!(await reg.pushManager.getSubscription());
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
    if (!navigator.onLine) return flash('🔔 محتاجة نت');
    if (Notification.permission === 'denied') return flash('🔔 افتحيها من إعدادات المتصفح', 3500);
    var perm = await Notification.requestPermission();
    if (perm !== 'granted') return refresh();
    var sess = getSess && getSess();
    if (!sess || !sess.access_token) return flash('🔔 سجّلي دخول الأول');
    try {
      var reg = await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: b64urlToUint8(VAPID_PUBLIC),
      });
      var j = sub.toJSON();
      var headers = { apikey: KEY, authorization: 'Bearer ' + sess.access_token, 'content-type': 'application/json' };
      var body = JSON.stringify({ who: WHO[sess.who], endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
      var r = await fetch(SUPA + '/rest/v1/push_subscriptions', { method: 'POST', headers: headers, body: body });
      if (r.status === 409) {
        await fetch(SUPA + '/rest/v1/push_subscriptions?endpoint=eq.' + encodeURIComponent(j.endpoint), { method: 'DELETE', headers: headers });
        r = await fetch(SUPA + '/rest/v1/push_subscriptions', { method: 'POST', headers: headers, body: body });
      }
      if (!r.ok) throw new Error('register failed');
      setState('🔔 شغالة ✓', false, true);
    } catch (e) {
      flash('🔔 حصلت مشكلة، جرب تاني', 3000);
    }
  }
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
    }
    refresh();
    return btn;
  };
})();
