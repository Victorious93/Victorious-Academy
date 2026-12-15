// Victorious Framework: animated lesson diagrams.
//
// A lesson adds a diagram with a pandoc fenced div whose list IS the text equivalent:
//
//   ::: {.vdiagram data-kind="stack"}          (innermost layer first; "Label: detail")
//   ::: {.vdiagram data-kind="exchange"}       ("From → To: message" or "Party: note")
//
// The list stays on the page for screen readers, search, print and when scripts fail. This module only adds
// a decorative, aria-hidden picture built from that same text, so a diagram can never say something the
// lesson text does not. Anime.js (web/vendor/anime, MIT) is loaded on demand, from the app bundle only.
export const ANIME_URL = './vendor/anime/anime.esm.min.js';
export const KINDS = ['stack', 'exchange'];
const ARROW = /^(.+?)\s+→\s+(.+?):\s+([\s\S]+)$/;
const NOTE = /^([^:→]+?):\s+([\s\S]+)$/;

/** Parse one list item of a stack diagram: "Label: detail". */
export function parseLayer(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  const m = t.match(/^([^:]+?):\s+(.+)$/);
  return m ? { label: m[1], detail: m[2], text: t } : { label: t, detail: '', text: t };
}

/** Parse one list item of an exchange diagram: "From → To: message" or "Party: note". */
export function parseStep(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  let m = t.match(ARROW);
  if (m) return { type: 'message', from: m[1], to: m[2], label: m[3], text: t };
  m = t.match(NOTE);
  if (m) return { type: 'note', from: m[1], to: m[1], label: m[2], text: t };
  return null;
}

/** Build the model for a diagram from its list items. Returns { problems } when the text does not fit the kind. */
export function buildModel(kind, items) {
  const problems = [];
  if (!KINDS.includes(kind)) return { problems: ['unknown diagram kind: ' + kind] };
  if (items.length < 2) problems.push('a diagram needs at least two list items');
  if (kind === 'stack') return { kind, layers: items.map(parseLayer), problems };
  const steps = items.map(parseStep);
  steps.forEach((s, i) => { if (!s) problems.push('item ' + (i + 1) + ' is not "From → To: message" or "Party: note"'); });
  const parties = [];
  for (const s of steps.filter(Boolean)) for (const p of [s.from, s.to]) if (!parties.includes(p)) parties.push(p);
  if (parties.length < 2 || parties.length > 3) problems.push('an exchange needs two or three parties, found ' + parties.length);
  return { kind, parties, steps: steps.filter(Boolean), problems };
}

export const reducedMotion = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const live = [];
/** Stop animations that belong to a page that is being replaced. */
export function stopDiagrams() {
  while (live.length) { try { live.pop().pause(); } catch { /* already finished */ } }
  natlab?.stopNatLabs();
}
let natlab = null; // web/natlab.mjs, loaded only on a page with a .vnatlab block (lesson 22)

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function drawStack(stage, model) {
  // Outermost box first in the DOM so each inner layer nests inside the one that carries it.
  const parts = [];
  let parent = stage;
  model.layers.slice().reverse().forEach((layer, i) => {
    const box = el('div', 'vd-layer ' + (i % 2 ? 'vd-magenta' : 'vd-cyan'));
    box.append(el('span', 'vd-layer-label', layer.label));
    if (layer.detail) box.append(el('span', 'vd-layer-detail', layer.detail));
    parent.append(box);
    parent = box;
    parts.unshift(box);
  });
  return parts; // innermost first: the build order
}

function drawExchange(stage, model) {
  stage.classList.add('vd-cols-' + model.parties.length);
  const head = el('div', 'vd-parties');
  model.parties.forEach((p, i) => head.append(el('span', 'vd-party ' + (i % 2 ? 'vd-magenta' : 'vd-cyan'), p)));
  stage.append(head);
  return model.steps.map(step => {
    const a = model.parties.indexOf(step.from), b = model.parties.indexOf(step.to);
    const row = el('div', 'vd-step vd-' + step.type);
    row.dataset.from = String(a); row.dataset.to = String(b);
    row.classList.add('vd-span-' + Math.min(a, b) + '-' + Math.max(a, b), b < a ? 'vd-left' : 'vd-right');
    row.append(el('span', 'vd-step-label', step.label));
    if (step.type === 'message') { const line = el('span', 'vd-wire'); line.append(el('span', 'vd-packet')); row.append(line); }
    stage.append(row);
    return row;
  });
}

