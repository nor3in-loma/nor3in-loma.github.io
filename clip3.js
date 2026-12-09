/* كليب «عشانك إنت» — نفس سلوك كارت «سوا سوا»: تشغيل/إيقاف، شريط تقدم،
   ولو أي صوت تاني اشتغل في الصفحة ده بيقف لوحده. */
(function () {
  function t(s) {
    s = Math.floor(s || 0);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function bind(cfg) {
    var a = document.getElementById(cfg.audio),
      b = document.getElementById(cfg.play),
      f = document.getElementById(cfg.fill),
      bar = document.getElementById(cfg.bar),
      st = document.getElementById(cfg.stat);
    if (!a || !b) return null;

    var idle = cfg.idle || 'اضغط للتشغيل';

    function show() {
      if (!a.duration || !isFinite(a.duration)) {
        st.textContent = idle;
        return;
      }
      st.textContent = (a.paused && !a.currentTime) ? idle : t(a.currentTime) + ' / ' + t(a.duration);
    }

    function stopOthers() {
      document.querySelectorAll('audio,video').forEach(function (m) {
        if (m !== a && !m.paused) { try { m.pause(); } catch (e) {} }
      });
    }

    b.addEventListener('click', function () {
      if (a.paused) {
        stopOthers();
        var p = a.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        a.pause();
      }
    });

    a.addEventListener('play', function () { b.textContent = '\u275A\u275A'; show(); });
    a.addEventListener('pause', function () { b.textContent = '\u25B6'; show(); });
    a.addEventListener('ended', function () {
      b.textContent = '\u25B6';
      if (f) f.style.width = '0';
      try { a.currentTime = 0; } catch (e) {}
      show();
    });
    a.addEventListener('timeupdate', function () {
      if (f && a.duration) f.style.width = (a.currentTime / a.duration * 100) + '%';
      show();
    });
    a.addEventListener('loadedmetadata', show);

    if (bar) {
      bar.addEventListener('click', function (e) {
        var r = bar.getBoundingClientRect();
        if (!a.duration || !r.width) return;
        var pos = (1 - (e.clientX - r.left) / r.width) * a.duration;
        a.currentTime = Math.max(0, Math.min(a.duration, pos));
        show();
      });
    }

    document.addEventListener('play', function (e) {
      if (e.target !== a && !a.paused) { try { a.pause(); } catch (x) {} }
    }, true);

    show();
    return { audio: a, button: b };
  }

  window.initClipCard = bind;

  function boot(n) {
    if (document.getElementById('clip3Audio') && document.getElementById('clip3Play')) {
      bind({ audio: 'clip3Audio', play: 'clip3Play', fill: 'clip3Fill', bar: 'clip3Bar', stat: 'clip3Stat' });
      return;
    }
    if (n > 150) return;
    setTimeout(function () { boot(n + 1); }, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(0); });
  } else {
    boot(0);
  }
})();
