// Victorious Framework: apply the saved theme before first paint to avoid a dark flash.
(function () {
  var pref = 'auto';
  try { pref = localStorage.getItem('victorious-theme') || 'auto'; } catch (e) { /* default */ }
  var light = pref === 'light' || (pref === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
})();
