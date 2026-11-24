// Victorious Framework: light/dark theme preference (auto follows the operating system).
const KEY = 'victorious-theme';
const ORDER = ['auto', 'light', 'dark'];
const LABEL = { auto: 'Theme: Auto', light: 'Theme: Light', dark: 'Theme: Dark' };
const media = window.matchMedia('(prefers-color-scheme: light)');

export function currentPreference() {
  try { const v = localStorage.getItem(KEY); return ORDER.includes(v) ? v : 'auto'; } catch { return 'auto'; }
}

export function resolve(pref) {
  return pref === 'auto' ? (media.matches ? 'light' : 'dark') : pref;
}

export function applyTheme(pref) {
  const theme = resolve(pref);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#f3f6fa' : '#0c1420');
  try { window.AndroidCourse?.setTheme?.(theme); } catch { /* not running inside the Android app */ }
}

export function initThemeToggle(button) {
  let pref = currentPreference();
  const paint = () => { button.textContent = LABEL[pref]; button.setAttribute('aria-label', `${LABEL[pref]}. Activate to change.`); applyTheme(pref); };
  button.addEventListener('click', () => {
    pref = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
    try { localStorage.setItem(KEY, pref); } catch { /* preference simply is not remembered */ }
    paint();
  });
  media.addEventListener('change', () => { if (pref === 'auto') applyTheme(pref); });
  paint();
}
