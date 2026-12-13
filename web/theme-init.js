// Victorious Framework: apply the saved theme before first paint to avoid a flash.
// There is no light theme: a stored "light" (older editions) means "dim", and "auto" never resolves to white.
(function () {
  var pref = 'auto';
  try { pref = localStorage.getItem('victorious-theme') || 'auto'; } catch (e) { /* default */ }
  if (pref === 'light') pref = 'dim';
  var theme = pref;
  if (pref !== 'dim' && pref !== 'dark') theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'dim' : 'dark';
  document.documentElement.dataset.theme = theme;
  // Reading comfort: text size and line spacing (see reading.mjs).
  var r = {};
  try { r = JSON.parse(localStorage.getItem('victorious-reading') || '{}') || {}; } catch (e) { r = {}; }
  document.documentElement.dataset.text = ['large', 'larger', 'largest'].indexOf(r.text) >= 0 ? r.text : 'normal';
  document.documentElement.dataset.spacing = ['relaxed', 'loose'].indexOf(r.spacing) >= 0 ? r.spacing : 'normal';
})();
