// Victorious Academy launcher icon generator (Victorious Framework).
//   node scripts/icon/generate-icon.mjs build     -> vector drawables (no deps); PNGs + previews if @resvg/resvg-js is installed
//   npm install --no-save @resvg/resvg-js         -> needed only for the PNGs and preview sheets
// One shape list per concept -> SVG (for previews) and Android VectorDrawable XML (for the app),
// so the previews and the shipped icon come from the same geometry.
import fs from 'node:fs';
import path from 'node:path';

export const SCALE = { A: 0.8, B: 0.82, C: 0.8 };
const C = { bg: '#0B0F1A', cyan: '#00E5FF', mag: '#FF2BD6', ink: '#0B0F1A', panel: '#111A2E', white: '#FFFFFF', ice: '#D9FBFF' };

const circ = (cx, cy, r) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z`;
const line = (pts) => 'M' + pts.map((p) => p.join(',')).join('L');

// Neon glow faked with wide, faint strokes under the main stroke (works in VectorDrawable).
function glowStroke(d, color, w, extra = {}) {
  return [
    { d, stroke: color, sw: w + 7, sa: 0.10, ...extra, glow: true },
    { d, stroke: color, sw: w + 3.5, sa: 0.22, ...extra, glow: true },
    { d, stroke: color, sw: w, ...extra },
  ];
}
function glowFill(d, color, grow, base = {}) {
  // grow = list of {d, a}: larger copies of the shape at low alpha
  return [...grow.map((g) => ({ d: g.d, fill: color, fa: g.a, glow: true })), { d, fill: color, ...base }];
}
function node(cx, cy, r, ring, core, ringW = 3) {
  return [
    { d: circ(cx, cy, r + 4.5), fill: ring, fa: 0.10, glow: true },
    { d: circ(cx, cy, r + 2.2), fill: ring, fa: 0.22, glow: true },
    { d: circ(cx, cy, r), fill: ring },
    { d: circ(cx, cy, r - ringW), fill: core, mono: 'cut' },
  ];
}

// ---------- Concept A: Network V ----------
function conceptA() {
  const L = [31, 32], R = [77, 32], H = [54, 77];
  const s = [];
  s.push(...glowStroke(line([L, H, R]), C.cyan, 8, { cap: 'round', join: 'round' }));
  // side branches: two small leaf nodes per arm, like a topology
  const bl = [[40.5, 52.5], [26, 52]], br = [[67.5, 52.5], [82, 52]];
  s.push({ d: line(bl), stroke: C.cyan, sw: 3.5, cap: 'round' });
  s.push({ d: line(br), stroke: C.cyan, sw: 3.5, cap: 'round' });
  s.push(...node(26, 52, 4.2, C.cyan, C.panel, 2.2));
  s.push(...node(82, 52, 4.2, C.cyan, C.panel, 2.2));
  s.push(...node(L[0], L[1], 7, C.cyan, C.panel));
  s.push(...node(R[0], R[1], 7, C.cyan, C.panel));
  s.push(...node(H[0], H[1], 8.5, C.mag, C.mag));
  s.push({ d: circ(H[0], H[1], 3), fill: C.white, mono: 'cut' });
  return s;
}

// ---------- Concept B: Terminal prompt ----------
function conceptB() {
  const s = [];
  const win = 'M30,26h48a8,8 0 0 1 8,8v40a8,8 0 0 1 -8,8h-48a8,8 0 0 1 -8,-8v-40a8,8 0 0 1 8,-8z';
  s.push({ d: win, stroke: C.cyan, sw: 9, sa: 0.10, glow: true });
  s.push({ d: win, fill: C.panel, stroke: C.cyan, sw: 3.5, mono: 'frame' });
  s.push({ d: 'M22.5,38h63', stroke: C.cyan, sw: 2.5, sa: 0.6 });
  s.push({ d: circ(30, 32, 2), fill: C.mag });
  s.push({ d: circ(37, 32, 2), fill: C.cyan, fa: 0.8 });
  s.push({ d: circ(44, 32, 2), fill: C.cyan, fa: 0.5 });
  // V-shaped prompt chevron (a ">" turned into the brand V) + cursor
  s.push(...glowStroke(line([[34, 48], [46, 68], [58, 48]]), C.cyan, 7, { cap: 'round', join: 'round' }));
  s.push(...glowStroke('M63,68h12', C.mag, 7, { cap: 'round' }));
  return s;
}

// ---------- Concept C: Academy cap made of a network ----------
function conceptC() {
  const s = [];
  const T = [54, 23], Rt = [87, 39], B = [54, 55], Lf = [21, 39], M = [54, 39];
  // cap band (the part that sits on the head)
  const band = 'M33,48.5v12.5c0,5 9.5,9 21,9s21,-4 21,-9v-12.5l-21,10z';
  s.push({ d: band, fill: C.cyan, fa: 0.16, glow: true, stroke: C.cyan, sw: 6, sa: 0.10 });
  s.push({ d: band, fill: C.cyan });
  // board: diamond of links
  const dia = line([T, Rt, B, Lf]) + 'z';
  s.push({ d: dia, fill: C.panel, mono: 'skip' });
  s.push(...glowStroke(dia, C.cyan, 5, { join: 'round' }));
  for (const p of [T, Rt, B, Lf]) s.push(...node(p[0], p[1], 4.6, C.cyan, C.panel, 2.2));
  s.push(...node(M[0], M[1], 5.2, C.mag, C.mag));
  // tassel = network cable from the centre hub to a plug node
  s.push(...glowStroke(line([M, Rt, [87, 60]]), C.mag, 4, { cap: 'round', join: 'round' }));
  s.push(...node(87, 64, 4.6, C.mag, C.mag));
  return s;
}

// ---------- Background (shared) ----------
function background() {
  const s = [{ d: 'M0,0h108v108h-108z', grad: { cx: 54, cy: 42, r: 78, stops: [[0, '#1A2540'], [0.55, '#0F1628'], [1, '#090C15']] } }];
  let grid = '';
  for (let x = 9; x < 108; x += 9) grid += `M${x},0V108`;
  for (let y = 9; y < 108; y += 9) grid += `M0,${y}H108`;
  s.push({ d: grid, stroke: C.cyan, sw: 0.5, sa: 0.07 });
  return s;
}

// ---------- emitters ----------
const hexA = (hex, a = 1) => '#' + Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase() + hex.slice(1).toUpperCase();

function toSvg(layers, { size = 108, bgLayers = null, view = '0 0 108 108', mono = false, scale = 1 } = {}) {
  let defs = '', body = '', gi = 0;
  const emit = (l) => {
    let fill = 'none';
    if (l.grad) { const id = 'g' + gi++; defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${l.grad.cx}" cy="${l.grad.cy}" r="${l.grad.r}">${l.grad.stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`; fill = `url(#${id})`; }
    else if (l.fill) fill = l.fill;
    body += `<path d="${l.d}" fill="${fill}"${l.fa != null ? ` fill-opacity="${l.fa}"` : ''}${l.stroke ? ` stroke="${l.stroke}" stroke-width="${l.sw}"${l.sa != null ? ` stroke-opacity="${l.sa}"` : ''} stroke-linecap="${l.cap || 'butt'}" stroke-linejoin="${l.join || 'miter'}"` : ''}/>`;
  };
  (bgLayers || []).forEach(emit);
  body += `<g transform="translate(54 54) scale(${scale}) translate(-54 -54)">`;
  layers.forEach(emit);
  body += '</g>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${view}"><defs>${defs}</defs>${body}</svg>`;
}

