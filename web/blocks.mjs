// Victorious Framework: reusable data-driven interactive lesson blocks & card-view renderer.
//
// Authors write pandoc fenced divs with a text fallback inside:
//   ::: {.vblock data-type="predict" data-id="l21-c2"}
//   ...markdown fallback...
//   ```json
//   { ... }
//   ```
//   :::
//
// The inner Markdown stays on the page if scripts fail or when printing.
// Card position and micro-check state live under CARDS_KEY (separate from core & track quiz scores).
import { escapeHtml as e } from './core.mjs';
import { typeOf, answered, isCorrect, answerText, questionProblems } from './qtypes.mjs';
import { mountCellular } from './cellular.mjs';
import { ledLabWidget, bindLedLab } from './led-lab.mjs';

export const CARDS_KEY = 'victorious-academy-cards-v1';

export const BLOCK_TYPES = [
  'predict',
  'microcheck',
  'reveal',
  'topology',
  'steps',
  'fault-finder',
  'compare',
  'checklist',
  'cheatsheet',
  'circuit-lab',
  'cellular',
];

export const BUILTIN_TOPOLOGIES = {
  'phone-printer-web': {
    title: 'Home LAN vs. Internet path',
    instructions: 'Tap any link to disconnect or reconnect it, then watch which paths stay reachable.',
    nodes: [
      { id: 'phone', label: 'Phone', zone: 'LAN' },
      { id: 'ap', label: 'Wi-Fi AP', zone: 'LAN' },
      { id: 'printer', label: 'Printer', zone: 'LAN' },
      { id: 'router', label: 'Internet Router', zone: 'WAN' },
      { id: 'web', label: 'Website', zone: 'Internet' },
    ],
    links: [
      { id: 'phone-ap', from: 'phone', to: 'ap', label: 'Wi-Fi link', up: true },
      { id: 'ap-printer', from: 'ap', to: 'printer', label: 'LAN link', up: true },
      { id: 'ap-router', from: 'ap', to: 'router', label: 'Upstream link', up: true },
      { id: 'router-web', from: 'router', to: 'web', label: 'Provider path', up: true },
    ],
    tests: [
      { label: 'Phone → Printer (local)', from: 'phone', to: 'printer' },
      { label: 'Phone → Website (internet)', from: 'phone', to: 'web' },
    ],
  },
};

export function freshCardState() {
  return { viewMode: 'cards', pos: {}, blocks: {} };
}

/** Sanitize persisted card/widget state so corrupt or hostile storage never breaks the app. */
export function sanitizeCardState(raw) {
  const out = freshCardState();
  if (!raw || typeof raw !== 'object') return out;
  if (raw.viewMode === 'all' || raw.viewMode === 'cards') out.viewMode = raw.viewMode;
  if (raw.pos && typeof raw.pos === 'object') {
    for (const [k, v] of Object.entries(raw.pos)) {
      if (typeof k === 'string' && k.length <= 64 && Number.isInteger(v) && v >= 0 && v < 100) {
        out.pos[k] = v;
      }
    }
  }
  if (raw.blocks && typeof raw.blocks === 'object') {
    for (const [lk, map] of Object.entries(raw.blocks)) {
      if (typeof lk !== 'string' || lk.length > 64 || !map || typeof map !== 'object') continue;
      const clean = {};
      for (const [bid, val] of Object.entries(map)) {
        if (typeof bid !== 'string' || bid.length > 64 || !val || typeof val !== 'object') continue;
        clean[bid] = val;
      }
      if (Object.keys(clean).length) out.blocks[lk] = clean;
    }
  }
  return out;
}

export function loadCardState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(CARDS_KEY);
    return raw ? sanitizeCardState(JSON.parse(raw)) : freshCardState();
  } catch {
    return freshCardState();
  }
}

export function saveCardState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(CARDS_KEY, JSON.stringify(sanitizeCardState(state)));
    return true;
  } catch {
    return false;
  }
}

/** Check whether two nodes are connected via currently-up links (BFS). */
export function isReachable(nodes, links, fromId, toId) {
  if (fromId === toId) return true;
  const adj = new Map(nodes.map(n => [n.id, []]));
  for (const l of links) {
    if (!l.up) continue;
    if (adj.has(l.from) && adj.has(l.to)) {
      adj.get(l.from).push(l.to);
      adj.get(l.to).push(l.from);
    }
  }
  const seen = new Set([fromId]);
  const q = [fromId];
  while (q.length) {
    const cur = q.shift();
    for (const nxt of adj.get(cur) ?? []) {
      if (nxt === toId) return true;
      if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }
    }
  }
  return false;
}

