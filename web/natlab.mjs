// Victorious Framework: interactive NAT lab diagram for lesson 22 (Konva, web/vendor/konva, MIT).
//
// Every value below comes from lesson 22's "Lab: NAT you can watch" and the lab kit's nat scenario
// (labkit/labs/netlab.py). tests/natlab.test.mjs checks that, and checks that the text table inside the
// lesson's ::: {.vnatlab} block (the accessible version) says the same thing.
export const KONVA_URL = './vendor/konva/konva.min.js';

export const NAT_LAB = {
  devices: [
    { id: 'c1', name: 'Client 1', ns: 'vn-c1', lines: ['10.30.0.11/24'], zone: 'inside' },
    { id: 'c2', name: 'Client 2', ns: 'vn-c2', lines: ['10.30.0.12/24'], zone: 'inside' },
    { id: 'nat', name: 'Router', ns: 'vn-nat', lines: ['inside 10.30.0.1/24', 'outside 198.51.100.1/24'], zone: 'router' },
    { id: 'out', name: 'Outside host', ns: 'vn-out', lines: ['198.51.100.20/24', 'web server :8080'], zone: 'outside' },
  ],
  slots: [
    { id: 'in1', zone: 'inside', label: 'Inside 10.30.0.0/24' },
    { id: 'in2', zone: 'inside', label: 'Inside 10.30.0.0/24' },
    { id: 'rt', zone: 'router', label: 'Router' },
    { id: 'wan', zone: 'outside', label: 'Outside 198.51.100.0/24' },
  ],
  // The recorded run: both clients used source port 45539; the router kept it for one and changed it for the other.
  flows: [
    { id: 'c1', from: 'c1', before: '10.30.0.11:45539 → 198.51.100.20:8080', after: '198.51.100.1:45539 → 198.51.100.20:8080',
      reply: '198.51.100.20:8080 → 198.51.100.1:45539', replyInside: '198.51.100.20:8080 → 10.30.0.11:45539', note: 'The router kept source port 45539.' },
    { id: 'c2', from: 'c2', before: '10.30.0.12:45539 → 198.51.100.20:8080', after: '198.51.100.1:35877 → 198.51.100.20:8080',
      reply: '198.51.100.20:8080 → 198.51.100.1:35877', replyInside: '198.51.100.20:8080 → 10.30.0.12:45539', note: 'Port 45539 on 198.51.100.1 was already taken by Client 1, so the router chose 35877.' },
  ],
  unsolicited: { before: '198.51.100.20 → 198.51.100.1:8080', result: 'No mapping matches and there is no port forward. The router has no service on port 8080, so it refuses the connection itself. No inside host sees it.' },
};

const ZONE_HINT = { inside: 'the inside network, 10.30.0.0/24', router: 'the router position between the two networks', outside: 'the outside network, 198.51.100.0/24' };

/** Pure placement rule, shared by dragging and by the menus. */
export function placementResult(device, slot, occupied) {
  if (!slot) return { ok: false, message: device.name + ' is back in the parts tray.' };
  if (occupied && occupied !== device.id) return { ok: false, message: 'That position is already taken.' };
  if (device.zone !== slot.zone) return { ok: false, message: device.name + ' does not go there. It belongs on ' + ZONE_HINT[device.zone] + '.' };
  return { ok: true, message: device.name + ' placed on ' + ZONE_HINT[slot.zone] + '.' };
}

/** The ordered steps the learner sees for one flow. */
export function flowSteps(flow) {
  const who = NAT_LAB.devices.find(d => d.id === flow.from).name;
  return [
    who + ' sends ' + flow.before + '.',
    'The router masquerades it on its outside interface: ' + flow.after + '. ' + flow.note,
    'The outside host answers ' + flow.reply + '.',
    'The reply matches the mapping, so the router translates it back: ' + flow.replyInside + '.',
  ];
}

const reduced = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const C = { bg: '#0B0F1A', panel: '#111827', cyan: '#00E5FF', magenta: '#FF2BD6', text: '#EAF2FF', muted: '#A8B6CE', line: '#26324D' };
let active = null;
export function stopNatLabs() { if (active) { try { active.destroy(); } catch { /* gone */ } active = null; } }

