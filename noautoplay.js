/* حماية الصوت: مفيش أي صوت بيشتغل لوحده.
   1) قبل الدخول (شاشة الباسورد) أي تشغيل بيتلغي فورًا.
   2) أي صوت يبدأ من غير لمسة من المستخدم بيتوقف.
   بعد الدخول كل حاجة زي ما هي: الكروت والأزرار بتشتغل باللمس بس. */
(function () {
  function gateUp() {
    if (document.getElementById('nlGate')) return true;
    var l = document.getElementById('lock');
    if (l && l.classList.contains('on')) return true;
    return false;
  }
  function stop(m) {
    try { if (!m.paused) m.pause(); } catch (e) {}
    try { m.currentTime = 0; } catch (e) {}
  }
  var proto = window.HTMLMediaElement && HTMLMediaElement.prototype;
  var origPlay = proto && proto.play;
  if (origPlay) {
    proto.play = function () {
      if (gateUp()) { stop(this); return Promise.resolve(); }
      return origPlay.apply(this, arguments);
    };
  }
  document.addEventListener('play', function (e) {
    var m = e.target;
    if (m && m.tagName && (m.tagName === 'AUDIO' || m.tagName === 'VIDEO') && gateUp()) stop(m);
  }, true);
  var iv = setInterval(function () {
    if (gateUp()) {
      var list = document.querySelectorAll('audio,video');
      for (var i = 0; i < list.length; i++) if (!list[i].paused) stop(list[i]);
    } else if (document.body && document.body.classList.contains('nlRev')) {
      clearInterval(iv);
    }
  }, 800);
})();
