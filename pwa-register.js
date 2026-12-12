// Registers the My Soulmate service worker, checks for a new release on every
// open, and reloads once when the new release takes control.
(function () {
  if (!('serviceWorker' in navigator)) return;
  var hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.update();
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) return;
      hadController = false;
      location.reload();
    });
  });
})();
