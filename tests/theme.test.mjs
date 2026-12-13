// Victorious Framework: the dark neon theme. No browser needed: reads web/app.css and the Android resources directly.
// Run: node --test tests/theme.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { normalizePreference, resolveTheme, nextPreference, ORDER, THEME_COLOR } from '../web/theme.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(join(root, rel), 'utf8');
const css = read('web/app.css');

// ---- CSS helpers -------------------------------------------------------------------------
function block(selector) {
  const start = css.indexOf(selector + '{');
  assert.ok(start >= 0, 'missing ' + selector);
  return css.slice(start + selector.length + 1, css.indexOf('}', start));
}
function vars(selector) {
  const out = {};
  for (const m of block(selector).matchAll(/--([\w-]+):([^;]+)/g)) out[m[1]] = m[2].trim();
  return out;
}
const hex = v => { assert.match(v, /^#[0-9A-Fa-f]{6}$/, 'not a 6-digit hex colour: ' + v); return v.toUpperCase(); };
function lum(h) {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const THEMES = { dark: vars(':root'), dim: vars(':root[data-theme=dim]') };
const resolveVar = (theme, name) => {
  let v = THEMES[theme][name];
  const ref = v?.match(/^var\(--([\w-]+)\)$/);
  return ref ? resolveVar(theme, ref[1]) : v;
};
const colour = (theme, name) => hex(resolveVar(theme, name));

const SURFACES = ['bg', 'panel', 'panel2', 'raised', 'inset', 'tint', 'info', 'sidebar', 'warn-bg'];
const HERO = ['hero-a', 'hero-b', 'hero-c'];

// ---- the palette ---------------------------------------------------------------------------
test('dark theme uses the fleet neon palette', () => {
  assert.equal(colour('dark', 'bg'), '#0B0F1A');
  assert.equal(colour('dark', 'accent'), '#00E5FF');
  assert.equal(colour('dark', 'magenta'), '#FF2BD6');
  assert.equal(colour('dark', 'cyan'), '#00E5FF');
  assert.equal(colour('dark', 'hero-c'), '#0B0F1A');
});

test('there is no light theme and no white surface anywhere', () => {
  assert.ok(!/data-theme=light/.test(css), 'the light theme selector is gone');
  assert.ok(/:root\[data-theme=dim\]/.test(css), 'the dim variant exists');
  for (const theme of Object.keys(THEMES)) {
    for (const name of [...SURFACES, ...HERO, 'avatar']) {
      const l = lum(colour(theme, name));
      assert.ok(l < 0.06, theme + ' --' + name + ' is too bright for a dark theme (relative luminance ' + l.toFixed(3) + ')');
    }
    assert.match(block(theme === 'dark' ? ':root' : ':root[data-theme=dim]'), /color-scheme:dark/, theme + ' declares a dark colour scheme');
  }
});

test('white (#fff) appears only inside the print stylesheet', () => {
  const printAt = css.indexOf('@media print');
  assert.ok(printAt > 0, 'print block exists');
  const outsidePrint = css.slice(0, printAt) + css.slice(css.indexOf('}}', printAt) + 2);
  assert.ok(!/#fff(fff)?\b|\bwhite\b(?!-)/i.test(outsidePrint.replace(/\/\*[\s\S]*?\*\//g, '')), 'no white outside @media print');
  assert.match(css.slice(printAt), /background:#fff/, 'print stays on white paper (documented exception)');
});

// ---- WCAG AA text contrast (4.5:1) -----------------------------------------------------------
for (const theme of Object.keys(THEMES)) {
  test(theme + ' theme: text meets WCAG AA contrast on every surface', () => {
    const bad = [];
    for (const fg of ['text', 'muted', 'accent', 'cyan', 'magenta', 'text-strong', 'text-body', 'text-soft', 'code']) {
      for (const bg of SURFACES) {
        const r = contrast(colour(theme, fg), colour(theme, bg));
        if (r < 4.5) bad.push('--' + fg + ' on --' + bg + ' = ' + r.toFixed(2));
      }
    }
    for (const fg of ['text-soft', 'text-strong']) for (const bg of HERO) {
      const r = contrast(colour(theme, fg), colour(theme, bg));
      if (r < 4.5) bad.push('--' + fg + ' on --' + bg + ' = ' + r.toFixed(2));
    }
    for (const bg of ['bg', 'panel', 'sidebar', 'raised', 'inset', ...HERO]) {
      const r = contrast(colour(theme, 'faint'), colour(theme, bg));
      if (r < 4.5) bad.push('--faint on --' + bg + ' = ' + r.toFixed(2));
    }
    for (const [fg, bg] of [['danger-fg', 'danger-bg'], ['text', 'danger-bg'], ['magenta', 'danger-bg'], ['on-accent', 'accent']]) {
      const r = contrast(colour(theme, fg), colour(theme, bg));
      if (r < 4.5) bad.push('--' + fg + ' on --' + bg + ' = ' + r.toFixed(2));
    }
    assert.deepEqual(bad, []);
  });
}

// ---- preference logic ------------------------------------------------------------------------
test('the toggle cycles auto, dim, dark and a stored light value maps to dim', () => {
  assert.deepEqual(ORDER, ['auto', 'dim', 'dark']);
  assert.equal(nextPreference('auto'), 'dim');
  assert.equal(nextPreference('dim'), 'dark');
  assert.equal(nextPreference('dark'), 'auto');
  assert.equal(normalizePreference('light'), 'dim');
  assert.equal(nextPreference('light'), 'dark');
  assert.equal(normalizePreference('nonsense'), 'auto');
  assert.equal(normalizePreference(null), 'auto');
});

test('auto never resolves to a light theme', () => {
  for (const pref of [undefined, null, 'auto', 'light', 'dim', 'dark', 'x']) {
    for (const osLight of [true, false]) {
      assert.ok(['dim', 'dark'].includes(resolveTheme(pref, osLight)), String(pref) + '/' + osLight);
    }
  }
  assert.equal(resolveTheme('auto', true), 'dim');
  assert.equal(resolveTheme('auto', false), 'dark');
  assert.equal(resolveTheme('light', false), 'dim');
  assert.equal(THEME_COLOR.dark, '#0B0F1A');
});

test('theme-init.js (runs before first paint) applies the same rules', () => {
  const run = (stored, osLight) => {
    const document = { documentElement: { dataset: {} } };
    const window = { matchMedia: () => ({ matches: osLight }) };
    const localStorage = { getItem: () => stored };
    vm.runInNewContext(read('web/theme-init.js'), { document, window, localStorage });
    return document.documentElement.dataset.theme;
  };
  assert.equal(run('light', false), 'dim');
  assert.equal(run('light', true), 'dim');
  assert.equal(run(null, true), 'dim');
  assert.equal(run(null, false), 'dark');
  assert.equal(run('auto', true), 'dim');
  assert.equal(run('dim', false), 'dim');
  assert.equal(run('dark', true), 'dark');
});

test('the page theme-color meta tag is the neon background', () => {
  assert.match(read('web/index.html'), /<meta name="theme-color" content="#0B0F1A">/);
});

// ---- Android shell ---------------------------------------------------------------------------
test('Android window and theme colours are dark in every mode', () => {
  for (const dir of ['values', 'values-night']) {
    assert.match(read('android/app/src/main/res/' + dir + '/colors.xml'), /<color name="window_bg">#0B0F1A<\/color>/, dir);
    const themes = read('android/app/src/main/res/' + dir + '/themes.xml');
    assert.ok(!/Light/.test(themes), dir + ' theme must not use a Light parent');
    assert.ok(!/windowLightStatusBar/.test(themes), dir + ' must not request light status bar icons');
    assert.match(themes, /Theme\.DeviceDefault\.NoActionBar/);
  }
  const activity = read('android/app/src/main/java/framework/victorious/networking/MainActivity.kt');
  assert.ok(!/F3F6FA|0C1420/i.test(activity), 'no old light or teal-navy colour left in MainActivity');
  assert.match(activity, /0xFF0B0F1A/);
});
