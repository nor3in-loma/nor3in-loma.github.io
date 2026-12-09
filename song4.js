/* كارت «My Favourite Person» — بيستخدم نفس بندل clip3.js (window.initClipCard)
   عشان التشغيل/الإيقاف وشريط التقدم، ولو أي صوت تاني اشتغل ده بيقف لوحده. */
(function () {
  function boot(n) {
    if (window.initClipCard && document.getElementById('clip4Audio') && document.getElementById('clip4Play')) {
      window.initClipCard({ audio: 'clip4Audio', play: 'clip4Play', fill: 'clip4Fill', bar: 'clip4Bar', stat: 'clip4Stat' });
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