function toVector(layers, comment, scale = 1) {
  let out = `<?xml version="1.0" encoding="utf-8"?>\n<!-- ${comment} Generated by scripts/icon/generate-icon.mjs; edit that file, not this one. -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android"\n    xmlns:aapt="http://schemas.android.com/aapt"\n    android:width="108dp"\n    android:height="108dp"\n    android:viewportWidth="108"\n    android:viewportHeight="108">\n`;
  if (scale !== 1) out += `    <group\n        android:pivotX="54"\n        android:pivotY="54"\n        android:scaleX="${scale}"\n        android:scaleY="${scale}">\n`;
  for (const l of layers) {
    out += `    <path\n        android:pathData="${l.d}"`;
    if (l.fill) out += `\n        android:fillColor="${hexA(l.fill)}"` + (l.fa != null ? `\n        android:fillAlpha="${l.fa}"` : '');
    if (l.stroke) {
      out += `\n        android:strokeColor="${hexA(l.stroke)}"\n        android:strokeWidth="${l.sw}"` + (l.sa != null ? `\n        android:strokeAlpha="${l.sa}"` : '');
      if (l.cap) out += `\n        android:strokeLineCap="${l.cap}"`;
      if (l.join) out += `\n        android:strokeLineJoin="${l.join}"`;
    }
    if (l.grad) {
      out += `>\n        <aapt:attr name="android:fillColor">\n            <gradient\n                android:type="radial"\n                android:centerX="${l.grad.cx}"\n                android:centerY="${l.grad.cy}"\n                android:gradientRadius="${l.grad.r}">\n`;
      for (const [o, c] of l.grad.stops) out += `                <item android:offset="${o}" android:color="${hexA(c)}" />\n`;
      out += `            </gradient>\n        </aapt:attr>\n    </path>\n`;
    } else out += ' />\n';
  }
  if (scale !== 1) out += '    </group>\n';
  return out + '</vector>\n';
}