const decodeHtml = s => s
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&');

const stripTags = s => decodeHtml(s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

/** Extract .vblock metadata from rendered lesson HTML for build-time validation (pure regex, no DOM needed). */
export function parseVBlocksFromHtml(html) {
  const blocks = [];
  const openRe = /<div\s+class="vblock"([^>]*)>/g;
  let m;
  while ((m = openRe.exec(html))) {
    const attrs = m[1];
    // Find matching closing </div> by tracking nested <div ...> / </div>
    let depth = 1;
    let pos = openRe.lastIndex;
    const tagRe = /<\/?div\b[^>]*>/g;
    tagRe.lastIndex = pos;
    let end = -1;
    let tm;
    while ((tm = tagRe.exec(html))) {
      if (tm[0].startsWith('</')) depth--;
      else depth++;
      if (depth === 0) { end = tm.index; break; }
    }
    if (end < 0) continue;
    const inner = html.slice(pos, end);
    const attr = name => {
      const am = attrs.match(new RegExp(name + '="([^"]*)"'));
      return am ? decodeHtml(am[1]) : null;
    };
    const jsonMatch = inner.match(/<pre\s+class="json"><code>([\s\S]*?)<\/code><\/pre>/);
    let data = null;
    let jsonError = null;
    if (jsonMatch) {
      try { data = JSON.parse(decodeHtml(jsonMatch[1])); }
      catch (err) { jsonError = err.message; }
    }
    const withoutJson = jsonMatch ? inner.replace(jsonMatch[0], '') : inner;
    const fallbackText = stripTags(withoutJson);
    const listItems = [...withoutJson.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => stripTags(x[1]));
    blocks.push({
      type: attr('data-type'),
      id: attr('data-id'),
      scenario: attr('data-scenario'),
      data,
      jsonError,
      fallbackText,
      listItems,
    });
  }
  return blocks;
}

/** Normalize a microcheck block into a qtypes-compatible question object. */
export function microcheckQuestion(block) {
  const d = block.data && typeof block.data === 'object' ? block.data : {};
  const t = d.type ?? 'single';
  const q = {
    type: t,
    question: d.question || block.fallbackText.split(/\n/)[0] || 'Quick check',
    explanation: d.explanation || d.why || '',
  };
  if (t === 'order') {
    q.items = Array.isArray(d.items) ? d.items : block.listItems;
  } else if (t === 'typed') {
    q.answer = Array.isArray(d.answer) ? d.answer : (d.answer != null ? [String(d.answer)] : []);
    if (d.numeric) q.numeric = true;
    if (d.tolerance != null) q.tolerance = d.tolerance;
  } else {
    q.options = Array.isArray(d.options) ? d.options : block.listItems;
    q.answer = d.answer;
  }
  return q;
}

/** Validate all .vblock elements inside a lesson's rendered HTML. Returns array of error strings. */
export function validateVBlocks(html, where = 'lesson') {
  const problems = [];
  const blocks = parseVBlocksFromHtml(html);
  const seenIds = new Set();
  for (const b of blocks) {
    const label = `${where} vblock ${b.id || '(no id)'}`;
    if (!b.type) { problems.push(`${label}: missing data-type`); continue; }
    if (!BLOCK_TYPES.includes(b.type)) { problems.push(`${label}: unknown data-type "${b.type}"`); continue; }
    if (!b.id?.trim()) problems.push(`${label}: missing data-id`);
    else if (seenIds.has(b.id)) problems.push(`${where}: duplicate vblock data-id "${b.id}"`);
    else seenIds.add(b.id);
    if (!b.fallbackText) problems.push(`${label}: missing text fallback`);
    if (b.jsonError) { problems.push(`${label}: invalid JSON (${b.jsonError})`); continue; }

    if (b.type === 'predict') {
      const opts = Array.isArray(b.data?.options) ? b.data.options : b.listItems;
      if (opts.length < 2) problems.push(`${label}: predict needs at least 2 options`);
      if (!Number.isInteger(b.data?.answer) || b.data.answer < 0 || b.data.answer >= opts.length) {
        problems.push(`${label}: predict answer index out of range`);
      }
      if (!b.data?.why?.trim()) problems.push(`${label}: predict missing "why"`);
    } else if (b.type === 'microcheck') {
      const q = microcheckQuestion(b);
      for (const p of questionProblems(q)) problems.push(`${label}: ${p}`);
    } else if (b.type === 'topology') {
      const topo = b.scenario ? BUILTIN_TOPOLOGIES[b.scenario] : b.data;
      if (!topo || !Array.isArray(topo.nodes) || !Array.isArray(topo.links) || topo.nodes.length < 2) {
        problems.push(`${label}: topology needs a known data-scenario or valid nodes/links JSON`);
      }
    } else if (b.type === 'steps') {
      if (!Array.isArray(b.data?.steps) || b.data.steps.length < 2) {
        problems.push(`${label}: steps needs at least 2 steps in JSON`);
      }
    } else if (b.type === 'compare') {
      if (!Array.isArray(b.data?.items) || b.data.items.length < 2) {
        problems.push(`${label}: compare needs at least 2 items in JSON`);
      }
    } else if (b.type === 'fault-finder') {
      if (!Array.isArray(b.data?.faults) || b.data.faults.length < 2) {
        problems.push(`${label}: fault-finder needs at least 2 faults in JSON`);
      }
      if (!Number.isInteger(b.data?.answer) || b.data.answer < 0 || b.data.answer >= (b.data?.faults?.length ?? 0)) {
        problems.push(`${label}: fault-finder answer index out of range`);
      }
      if (!b.data?.fix?.trim()) problems.push(`${label}: fault-finder missing "fix"`);
    } else if (b.type === 'checklist') {
      const items = Array.isArray(b.data?.items) ? b.data.items : b.listItems;
      if (items.length < 1) problems.push(`${label}: checklist needs at least 1 item`);
    }
  }
  return problems;
}

/** Count reading words in a lesson markdown body, excluding fenced code blocks, vblocks, vdiagrams, and the lesson 22 NAT lab diagram (.vnatlab, tables included). */
export function countReadingWords(body) {
  const cleaned = body
    .replace(/::: *\{\.(?:vblock|vdiagram)[\s\S]*?:::/g, ' ')
    .replace(/::: *\{\.vnatlab[\s\S]*?\n:::/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--([\s\S]*?)-->/g, ' ')
    .replace(/^#{1,6}\s+/gm, ' ');
  return cleaned.split(/\s+/).filter(Boolean).length;
}

// ---------- Browser DOM rendering ----------

function readBlockConfig(el) {
  const pre = el.querySelector('pre.json');
  let data = null;
  if (pre) {
    try { data = JSON.parse(pre.textContent || '{}'); } catch { data = null; }
    pre.hidden = true;
    pre.classList.add('vb-raw-json');
  }
  const listItems = [...el.querySelectorAll('ul > li, ol > li')].map(li => li.textContent.trim());
  return { data, listItems };
}

function getBlockSaved(state, lessonKey, id) {
  return state.blocks[lessonKey]?.[id] ?? null;
}

function setBlockSaved(state, lessonKey, id, value) {
  if (!state.blocks[lessonKey]) state.blocks[lessonKey] = {};
  state.blocks[lessonKey][id] = value;
  saveCardState(state);
}

function mountPredict(el, id, cfg, state, lessonKey) {
  const opts = Array.isArray(cfg.data?.options) ? cfg.data.options : cfg.listItems;
  const answer = cfg.data?.answer;
  const why = cfg.data?.why || '';
  if (!opts.length || !Number.isInteger(answer)) return;
  const ul = el.querySelector('ul, ol');
  if (ul) ul.hidden = true;

  const saved = getBlockSaved(state, lessonKey, id);
  const box = document.createElement('div');
  box.className = 'vb-widget vb-predict';
  const promptText = cfg.data?.prompt || '';
  box.innerHTML = `
    <span class="vb-badge">PREDICT</span>
    ${promptText ? `<p class="vb-prompt">${e(promptText)}</p>` : ''}
    <div class="vb-options" role="group" aria-label="Prediction choices">
      ${opts.map((o, i) => `<button type="button" class="vb-choice" data-opt="${i}" aria-pressed="false">${e(o)}</button>`).join('')}
    </div>
    <div class="vb-feedback" aria-live="polite" hidden></div>
  `;
  el.appendChild(box);

  const buttons = [...box.querySelectorAll('.vb-choice')];
  const fb = box.querySelector('.vb-feedback');
  const apply = idx => {
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === idx));
      b.classList.toggle('vb-selected', i === idx);
      b.classList.toggle('vb-correct', i === answer);
      b.classList.toggle('vb-wrong', i === idx && i !== answer);
    });
    const ok = idx === answer;
    fb.hidden = false;
    fb.className = 'vb-feedback ' + (ok ? 'vb-ok' : 'vb-warn');
    fb.innerHTML = `<strong>${ok ? 'Spot on.' : 'Good guess — here is what happens:'}</strong> ${e(why)}`;
  };

  buttons.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      apply(i);
      setBlockSaved(state, lessonKey, id, { choice: i, ok: i === answer });
    });
  });
  if (saved && Number.isInteger(saved.choice) && saved.choice >= 0 && saved.choice < opts.length) {
    apply(saved.choice);
  }
}

