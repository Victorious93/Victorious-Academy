// Victorious Framework: accessibility checks (reading settings, accent contrast, version labels).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sanitizeReading, nextValue, TEXT_SIZES, SPACINGS, loadReading } from '../web/reading.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const css = read('web/app.css');
const block = sel => css.match(new RegExp(sel.replace(/[[\]()]/g, '\\$&') + '\\{([^}]*)\\}'))[1];
const vars = sel => Object.fromEntries([...block(sel).matchAll(/--([\w-]+):([^;]+)/g)].map(m => [m[1], m[2].trim()]));
const THEMES = { dark: vars(':root'), dim: vars(':root[data-theme=dim]') };
const res = (t, n) => { const v = THEMES[t][n]; const r = v.match(/^var\(--([\w-]+)\)$/); return r ? res(t, r[1]) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

test('fleet colours stay: #0B0F1A background, #00E5FF and #FF2BD6 accents', () => {
  assert.equal(THEMES.dark.bg.toUpperCase(), '#0B0F1A');
  assert.equal(THEMES.dark.accent.toUpperCase(), '#00E5FF');
  assert.equal(THEMES.dark.magenta.toUpperCase(), '#FF2BD6');
});

for (const t of ['dark', 'dim']) test(t + ': accent and magenta text and button labels meet WCAG AA (4.5:1)', () => {
  for (const fg of ['accent', 'magenta', 'code']) for (const bg of ['bg', 'panel', 'panel2', 'raised', 'sidebar']) {
    const r = ratio(res(t, fg), res(t, bg));
    assert.ok(r >= 4.5, t + ' ' + fg + ' on ' + bg + ' is ' + r.toFixed(2));
  }
  assert.ok(ratio(res(t, 'on-accent'), res(t, 'accent')) >= 4.5, 'button label on accent');
  for (const bg of ['bg', 'panel']) assert.ok(ratio(res(t, 'line-hover'), res(t, bg)) >= 3, t + ' focus/hover line on ' + bg + ' meets 3:1 for UI components');
});

test('reading settings sanitise and cycle', () => {
  assert.deepEqual(sanitizeReading(null), { text: 'normal', spacing: 'normal' });
  assert.deepEqual(sanitizeReading({ text: 'huge', spacing: 'loose' }), { text: 'normal', spacing: 'loose' });
  assert.equal(nextValue(TEXT_SIZES, 'largest'), 'normal');
  assert.equal(nextValue(SPACINGS, 'normal'), 'relaxed');
  const store = { getItem: () => '{"text":"larger","spacing":"relaxed"}' };
  assert.deepEqual(loadReading(store), { text: 'larger', spacing: 'relaxed' });
  assert.deepEqual(loadReading({ getItem: () => '{bad' }), { text: 'normal', spacing: 'normal' });
});

test('every text size and spacing has CSS, and theme-init applies them before first paint', () => {
  for (const [k] of TEXT_SIZES.slice(1)) assert.match(css, new RegExp(':root\\[data-text=' + k + '\\] main'));
  for (const [k] of SPACINGS.slice(1)) assert.match(css, new RegExp(':root\\[data-spacing=' + k + '\\] main'));
  const init = read('web/theme-init.js');
  assert.match(init, /victorious-reading/);
  assert.match(init, /dataset\.text/);
  assert.match(init, /dataset\.spacing/);
});

test('version is 2.10.0 (version code 12) everywhere it is shown', () => {
  const gradle = read('android/app/build.gradle.kts');
  assert.match(gradle, /versionCode = 12/);
  assert.match(gradle, /versionName = "2\.10\.0"/);
  assert.equal(JSON.parse(read('package.json')).version, '2.10.0');
  assert.match(read('web/index.html'), /EDITION 2\.10\.0/);
  assert.doesNotMatch(read('web/index.html'), /2\.[2-9]\.0/);
});