// Monochrome (themed icon) layer: one colour, no glow. Android tints every drawn pixel, so the
// inner "hole" shapes of the ring nodes (marked 'cut') are dropped and the nodes become solid dots.
function monoLayers(layers) {
  const out = [];
  for (const l of layers) {
    if (l.glow || l.mono === 'skip') continue;
    if (l.mono === 'cut' || l.mono === 'cutstroke') continue;
    const m = { ...l, fill: l.fill ? C.white : undefined, stroke: l.stroke ? C.white : undefined, fa: undefined, sa: undefined };
    if (l.mono === 'frame') m.fill = undefined;
    out.push(m);
  }
  return out;
}

export { conceptA, conceptB, conceptC, background, toSvg, toVector, monoLayers, C, circ };

// ---------- previews ----------
let Resvg;
async function loadResvg() { ({ Resvg } = await import('@resvg/resvg-js')); }
function render(svg, w) { return new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng(); }

function squirclePath(cx, cy, r, n = 5) {
  const pts = [];
  for (let i = 0; i < 360; i += 2) {
    const t = (i * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    pts.push([cx + r * Math.sign(c) * Math.abs(c) ** (2 / n), cy + r * Math.sign(s) * Math.abs(s) ** (2 / n)]);
  }
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(2)).join(',')).join('L') + 'z';
}
const masks = {
  circle: circ(54, 54, 36),
  squircle: squirclePath(54, 54, 36),
  rounded: 'M30,18h48a12,12 0 0 1 12,12v48a12,12 0 0 1 -12,12h-48a12,12 0 0 1 -12,-12v-48a12,12 0 0 1 12,-12z',
};