function mountMicrocheck(el, id, cfg, state, lessonKey) {
  const promptEl = el.querySelector('p');
  const fallbackText = promptEl ? promptEl.textContent.trim() : el.textContent.trim();
  const q = microcheckQuestion({ data: cfg.data, listItems: cfg.listItems, fallbackText });
  const t = typeOf(q);
  const ul = el.querySelector('ul, ol');
  if (ul) ul.hidden = true;
  if (promptEl && cfg.data?.question) promptEl.hidden = true;

  const saved = getBlockSaved(state, lessonKey, id);
  const box = document.createElement('div');
  box.className = 'vb-widget vb-microcheck';
  box.dataset.qtype = t;

  let controlsHtml = '';
  if (t === 'single') {
    controlsHtml = `<div class="vb-options" role="radiogroup" aria-label="Quick check">${
      q.options.map((o, i) => `<label class="vb-radio"><input type="radio" name="mc-${e(id)}" value="${i}"><span>${e(o)}</span></label>`).join('')
    }</div>`;
  } else if (t === 'multi') {
    controlsHtml = `<div class="vb-options" role="group" aria-label="Select all that apply">${
      q.options.map((o, i) => `<label class="vb-radio"><input type="checkbox" name="mc-${e(id)}" value="${i}"><span>${e(o)}</span></label>`).join('')
    }</div>`;
  } else if (t === 'order') {
    // Deterministic non-trivial initial order (rotated by 1 so learner actually orders it)
    const initOrder = q.items.map((_, i) => (i + 1) % q.items.length);
    controlsHtml = `<ol class="vb-order-list">${
      initOrder.map((itemIdx, pos) => `<li class="vb-order-row" data-item="${itemIdx}">
        <span class="vb-order-text">${e(q.items[itemIdx])}</span>
        <span class="vb-order-btns">
          <button type="button" class="button subtle vb-move" data-dir="-1" aria-label="Move up">↑</button>
          <button type="button" class="button subtle vb-move" data-dir="1" aria-label="Move down">↓</button>
        </span>
      </li>`).join('')
    }</ol>`;
  } else if (t === 'typed') {
    controlsHtml = `<div class="vb-typed-row">
      <label class="sr-only" for="mc-in-${e(id)}">Your answer</label>
      <input id="mc-in-${e(id)}" class="vb-input" type="text" inputmode="${q.numeric ? 'decimal' : 'text'}" placeholder="${q.numeric ? 'Enter a number' : 'Type your answer'}" autocomplete="off">
    </div>`;
  }

  box.innerHTML = `
    <span class="vb-badge">QUICK CHECK</span>
    ${cfg.data?.question ? `<p class="vb-prompt">${e(q.question)}</p>` : ''}
    ${controlsHtml}
    <div class="button-row vb-actions">
      <button type="button" class="button vb-check-btn">Check answer</button>
      <button type="button" class="button secondary vb-reset-btn" hidden>Try again</button>
    </div>
    <div class="vb-feedback" aria-live="polite" hidden></div>
  `;
  el.appendChild(box);

  const fb = box.querySelector('.vb-feedback');
  const checkBtn = box.querySelector('.vb-check-btn');
  const resetBtn = box.querySelector('.vb-reset-btn');

  if (t === 'order') {
    const list = box.querySelector('.vb-order-list');
    list.addEventListener('click', ev => {
      const btn = ev.target.closest('.vb-move');
      if (!btn) return;
      const row = btn.closest('.vb-order-row');
      const dir = Number(btn.dataset.dir);
      if (dir < 0 && row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
      if (dir > 0 && row.nextElementSibling) list.insertBefore(row.nextElementSibling, row);
    });
  }

  const readAnswer = () => {
    if (t === 'single') {
      const checked = box.querySelector('input[type="radio"]:checked');
      return checked ? Number(checked.value) : null;
    }
    if (t === 'multi') {
      return [...box.querySelectorAll('input[type="checkbox"]:checked')].map(i => Number(i.value));
    }
    if (t === 'order') {
      return [...box.querySelectorAll('.vb-order-row')].map(r => Number(r.dataset.item));
    }
    return box.querySelector('.vb-input')?.value ?? '';
  };

  const showResult = (ans, persistIt) => {
    if (!answered(q, ans)) {
      fb.hidden = false;
      fb.className = 'vb-feedback vb-warn';
      fb.textContent = 'Pick or enter an answer first.';
      return;
    }
    const ok = isCorrect(q, ans);
    fb.hidden = false;
    fb.className = 'vb-feedback ' + (ok ? 'vb-ok' : 'vb-warn');
    fb.innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite.'}</strong> ${ok ? '' : `Answer: <em>${e(answerText(q))}</em>. `}${e(q.explanation)}`;
    resetBtn.hidden = false;
    if (persistIt) setBlockSaved(state, lessonKey, id, { answer: ans, ok });
  };

  checkBtn.addEventListener('click', () => showResult(readAnswer(), true));
  resetBtn.addEventListener('click', () => {
    box.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(i => { i.checked = false; });
    const inp = box.querySelector('.vb-input');
    if (inp) inp.value = '';
    fb.hidden = true;
    resetBtn.hidden = true;
  });

  if (saved && saved.answer != null && answered(q, saved.answer)) {
    if (t === 'single') {
      const r = box.querySelector(`input[value="${saved.answer}"]`);
      if (r) r.checked = true;
    } else if (t === 'multi' && Array.isArray(saved.answer)) {
      for (const v of saved.answer) {
        const c = box.querySelector(`input[value="${v}"]`);
        if (c) c.checked = true;
      }
    } else if (t === 'typed') {
      const inp = box.querySelector('.vb-input');
      if (inp) inp.value = String(saved.answer);
    } else if (t === 'order' && Array.isArray(saved.answer)) {
      const list = box.querySelector('.vb-order-list');
      const byIdx = new Map([...list.children].map(r => [Number(r.dataset.item), r]));
      for (const idx of saved.answer) if (byIdx.has(idx)) list.appendChild(byIdx.get(idx));
    }
    showResult(saved.answer, false);
  }
}

function mountReveal(el, id, cfg) {
  const label = cfg.data?.label || 'Show answer';
  const hideLabel = cfg.data?.hideLabel || 'Hide answer';
  const innerNodes = [...el.childNodes].filter(n => !(n.nodeType === 1 && n.classList?.contains('vb-raw-json')));
  const wrap = document.createElement('div');
  wrap.className = 'vb-reveal-body';
  wrap.id = 'vb-rev-' + id;
  wrap.hidden = true;
  innerNodes.forEach(n => wrap.appendChild(n));

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'button secondary vb-reveal-btn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', wrap.id);
  btn.textContent = label;
  btn.addEventListener('click', () => {
    const open = wrap.hidden;
    wrap.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? hideLabel : label;
  });

  el.prepend(wrap);
  el.prepend(btn);
}