function h(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

export async function enhanceNatLabs(root) {
  const block = root.querySelector('.vnatlab:not([data-enhanced])');
  if (!block) return 0;
  let Konva = null;
  try { await import(KONVA_URL); Konva = globalThis.Konva ?? null; } catch { Konva = null; }
  if (!Konva) { block.dataset.enhanced = 'no-canvas'; return 0; } // the text tables stay as the lab's diagram
  block.dataset.enhanced = 'true';
  mount(block, Konva);
  return 1;
}

function mount(block, Konva) {
  const wrap = h('div', 'vnat-figure');
  const holder = h('div', 'vnat-stage');
  holder.setAttribute('aria-hidden', 'true'); // the menus, buttons, status line and tables below are the accessible version
  const status = h('p', 'muted small vnat-status');
  status.setAttribute('aria-live', 'polite');
  const menus = h('div', 'vnat-menus');
  const actions = h('div', 'button-row vnat-actions');
  const caption = block.querySelector('p');
  wrap.append(holder, menus, actions, status);
  block.insertBefore(wrap, caption ? caption.nextSibling : block.firstChild);
  block.insertBefore(h('p', 'muted small', 'Text version of this diagram:'), wrap.nextSibling);

  const width = Math.max(300, holder.clientWidth || 600);
  const narrow = width < 560;
  const cardW = narrow ? Math.floor((width - 40) / 2) : Math.floor((width - 70) / 4);
  const cardH = 66;
  const height = narrow ? 470 : 330;
  const stage = new Konva.Stage({ container: holder, width, height });
  active = stage;
  const layer = new Konva.Layer();
  stage.add(layer);
  layer.add(new Konva.Rect({ x: 0, y: 0, width, height, fill: C.bg }));
  layer.add(new Konva.Text({ x: 10, y: 8, text: 'Parts tray: drag each device to its place', fontSize: 12, fill: C.muted }));

  // Tray positions (top) and slot positions (below), both for wide and narrow screens.
  const trayY = 26, gap = 10;
  const tray = NAT_LAB.devices.map((d, i) => narrow ? { x: 10 + (i % 2) * (cardW + 20), y: trayY + Math.floor(i / 2) * (cardH + gap) } : { x: 10 + i * (cardW + 16), y: trayY });
  const top = narrow ? trayY + 2 * (cardH + gap) + 26 : trayY + cardH + 46;
  const slotPos = narrow
    ? { in1: { x: 10, y: top }, in2: { x: 30 + cardW, y: top }, rt: { x: Math.floor((width - cardW) / 2), y: top + cardH + 50 }, wan: { x: Math.floor((width - cardW) / 2), y: top + 2 * (cardH + 50) } }
    : { in1: { x: 10, y: top }, in2: { x: 10, y: top + cardH + 30 }, rt: { x: Math.floor((width - cardW) / 2), y: top + Math.floor((cardH + 30) / 2) }, wan: { x: width - cardW - 10, y: top + Math.floor((cardH + 30) / 2) } };

  const wires = new Konva.Group();
  layer.add(wires);
  const slotShapes = {};
  for (const s of NAT_LAB.slots) {
    const p = slotPos[s.id];
    const g = new Konva.Group({ x: p.x, y: p.y, name: 'slot-' + s.id });
    g.add(new Konva.Rect({ width: cardW, height: cardH, cornerRadius: 10, stroke: s.zone === 'outside' ? C.magenta : C.cyan, strokeWidth: 1.5, dash: [6, 5], opacity: 0.8 }));
    g.add(new Konva.Text({ width: cardW, y: cardH / 2 - 7, text: s.label, fontSize: 11, align: 'center', fill: C.muted }));
    layer.add(g);
    slotShapes[s.id] = g;
  }

  const placed = {}; // slot id -> device id
  const where = {};  // device id -> slot id
  const nodes = {};
  const say = text => { status.textContent = text; };
  const anim = (node, attrs, secs, done) => {
    if (reduced()) { node.setAttrs(attrs); layer.batchDraw(); done?.(); return; }
    new Konva.Tween({ node, duration: secs, easing: Konva.Easings.EaseInOut, ...attrs, onFinish: () => done?.() }).play();
  };
  const center = id => { const p = slotPos[id]; return [p.x + cardW / 2, p.y + cardH / 2]; };
  const complete = () => NAT_LAB.slots.every(s => placed[s.id]);
  const drawWires = () => {
    wires.destroyChildren();
    for (const a of ['in1', 'in2', 'wan']) if (placed[a] && placed.rt) {
      const [x1, y1] = center(a), [x2, y2] = center('rt');
      wires.add(new Konva.Line({ points: [x1, y1, x2, y2], stroke: a === 'wan' ? C.magenta : C.cyan, strokeWidth: 2.5, shadowColor: a === 'wan' ? C.magenta : C.cyan, shadowBlur: 8 }));
    }
    wires.moveToBottom(); wires.moveUp();
    buttons.forEach(b => { b.disabled = !complete(); });
    layer.batchDraw();
  };

  for (const [i, d] of NAT_LAB.devices.entries()) {
    const g = new Konva.Group({ x: tray[i].x, y: tray[i].y, draggable: true, name: 'device-' + d.id });
    const color = d.zone === 'outside' ? C.magenta : C.cyan;
    g.add(new Konva.Rect({ width: cardW, height: cardH, cornerRadius: 10, fill: C.panel, stroke: color, strokeWidth: 2, shadowColor: color, shadowBlur: 10 }));
    g.add(new Konva.Text({ x: 8, y: 7, width: cardW - 16, text: d.name + ' (' + d.ns + ')', fontSize: 12, fontStyle: 'bold', fill: C.text }));
    g.add(new Konva.Text({ x: 8, y: 25, width: cardW - 16, text: d.lines.join('\n'), fontSize: 11, lineHeight: 1.3, fill: C.muted }));
    g.on('dragend', () => {
      const pos = g.position();
      const hit = NAT_LAB.slots.find(s => Math.abs(slotPos[s.id].x - pos.x) < cardW * 0.6 && Math.abs(slotPos[s.id].y - pos.y) < cardH * 0.7);
      place(d, hit ?? null);
    });
    g.on('mouseenter', () => { stage.container().style.cursor = 'grab'; });
    g.on('mouseleave', () => { stage.container().style.cursor = 'default'; });
    layer.add(g);
    nodes[d.id] = g;
  }

  const selects = {};
  function place(d, slot, fromMenu = false) {
    const r = placementResult(d, slot, slot ? placed[slot.id] : null);
    const prev = where[d.id];
    if (r.ok) {
      if (prev) delete placed[prev];
      placed[slot.id] = d.id; where[d.id] = slot.id;
      anim(nodes[d.id], slotPos[slot.id], 0.25);
    } else {
      if (prev && slot === null) { delete placed[prev]; delete where[d.id]; }
      const back = where[d.id] ? slotPos[where[d.id]] : tray[NAT_LAB.devices.indexOf(d)];
      anim(nodes[d.id], back, 0.3);
    }
    if (selects[d.id]) selects[d.id].value = where[d.id] ?? '';
    drawWires();
    say(r.message + (complete() ? ' Everything is in place: send a connection with the buttons below.' : ''));
    return r.ok;
  }

  for (const d of NAT_LAB.devices) {
    const label = h('label', 'vnat-menu');
    label.append(h('span', null, 'Place ' + d.name + ' (' + d.lines.join(', ') + ')'));
    const sel = h('select', 'field');
    sel.append(new Option('In the parts tray', ''));
    for (const s of NAT_LAB.slots) sel.append(new Option(s.label + (s.id === 'in1' ? ', first position' : s.id === 'in2' ? ', second position' : ''), s.id));
    sel.addEventListener('change', () => place(d, NAT_LAB.slots.find(s => s.id === sel.value) ?? null, true));
    selects[d.id] = sel;
    label.append(sel);
    menus.append(label);
  }

  const packet = new Konva.Group({ visible: false });
  const dot = new Konva.Circle({ radius: 7, fill: C.cyan, shadowColor: C.cyan, shadowBlur: 14 });
  const tag = new Konva.Text({ x: -90, y: 10, width: 180, align: 'center', fontSize: 11, fill: C.text, padding: 3 });
  packet.add(dot, tag);
  layer.add(packet);

  let busy = false;
  function run(steps, legs) {
    if (busy) return; busy = true;
    let i = 0;
    const next = () => {
      if (i >= legs.length) { busy = false; packet.visible(false); layer.batchDraw(); say(steps.map((s, n) => (n + 1) + '. ' + s).join(' ')); return; }
      const [fromSlot, toSlot, text, color] = legs[i];
      const [x1, y1] = center(fromSlot), [x2, y2] = center(toSlot);
      tag.text(text); dot.fill(color); dot.shadowColor(color);
      packet.position({ x: x1, y: y1 }); packet.visible(true); packet.moveToTop();
      say('Step ' + (i + 1) + ' of ' + steps.length + ': ' + steps[i]);
      i++;
      anim(packet, { x: x2, y: y2 }, 1.1, () => setTimeout(next, reduced() ? 0 : 500));
    };
    next();
  }
  const slotOf = id => where[id];
  const buttons = [];
  for (const f of NAT_LAB.flows) {
    const b = h('button', 'button secondary', 'Send from ' + NAT_LAB.devices.find(d => d.id === f.from).name);
    b.type = 'button';
    b.addEventListener('click', () => {
      const steps = flowSteps(f), s = slotOf(f.from);
      run(steps, [[s, 'rt', f.before, C.cyan], ['rt', 'wan', f.after, C.magenta], ['wan', 'rt', f.reply, C.magenta], ['rt', s, f.replyInside, C.cyan]]);
    });
    buttons.push(b);
  }
  const u = h('button', 'button secondary', 'Try an unsolicited inbound connection');
  u.type = 'button';
  u.addEventListener('click', () => run(['The outside host tries ' + NAT_LAB.unsolicited.before + '.', NAT_LAB.unsolicited.result], [['wan', 'rt', NAT_LAB.unsolicited.before, C.magenta], ['rt', 'wan', 'refused by the router', C.magenta]]));
  buttons.push(u);
  const reset = h('button', 'button secondary', 'Reset');
  reset.type = 'button';
  reset.addEventListener('click', () => { for (const d of NAT_LAB.devices) place(d, null); say('All devices are back in the parts tray.'); });
  actions.append(...buttons, reset);
  drawWires();
  say('Drag each device to its place, or use the menus. Then send a connection.');
}