function masked(fg, mask, { mono = false, scale = 1 } = {}) {
  const bg = mono ? [{ d: 'M0,0h108v108h-108z', fill: '#2B3A2F' }] : background();
  const fgl = mono ? monoLayers(fg).map((l) => ({ ...l, fill: l.fill ? '#CFE8D2' : undefined, stroke: l.stroke ? '#CFE8D2' : undefined })) : fg;
  const inner = toSvg(fgl, { bgLayers: bg, scale }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="18 18 72 72"><defs><clipPath id="m"><path d="${mask}"/></clipPath></defs><g clip-path="url(#m)">${inner}</g></svg>`;
}

export function previewSheet(name, fg, outDir, scale = 1) {
  // One sheet: three masks at 192px, a mono themed version, and small sizes (48, 36, 24 px).
  const cells = [];
  for (const k of ['circle', 'squircle', 'rounded']) cells.push(render(masked(fg, masks[k], { scale }), 192));
  cells.push(render(masked(fg, masks.squircle, { mono: true, scale }), 192));
  const small = [48, 36, 24].map((s) => ({ s, png: render(masked(fg, masks.circle, { scale }), s) }));
  fs.mkdirSync(outDir, { recursive: true });
  const parts = cells.map((png, i) => `<image x="${16 + i * 212}" y="16" width="192" height="192" href="data:image/png;base64,${png.toString('base64')}"/>`);
  let x = 16;
  for (const { s, png } of small) { parts.push(`<image x="${x}" y="${232 + (48 - s)}" width="${s}" height="${s}" href="data:image/png;base64,${png.toString('base64')}"/>`); x += s + 20; }
  const labels = ['round', 'squircle', 'rounded square', 'themed (Android 13+)'].map((t, i) => `<text x="${16 + i * 212 + 96}" y="222" fill="#7FDBEA" font-family="monospace" font-size="13" text-anchor="middle">${t}</text>`);
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="864" height="300" viewBox="0 0 864 300"><rect width="864" height="300" fill="#05070D"/>${parts.join('')}${labels.join('')}<text x="${x + 8}" y="268" fill="#7FDBEA" font-family="monospace" font-size="13">48 / 36 / 24 px  ·  concept ${name}</text></svg>`;
  const out = path.join(outDir, `concept-${name}.png`);
  fs.writeFileSync(out, new Resvg(sheet, { font: { loadSystemFonts: true } }).render().asPng());
  return out;
}

// Legacy launcher PNGs (Android 7.x) keep a transparent margin so they don't fill their square.
const legacyRounded = 'M24,20h60a6,6 0 0 1 6,6v56a6,6 0 0 1 -6,6h-60a6,6 0 0 1 -6,-6v-56a6,6 0 0 1 6,-6z';
function legacySvg(fg, scale, shape) {
  const inner = toSvg(fg, { bgLayers: background(), scale }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const clip = shape === 'round' ? circ(54, 54, 34.5) : 'M25.5,19.5h57a7,7 0 0 1 7,7v55a7,7 0 0 1 -7,7h-57a7,7 0 0 1 -7,-7v-55a7,7 0 0 1 7,-7z';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="18 18 72 72"><defs><clipPath id="m"><path d="${clip}"/></clipPath></defs><g clip-path="url(#m)">${inner}</g></svg>`;
}
function fullSquareSvg(fg, scale) {
  const inner = toSvg(fg, { bgLayers: background(), scale }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="18 18 72 72">${inner}</svg>`;
}

export async function build(root, { previews = true } = {}) {
  const res = path.join(root, 'android/app/src/main/res');
  const fg = conceptC(), sc = SCALE.C;
  fs.mkdirSync(path.join(res, 'drawable'), { recursive: true });
  fs.writeFileSync(path.join(res, 'drawable/ic_launcher_foreground.xml'), toVector(fg, 'Launcher icon foreground: a graduation cap built from network nodes.', sc));
  fs.writeFileSync(path.join(res, 'drawable/ic_launcher_background.xml'), toVector(background(), 'Launcher icon background: dark panel with a faint grid.'));
  fs.writeFileSync(path.join(res, 'drawable/ic_launcher_monochrome.xml'), toVector(monoLayers(fg), 'Themed (monochrome) launcher icon for Android 13+.', sc));
  try { await loadResvg(); } catch { console.log('PNG output skipped: run `npm install --no-save @resvg/resvg-js` first.'); return; }
  const dens = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, px] of Object.entries(dens)) {
    fs.writeFileSync(path.join(res, `mipmap-${d}/ic_launcher.png`), render(legacySvg(fg, sc, 'square'), px));
    fs.writeFileSync(path.join(res, `mipmap-${d}/ic_launcher_round.png`), render(legacySvg(fg, sc, 'round'), px));
  }
  for (const px of [192, 512]) fs.writeFileSync(path.join(root, `web/icons/icon-${px}.png`), render(fullSquareSvg(fg, sc), px));
  if (previews) {
    const dir = path.join(root, 'docs/assets/icon');
    for (const [n, f, k] of [['A-network-v', conceptA, 'A'], ['B-terminal', conceptB, 'B'], ['C-network-cap', conceptC, 'C']]) previewSheet(n, f(), dir, SCALE[k]);
  }
}

if (process.argv[2] === 'build') await build(process.argv[3] || path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'));
if (process.argv[2] === 'preview') {
  await loadResvg();
  const outDir = process.argv[3];
  for (const [n, f, k] of [['A-network-v', conceptA, 'A'], ['B-terminal', conceptB, 'B'], ['C-network-cap', conceptC, 'C']]) console.log(previewSheet(n, f(), outDir, SCALE[k]));
}