function mountTopology(el, id, cfg, state, lessonKey) {
  const scenarioKey = el.dataset.scenario;
  const base = scenarioKey ? BUILTIN_TOPOLOGIES[scenarioKey] : cfg.data;
  if (!base) return;
  const nodes = base.nodes.map(n => ({ ...n }));
  const links = base.links.map(l => ({ ...l }));
  const tests = base.tests || [];

  const saved = getBlockSaved(state, lessonKey, id);
  if (saved && saved.upMap && typeof saved.upMap === 'object') {
    for (const l of links) if (typeof saved.upMap[l.id] === 'boolean') l.up = saved.upMap[l.id];
  }

  const box = document.createElement('div');
  box.className = 'vb-widget vb-topology';
  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));

  const renderTopo = () => {
    const linksHtml = links.map((l, idx) => {
      const a = nodeById[l.from]?.label || l.from;
      const b = nodeById[l.to]?.label || l.to;
      return `<button type="button" class="vb-link-btn ${l.up ? 'vb-up' : 'vb-down'}" data-link="${idx}" aria-pressed="${!l.up}">
        <span class="vb-link-ends">${e(a)} ↔ ${e(b)}</span>
        <span class="vb-link-meta">${e(l.label)}</span>
        <span class="vb-link-state">${l.up ? 'CONNECTED' : 'DISCONNECTED'}</span>
      </button>`;
    }).join('');

    const testsHtml = tests.map(t => {
      const ok = isReachable(nodes, links, t.from, t.to);
      return `<div class="vb-path-row ${ok ? 'vb-ok' : 'vb-warn'}">
        <span>${e(t.label)}</span>
        <strong>${ok ? 'REACHABLE' : 'BLOCKED'}</strong>
      </div>`;
    }).join('');

    box.innerHTML = `
      <div class="vb-topo-head">
        <span class="vb-badge">INTERACTIVE TOPOLOGY · SIMULATED</span>
        <button type="button" class="button subtle vb-topo-reset">Reset links</button>
      </div>
      ${base.instructions ? `<p class="muted small">${e(base.instructions)}</p>` : ''}
      <div class="vb-topo-links" role="group" aria-label="Network links">${linksHtml}</div>
      <div class="vb-topo-tests" aria-live="polite">${testsHtml}</div>
    `;

    box.querySelectorAll('.vb-link-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const l = links[Number(btn.dataset.link)];
        l.up = !l.up;
        const upMap = Object.fromEntries(links.map(x => [x.id, x.up]));
        setBlockSaved(state, lessonKey, id, { upMap });
        renderTopo();
      });
    });
    box.querySelector('.vb-topo-reset')?.addEventListener('click', () => {
      links.forEach((l, i) => { l.up = base.links[i].up !== false; });
      const upMap = Object.fromEntries(links.map(x => [x.id, x.up]));
      setBlockSaved(state, lessonKey, id, { upMap });
      renderTopo();
    });
  };

  renderTopo();
  el.appendChild(box);
}