/** Turn every .vdiagram inside root into an animated diagram, and a .vnatlab block into the Konva NAT lab. Safe to call on any page. */
export async function enhanceDiagrams(root) {
  let n = 0;
  if (root.querySelector('.vnatlab:not([data-enhanced])')) {
    try { natlab ??= await import('./natlab.mjs'); n += await natlab.enhanceNatLabs(root); } catch { /* the lesson's text tables remain */ }
  }
  const blocks = [...root.querySelectorAll('.vdiagram:not([data-enhanced])')];
  if (!blocks.length) return n;
  let anime = null;
  try { anime = await import(ANIME_URL); } catch { anime = null; } // static diagrams still work without the library
  for (const block of blocks) {
    const list = block.querySelector('ol, ul');
    if (!list) continue;
    const items = [...list.children].map(li => li.textContent);
    const model = buildModel(block.dataset.kind, items);
    if (model.problems.length) { block.dataset.enhanced = 'invalid'; continue; }
    block.dataset.enhanced = 'true';
    n++;
    mount(block, list, model, anime);
  }
  return n;
}

function mount(block, list, model, anime) {
  const figure = el('div', 'vd-figure');
  const stage = el('div', 'vd-stage vd-' + model.kind);
  stage.setAttribute('aria-hidden', 'true'); // the list below is the accessible version
  const parts = model.kind === 'stack' ? drawStack(stage, model) : drawExchange(stage, model);
  const texts = model.kind === 'stack' ? model.layers.map(l => l.text) : model.steps.map(s => s.text);
  const controls = el('div', 'button-row vd-controls');
  const play = el('button', 'button secondary', 'Play animation');
  const step = el('button', 'button secondary', 'Next step');
  play.type = step.type = 'button';
  const status = el('p', 'muted small vd-status');
  status.setAttribute('aria-live', 'polite');
  controls.append(play, step);
  const note = el('p', 'muted small vd-textnote', 'Text version of this diagram:');
  figure.append(stage, controls, status);
  block.insertBefore(figure, list);
  block.insertBefore(note, list);
  list.classList.add('vd-text');

  let shown = parts.length; // the finished picture is visible until the learner plays it
  const setShown = (count, animateLast) => {
    parts.forEach((p, i) => p.classList.toggle('vd-off', i >= count));
    parts.forEach((p, i) => p.classList.toggle('vd-current', i === count - 1 && count < parts.length));
    const last = parts[count - 1];
    if (animateLast && last && anime && !reducedMotion()) {
      live.push(anime.animate(last, { opacity: [0, 1], scale: model.kind === 'stack' ? [0.94, 1] : [1, 1], duration: 520, ease: 'outQuad' }));
      const packet = last.querySelector('.vd-packet');
      if (packet) live.push(anime.animate(packet, { left: last.classList.contains('vd-left') ? ['100%', '0%'] : ['0%', '100%'], opacity: [1, 1, 0], duration: 900, ease: 'inOutSine' }));
    }
  };
  const announce = count => { status.textContent = count ? 'Step ' + count + ' of ' + parts.length + ': ' + texts[count - 1] : ''; };
  step.addEventListener('click', () => {
    const next = shown >= parts.length ? 1 : shown + 1;
    shown = next; setShown(shown, true); announce(shown);
    step.textContent = shown >= parts.length ? 'Start again' : 'Next step';
  });
  play.addEventListener('click', () => {
    stopDiagrams();
    if (!anime || reducedMotion()) { shown = parts.length; setShown(shown, false); status.textContent = 'Animation is off (reduced motion or no animation support). The finished diagram and its text version are shown.'; return; }
    shown = 0; setShown(0, false); announce(0);
    parts.forEach(p => { p.style.opacity = '0'; p.classList.remove('vd-off'); }); // CSSOM writes are allowed by the page CSP
    live.push(anime.animate(parts, { opacity: [0, 1], scale: model.kind === 'stack' ? [0.94, 1] : [1, 1], delay: anime.stagger(650), duration: 520, ease: 'outQuad', onComplete: () => { shown = parts.length; } }));
    parts.forEach((p, i) => { const packet = p.querySelector('.vd-packet'); if (packet) live.push(anime.animate(packet, { left: p.classList.contains('vd-left') ? ['100%', '0%'] : ['0%', '100%'], opacity: [1, 1, 0], delay: 650 * i + 200, duration: 900, ease: 'inOutSine' })); });
    status.textContent = 'Playing all ' + parts.length + ' steps. The text version below lists them.';
    step.textContent = 'Next step';
  });
  setShown(shown, false);
}
