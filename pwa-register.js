// Update on load without interrupting a page that is opening or in use.
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(function (reg) {
      return reg.update();
    }).catch(function () {});
  });
})();