function mountSteps(el, id, cfg) {
  const steps = cfg.data?.steps;
  if (!Array.isArray(steps) || !steps.length) return;
  const ol = el.querySelector('ol, ul');
  if (ol) ol.hidden = true;

  let idx = 0;
  const box = document.createElement('div');
  box.className = 'vb-widget vb-steps';

  const draw = () => {
    const s = steps[idx];
    box.innerHTML = `
      <div class="vb-steps-head">
        <span class="vb-badge">STEP ${idx + 1} OF ${steps.length}</span>
        <div class="vb-step-dots" role="tablist" aria-label="Steps">
          ${steps.map((st, i) => `<button type="button" class="vb-step-pill ${i === idx ? 'active' : ''}" data-step="${i}" role="tab" aria-selected="${i === idx}">${i + 1}. ${e(st.title)}</button>`).join('')}
        </div>
      </div>
      <div class="vb-step-card" aria-live="polite">
        <h4>${e(s.title)}</h4>
        <p>${e(s.detail)}</p>
        ${s.fail ? `<p class="vb-step-fail"><strong>If it fails:</strong> ${e(s.fail)}</p>` : ''}
        ${s.check ? `<p class="vb-step-check"><strong>Check with:</strong> <code>${e(s.check)}</code></p>` : ''}
      </div>
      <div class="button-row vb-actions">
        <button type="button" class="button secondary vb-prev" ${idx === 0 ? 'disabled' : ''}>Previous step</button>
        <button type="button" class="button vb-next" ${idx === steps.length - 1 ? 'disabled' : ''}>Next step</button>
      </div>
    `;
    box.querySelectorAll('.vb-step-pill').forEach(b => b.addEventListener('click', () => { idx = Number(b.dataset.step); draw(); }));
    box.querySelector('.vb-prev')?.addEventListener('click', () => { if (idx > 0) { idx--; draw(); } });
    box.querySelector('.vb-next')?.addEventListener('click', () => { if (idx < steps.length - 1) { idx++; draw(); } });
  };
  draw();
  el.appendChild(box);
}

