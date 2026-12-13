// Victorious Framework: apply the saved theme before first paint to avoid a flash.
// There is no light theme: a stored "light" (older editions) means "dim", and "auto" never resolves to white.
(function () {
  var pref = 'auto';
  try { pref = localStorage.getItem('victorious-theme') || 'auto'; } catch (e) { /* default */ }
  if (pref === 'light') pref = 'dim';
  var theme = pref;
  if (pref !== 'dim' && pref !== 'dark') theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'dim' : 'dark';
  document.documentElement.dataset.theme = theme;
})();
