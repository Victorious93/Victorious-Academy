// Victorious Framework: dark theme preference. There is no light theme: "auto" follows the operating system but never shows white.
//   auto = dark, or the softer dim variant when the operating system asks for a light appearance
//   dim  = softer dark variant
//   dark = the neon default (#0B0F1A background, #00E5FF and #FF2BD6 accents)
// A preference saved by an older edition as "light" is read as "dim".
const KEY = 'victorious-theme';
export const ORDER = ['auto', 'dim', 'dark'];
export const LABEL = { auto: 'Theme: Auto', dim: 'Theme: Dim', dark: 'Theme: Dark' };
export const THEME_COLOR = { dim: '#151C2E', dark: '#0B0F1A' };

/** Maps any stored value to a current preference: "light" becomes "dim"; anything unknown becomes "auto". */
export function normalizePreference(value) {
  if (value === 'light') return 'dim';
  return ORDER.includes(value) ? value : 'auto';
}

/** The theme that is painted. Never "light". osPrefersLight only changes what "auto" picks (dim instead of dark). */
export function resolveTheme(pref, osPrefersLight) {
  const p = normalizePreference(pref);
  if (p === 'auto') return osPrefersLight ? 'dim' : 'dark';
  return p;
}

export function nextPreference(pref) {
  return ORDER[(ORDER.indexOf(normalizePreference(pref)) + 1) % ORDER.length];
}

const osPrefersLight = () => window.matchMedia('(prefers-color-scheme: light)').matches;

export function currentPreference() {
  try { return normalizePreference(localStorage.getItem(KEY)); } catch { return 'auto'; }
}

export function applyTheme(pref) {
  const theme = resolveTheme(pref, osPrefersLight());
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME_COLOR[theme]);
  try { window.AndroidCourse?.setTheme?.(theme); } catch { /* not running inside the Android app */ }
}

export function initThemeToggle(button) {
  let pref = currentPreference();
  try { if (localStorage.getItem(KEY) === 'light') localStorage.setItem(KEY, pref); } catch { /* nothing to migrate */ }
  const paint = () => { button.textContent = LABEL[pref]; button.setAttribute('aria-label', `${LABEL[pref]}. Activate to change.`); applyTheme(pref); };
  button.addEventListener('click', () => {
    pref = nextPreference(pref);
    try { localStorage.setItem(KEY, pref); } catch { /* preference simply is not remembered */ }
    paint();
  });
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (pref === 'auto') applyTheme(pref); });
  paint();
}