function mountCompare(el, id, cfg) {
  const items = cfg.data?.items;
  if (!Array.isArray(items) || !items.length) return;
  const table = el.querySelector('table, ul');
  if (table) table.hidden = true;

  let active = 0;
  const box = document.createElement('div');
  box.className = 'vb-widget vb-compare';

  const draw = () => {
    const it = items[active];
    const specs = Object.entries(it.specs || {});
    box.innerHTML = `
      <span class="vb-badge">COMPARE OPTIONS</span>
      <div class="vb-compare-tabs" role="tablist" aria-label="Options to compare">
        ${items.map((x, i) => `<button type="button" class="vb-step-pill ${i === active ? 'active' : ''}" data-idx="${i}" role="tab" aria-selected="${i === active}">${e(x.name)}</button>`).join('')}
      </div>
      <div class="vb-compare-card" aria-live="polite">
        <h4>${e(it.name)}</h4>
        <p>${e(it.summary || '')}</p>
        ${specs.length ? `<dl class="vb-specs">${specs.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(String(v))}</dd></div>`).join('')}</dl>` : ''}
        ${it.bestFor ? `<p class="vb-best-for"><strong>Best for:</strong> ${e(it.bestFor)}</p>` : ''}
      </div>
    `;
    box.querySelectorAll('[data-idx]').forEach(b => b.addEventListener('click', () => { active = Number(b.dataset.idx); draw(); }));
  };
  draw();
  el.appendChild(box);
}

function mountFaultFinder(el, id, cfg, state, lessonKey) {
  const faults = cfg.data?.faults;
  const answer = cfg.data?.answer;
  const fix = cfg.data?.fix || '';
  if (!Array.isArray(faults) || !Number.isInteger(answer)) return;
  const ul = el.querySelector('ul, ol');
  if (ul) ul.hidden = true;

  const saved = getBlockSaved(state, lessonKey, id);
  const box = document.createElement('div');
  box.className = 'vb-widget vb-fault';
  box.innerHTML = `
    <span class="vb-badge">FAULT FINDER · SIMULATED</span>
    ${cfg.data?.symptom ? `<div class="vb-symptom"><strong>Symptom:</strong> ${e(cfg.data.symptom)}</div>` : ''}
    <div class="vb-options" role="group" aria-label="Pick the fault">
      ${faults.map((f, i) => `<button type="button" class="vb-choice" data-opt="${i}" aria-pressed="false">${e(f)}</button>`).join('')}
    </div>
    <div class="vb-feedback" aria-live="polite" hidden></div>
  `;
  el.appendChild(box);

  const buttons = [...box.querySelectorAll('.vb-choice')];
  const fb = box.querySelector('.vb-feedback');
  const apply = idx => {
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === idx));
      b.classList.toggle('vb-selected', i === idx);
      b.classList.toggle('vb-correct', i === answer);
      b.classList.toggle('vb-wrong', i === idx && i !== answer);
    });
    const ok = idx === answer;
    fb.hidden = false;
    fb.className = 'vb-feedback ' + (ok ? 'vb-ok' : 'vb-warn');
    fb.innerHTML = `<strong>${ok ? 'Found it.' : 'Check closer:'}</strong> ${e(fix)}`;
  };
  buttons.forEach((btn, i) => btn.addEventListener('click', () => {
    apply(i);
    setBlockSaved(state, lessonKey, id, { choice: i, ok: i === answer });
  }));
  if (saved && Number.isInteger(saved.choice) && saved.choice >= 0 && saved.choice < faults.length) apply(saved.choice);
}

function mountChecklist(el, id, cfg, state, lessonKey) {
  const items = Array.isArray(cfg.data?.items) ? cfg.data.items : cfg.listItems;
  if (!items.length) return;
  const ul = el.querySelector('ul, ol');
  if (ul) ul.hidden = true;

  const saved = getBlockSaved(state, lessonKey, id);
  const checked = new Set(Array.isArray(saved?.checked) ? saved.checked : []);
  const box = document.createElement('div');
  box.className = 'vb-widget vb-checklist';
  box.innerHTML = `
    <span class="vb-badge">CHECKLIST</span>
    <div class="vb-options">${items.map((text, i) => `
      <label class="vb-radio"><input type="checkbox" data-i="${i}" ${checked.has(i) ? 'checked' : ''}><span>${e(text)}</span></label>
    `).join('')}</div>
  `;
  el.appendChild(box);
  box.addEventListener('change', () => {
    const done = [...box.querySelectorAll('input:checked')].map(i => Number(i.dataset.i));
    setBlockSaved(state, lessonKey, id, { checked: done });
  });
}

function mountCheatsheet(el) {
  el.classList.add('vb-cheatsheet');
  const badge = document.createElement('span');
  badge.className = 'vb-badge';
  badge.textContent = 'CHEAT SHEET';
  el.prepend(badge);
}

/**
 * Enhance all .vblock elements inside root and (when cardMode is active) paginate .reader-body into cards.
 * Returns a cleanup function (for Konva labs, etc.).
 */
export function enhanceBlocks(root, { lessonKey = 'page', format = null } = {}) {
  const cleanups = [];
  const state = loadCardState();

  for (const el of [...root.querySelectorAll('.vblock:not([data-enhanced])')]) {
    el.dataset.enhanced = '1';
    const type = el.dataset.type || '';
    const id = el.dataset.id || ('vb-' + Math.random().toString(36).slice(2, 8));
    const cfg = readBlockConfig(el);

    if (type === 'predict') mountPredict(el, id, cfg, state, lessonKey);
    else if (type === 'microcheck') mountMicrocheck(el, id, cfg, state, lessonKey);
    else if (type === 'reveal') mountReveal(el, id, cfg);
    else if (type === 'topology') mountTopology(el, id, cfg, state, lessonKey);
    else if (type === 'steps') mountSteps(el, id, cfg);
    else if (type === 'compare') mountCompare(el, id, cfg);
    else if (type === 'fault-finder') mountFaultFinder(el, id, cfg, state, lessonKey);
    else if (type === 'checklist') mountChecklist(el, id, cfg, state, lessonKey);
    else if (type === 'cheatsheet') mountCheatsheet(el);
    else if (type === 'cellular') mountCellular(el, id);
    else if (type === 'circuit-lab') {
      const mount = document.createElement('div');
      mount.className = 'vb-widget vb-circuit-lab';
      mount.innerHTML = ledLabWidget();
      el.appendChild(mount);
      const leave = bindLedLab(mount);
      if (typeof leave === 'function') cleanups.push(leave);
    } else {
      el.classList.add('vb-fallback');
    }
  }

  if (format === 'cards') {
    const readerBody = root.querySelector('.reader-body');
    if (readerBody && !readerBody.dataset.cardsInit) {
      initCardDeck(readerBody, state, lessonKey);
    }
  }

  return () => { cleanups.forEach(fn => { try { fn(); } catch {} }); };
}

/** Split .reader-body at each <h2> into interactive cards with Next/Prev + "Show all" toggle. */
function initCardDeck(readerBody, state, lessonKey) {
  readerBody.dataset.cardsInit = '1';
  const children = [...readerBody.childNodes];
  const groups = [];
  let current = [];
  let leadingFigure = null;

  for (const node of children) {
    if (node.nodeType === 1 && node.tagName === 'FIGURE' && groups.length === 0 && current.length === 0) {
      leadingFigure = node;
      continue;
    }
    if (node.nodeType === 1 && node.tagName === 'H2') {
      if (current.length) groups.push(current);
      current = [node];
    } else {
      current.push(node);
    }
  }
  if (current.length) groups.push(current);
  if (groups.length < 2) return;
  if (leadingFigure) groups[0].push(leadingFigure);

  readerBody.innerHTML = '';
  const deck = document.createElement('div');
  deck.className = 'card-deck';

  const bar = document.createElement('div');
  bar.className = 'card-bar';

  const nav = document.createElement('div');
  nav.className = 'card-nav';

  const cards = groups.map((nodes, i) => {
    const sec = document.createElement('section');
    sec.className = 'lesson-card';
    sec.dataset.cardIndex = String(i);
    nodes.forEach(n => sec.appendChild(n));
    deck.appendChild(sec);
    return sec;
  });

  readerBody.appendChild(bar);
  readerBody.appendChild(deck);
  readerBody.appendChild(nav);

  let mode = state.viewMode === 'all' ? 'all' : 'cards';
  let idx = Number.isInteger(state.pos[lessonKey]) ? Math.min(state.pos[lessonKey], cards.length - 1) : 0;

  const update = (scrollTop = false) => {
    readerBody.dataset.cardMode = mode;
    cards.forEach((sec, i) => { sec.hidden = mode === 'cards' && i !== idx; });

    bar.innerHTML = `
      <span class="card-counter" aria-live="polite">${mode === 'cards' ? `Card ${idx + 1} of ${cards.length}` : `Showing all ${cards.length} cards`}</span>
      <button type="button" class="button secondary card-mode-btn" data-card-toggle aria-pressed="${mode === 'all'}">${mode === 'all' ? 'Card view' : 'Show all'}</button>
    `;

    bar.querySelector('[data-card-toggle]')?.addEventListener('click', () => {
      mode = mode === 'cards' ? 'all' : 'cards';
      state.viewMode = mode;
      saveCardState(state);
      update(false);
    });

    if (mode === 'cards') {
      nav.hidden = false;
      nav.innerHTML = `
        <button type="button" class="button secondary" data-card-prev ${idx === 0 ? 'disabled' : ''}>Previous card</button>
        ${idx < cards.length - 1
          ? `<button type="button" class="button" data-card-next>Next card</button>`
          : `<a class="button" href="#lesson-quiz" data-card-quiz>Go to end quiz</a>`}
      `;
      nav.querySelector('[data-card-prev]')?.addEventListener('click', () => {
        if (idx > 0) { idx--; state.pos[lessonKey] = idx; saveCardState(state); update(true); }
      });
      nav.querySelector('[data-card-next]')?.addEventListener('click', () => {
        if (idx < cards.length - 1) { idx++; state.pos[lessonKey] = idx; saveCardState(state); update(true); }
      });
      nav.querySelector('[data-card-quiz]')?.addEventListener('click', ev => {
        ev.preventDefault();
        const quizEl = readerBody.closest('article')?.querySelector('.quiz');
        quizEl?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    } else {
      nav.hidden = true;
    }

    if (scrollTop) readerBody.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  update(false);
}
