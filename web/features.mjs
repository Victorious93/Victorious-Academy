// Victorious Framework: interactive learning views (review, drills, packet simulator).
//
// `createFeatures` receives accessors for the shared course and progress state
// from app.js and owns only its own session state. Everything rendered here
// escapes interpolated text and uses CSS classes (the page CSP forbids inline
// styles).

import { escapeHtml as e } from './core.mjs';
import { logActivity } from './goals.mjs';
import { buildCards, buildSession, review, summarize, touchStreak, liveStreak, dayNumber, shuffle, isLeech } from './srs.mjs';
import { DRILL_TYPES, makeDrill, checkAnswer, pickType, recordDrill } from './drills.mjs';
import { journey, SCENARIOS } from './sim.mjs';

const LETTERS = 'ABCD';

export function createFeatures({ main, getCourse, getProgress, getTrackState = () => null, persist, toast }) {
  let cards = null;
  let rv = null;   // review session
  let dr = null;   // drill session
  let sim = { scenario: 'remote', nat: true, ttl: 64, gateway: true, step: 0 };

  const allCards = () => (cards ??= buildCards(getCourse()));
  // Read-only view for scheduling: the core progress plus the separate Academy track progress.
  const view = () => Object.assign(Object.create(getProgress()), { trackState: getTrackState() });
  const root = () => main.querySelector('#feature-root');

  function paint(html, focusSelector = '[data-autofocus]') {
    const el = root();
    if (!el) return;
    el.innerHTML = html;
    el.querySelector(focusSelector)?.focus({ preventScroll: false });
  }

  // ---- shared pieces -------------------------------------------------------

  const head = (kicker, title, lead) =>
    `<div class="page-head"><span class="eyebrow">${e(kicker)}</span><h1>${e(title)}</h1><p class="lead">${e(lead)}</p></div>`;

  const stat = (value, label) => `<div class="stat"><strong>${e(value)}</strong><span>${e(label)}</span></div>`;

  function recordStudy() {
    const p = getProgress();
    logActivity(p, dayNumber());
  }

  // ---- review and flashcards ----------------------------------------------

  function reviewHome() {
    const p = view(), today = dayNumber();
    const s = summarize(allCards(), p, today);
    const available = s.due + Math.min(s.available, 8);
    const streak = liveStreak(p.streak, today);
    const body = available
      ? `<button class="button" data-feature="rv-start" data-autofocus>Start today’s review (${available} card${available === 1 ? '' : 's'})</button>`
      : `<div class="empty">${s.learning + s.mature
          ? 'You are all caught up. Come back when cards fall due, or run a subnet drill.'
          : 'Review cards unlock as you go. Mark a lesson as read or take its checkpoint quiz, and its questions appear here.'}</div>`;
    return `${head('REVIEW', 'Remember it next month, not just today.',
      'Questions you miss return sooner; questions you know come back at longer and longer gaps. Questions from lessons where you missed answers are introduced first.')}
      <div class="stats">${stat(s.due, 'due now')}${stat(s.learning, 'still learning')}${stat(s.mature, 'well known')}${stat(streak ? `${streak} day${streak === 1 ? '' : 's'}` : '—', 'study streak')}</div>
      ${body}
      ${s.leeches ? `<div class="alert">${s.leeches} card${s.leeches === 1 ? ' keeps' : 's keep'} slipping. Re-read the matching lesson, then try again.</div>` : ''}
      <p class="muted small">${s.total} cards in total: core lesson checkpoints, Academy track lesson questions, the final assessment and the glossary. Progress is stored on this device and included in progress backups.</p>`;
  }

  function startReview() {
    const queue = buildSession(allCards(), view(), dayNumber(), { rng: Math.random });
    rv = queue.length ? { queue, pos: 0, presentedPos: -1, retried: new Set(), reviewed: 0, right: 0, order: null, chosen: null, revealed: false } : null;
    paint(rv ? reviewCard() : reviewHome());
  }

  /** Prepare per-card display state exactly once per queue position. */
  function present() {
    const card = rv.queue[rv.pos];
    rv.presentedPos = rv.pos;
    rv.chosen = null;
    rv.revealed = false;
    rv.order = card.type === 'mcq' ? shuffle(card.options.map((_, i) => i)) : null;
  }

  function reviewCard() {
    if (rv.presentedPos !== rv.pos) present();
    const card = rv.queue[rv.pos];
    const progressBar = `<progress value="${rv.pos}" max="${rv.queue.length}" aria-label="Session progress"></progress><p class="muted small">Card ${rv.pos + 1} of ${rv.queue.length}${card.lesson ? ` · Lesson ${card.lesson}` : ''}${card.track ? ` · ${e(card.track.title)}, lesson ${card.track.n}` : ''}</p>`;
    if (card.type === 'term') {
      return `${progressBar}<section class="card flash" aria-live="polite"><span class="tag">${card.kind === 'question' ? 'QUESTION' : 'GLOSSARY'}</span><h2 tabindex="-1" data-autofocus>${e(card.prompt)}</h2>
        ${rv.revealed
          ? `<p class="flash-def">${e(card.definition)}</p><p class="muted small">How well did you recall it?</p><div class="button-row">
              <button class="button danger" data-feature="rv-rate" data-rating="again">Again</button>
              <button class="button secondary" data-feature="rv-rate" data-rating="good">Good</button>
              <button class="button" data-feature="rv-rate" data-rating="easy">Easy</button></div>`
          : `<p class="muted">${card.kind === 'question' ? 'Answer it in your head first.' : 'Say the definition to yourself first.'}</p><button class="button" data-feature="rv-reveal">${card.kind === 'question' ? 'Show answer' : 'Show definition'}</button>`}
        </section><div class="button-row"><button class="button subtle" data-feature="rv-end">End session</button></div>`;
    }
    const answered = rv.chosen !== null;
    const options = rv.order.map((orig, shown) => {
      const picked = answered && rv.chosen === orig, right = answered && orig === card.answer;
      return `<button class="choice ${answered ? (right ? 'right' : picked ? 'wrong' : '') : ''}" data-feature="rv-choose" data-i="${shown}" ${answered ? 'disabled' : ''}>
        <span class="choice-key">${LETTERS[shown]}</span><span>${e(card.options[orig])}</span>${answered && right ? '<span class="sr-only"> (correct answer)</span>' : ''}${picked && !right ? '<span class="sr-only"> (your answer)</span>' : ''}</button>`;
    }).join('');
    const feedback = answered
      ? `<div class="feedback ${rv.chosen === card.answer ? '' : 'wrong'}" aria-live="polite"><strong>${rv.chosen === card.answer ? 'Correct' : 'Not quite'}</strong><p>${e(card.explanation)}</p></div>
         <div class="button-row"><button class="button" data-feature="rv-next" data-autofocus>${rv.pos + 1 < rv.queue.length ? 'Next card' : 'Finish'}</button></div>`
      : '';
    return `${progressBar}<section class="card flash"><span class="tag">QUESTION</span><h2 tabindex="-1" ${answered ? '' : 'data-autofocus'}>${e(card.prompt)}</h2><div class="choices" role="group" aria-label="Answers">${options}</div>${feedback}</section>
      <div class="button-row"><button class="button subtle" data-feature="rv-end">End session</button></div>`;
  }

  function applyRating(card, rating) {
    const p = getProgress();
    p.srs[card.id] = review(p.srs[card.id], rating, dayNumber());
    recordStudy();
    persist();
    rv.reviewed++;
    if (rating !== 'again') rv.right++;
    else if (!rv.retried.has(card.id)) { rv.retried.add(card.id); rv.queue.push(card); }
  }

  function advance() {
    rv.pos++;
    if (rv.pos >= rv.queue.length) { paint(reviewDone()); return; }
    paint(reviewCard());
  }

  function reviewDone() {
    const p = getProgress();
    const pct = rv.reviewed ? Math.round(rv.right / rv.reviewed * 100) : 0;
    const out = `${head('REVIEW', 'Session complete.', `You reviewed ${rv.reviewed} card${rv.reviewed === 1 ? '' : 's'} and recalled ${pct}% of them.`)}
      <div class="stats">${stat(rv.reviewed, 'cards reviewed')}${stat(pct + '%', 'recalled')}${stat(liveStreak(p.streak, dayNumber()) + ' d', 'study streak')}</div>
      <div class="button-row"><a class="button" href="#review" data-autofocus>Back to review</a><a class="button secondary" href="#drills">Practice subnetting</a></div>`;
    rv = null;
    return out;
  }

  // ---- subnet drills -------------------------------------------------------

  function drillsHome() {
    const p = getProgress();
    const d = p.drills;
    const rows = DRILL_TYPES.map(t => {
      const r = d.byType[t.id];
      return `<tr><th scope="row">${e(t.label)}</th><td>${r ? r.a : 0}</td><td>${r ? Math.round(r.c / r.a * 100) + '%' : '—'}</td></tr>`;
    }).join('');
    return `${head('DRILLS', 'Make subnetting automatic.', 'Endless randomized questions with worked answers. Types you find hard appear more often. Do the arithmetic yourself first, then check it.')}
      <div class="stats">${stat(d.attempted, 'questions answered')}${stat(d.attempted ? Math.round(d.correct / d.attempted * 100) + '%' : '—', 'accuracy')}${stat(DRILL_TYPES.length, 'question types')}${stat(liveStreak(p.streak, dayNumber()) ? liveStreak(p.streak, dayNumber()) + ' d' : '—', 'study streak')}</div>
      <form class="card drill-setup" data-feature-form="dr-start"><label class="field-label" for="drill-type">Practice</label>
        <select id="drill-type" name="type" class="field"><option value="mixed">Mixed (focuses on your weak types)</option>${DRILL_TYPES.map(t => `<option value="${t.id}">${e(t.label)}</option>`).join('')}</select>
        <button class="button" data-autofocus>Start drilling</button></form>
      <div class="section-head"><h2>Accuracy by type</h2></div>
      <div class="table-wrap"><table><thead><tr><th>Type</th><th>Answered</th><th>Accuracy</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function nextDrill(typeChoice) {
    const type = typeChoice === 'mixed' ? pickType(getProgress().drills.byType) : typeChoice;
    dr = { mode: typeChoice, drill: makeDrill(type), stage: 'ask', result: null, count: dr?.count ?? 0, right: dr?.right ?? 0 };
  }

  function drillCard() {
    const { drill, stage, result } = dr;
    const label = DRILL_TYPES.find(t => t.id === drill.type).label;
    let input;
    if (drill.kind === 'choice') {
      input = `<div class="choices" role="group" aria-label="Answers">${drill.options.map((o, i) =>
        `<button class="choice ${stage === 'feedback' ? (i === drill.answer ? 'right' : i === result.picked ? 'wrong' : '') : ''}" type="button" data-feature="dr-choose" data-i="${i}" ${stage === 'feedback' ? 'disabled' : ''}><span class="choice-key">${LETTERS[i]}</span><span>${e(o)}</span></button>`).join('')}</div>`;
    } else {
      input = `<form data-feature-form="dr-answer"><label class="field-label" for="drill-answer">Your answer</label>
        <input id="drill-answer" class="field" name="answer" aria-label="Your answer" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" ${stage === 'feedback' ? 'disabled' : 'data-autofocus'} value="${stage === 'feedback' ? e(result.input) : ''}">
        ${stage === 'ask' ? '<button class="button">Check</button>' : ''}</form>`;
    }
    const feedback = stage === 'feedback'
      ? `<div class="feedback ${result.correct ? '' : 'wrong'}" aria-live="polite"><strong>${result.correct ? 'Correct' : `Not quite. Answer: ${e(result.expected)}`}</strong><p>${e(drill.explanation)}</p></div>
         <div class="button-row"><button class="button" data-feature="dr-next" data-autofocus>Next question</button><button class="button subtle" data-feature="dr-end">Stop</button></div>`
      : '<div class="button-row"><button class="button subtle" data-feature="dr-end">Stop</button></div>';
    return `<p class="muted small">This session: ${dr.right} of ${dr.count} correct</p>
      <section class="card flash"><span class="tag">${e(label.toUpperCase())}</span><h2 tabindex="-1">${e(drill.prompt)}</h2>${input}${feedback}</section>`;
  }

  function submitDrill(value) {
    const p = getProgress();
    const result = checkAnswer(dr.drill, value);
    p.drills = recordDrill(p.drills, dr.drill.type, result.correct);
    recordStudy();
    persist();
    dr.count++; if (result.correct) dr.right++;
    dr.stage = 'feedback';
    dr.result = { ...result, input: dr.drill.kind === 'choice' ? '' : String(value), picked: Number(value) };
    paint(drillCard());
  }

  // ---- packet simulator ----------------------------------------------------

  const FIELD_ROWS = [
    ['Ethernet', 'Source MAC', 'srcMac'], ['Ethernet', 'Destination MAC', 'dstMac'],
    ['IP', 'Source IP', 'srcIp'], ['IP', 'Destination IP', 'dstIp'], ['IP', 'TTL', 'ttl'],
    ['TCP', 'Source port', 'srcPort'], ['TCP', 'Destination port', 'dstPort'],
  ];

  function simulatorView() {
    return `${head('SIMULATOR', 'Follow one packet, one hop at a time.',
      'Step through a request and watch which header fields change and which stay constant. Then break something: lower the TTL, remove the gateway, turn NAT off.')}
      <form class="card sim-controls" data-feature-form="sim-form" aria-label="Simulation settings">
        <div><label class="field-label" for="sim-scenario">Scenario</label><select id="sim-scenario" name="scenario" class="field">${Object.entries(SCENARIOS).map(([k, v]) => `<option value="${k}" ${sim.scenario === k ? 'selected' : ''}>${e(v)}</option>`).join('')}</select></div>
        <div><label class="field-label" for="sim-ttl">Starting TTL</label><input id="sim-ttl" name="ttl" class="field" type="number" min="1" max="255" value="${sim.ttl}"></div>
        <label class="check-row"><input type="checkbox" name="nat" aria-label="Home router uses NAT" ${sim.nat ? 'checked' : ''}> <span>Home router uses NAT</span></label>
        <label class="check-row"><input type="checkbox" name="gateway" aria-label="Client has a default gateway" ${sim.gateway ? 'checked' : ''}> <span>Client has a default gateway</span></label>
      </form><div id="sim-output"></div>
      <p class="muted small">Addresses come from the documentation ranges reserved by RFC 5737 and locally administered MAC addresses, so this models no real network.</p>`;
  }

  function simOutput() {
    let steps;
    try { steps = journey(sim); } catch (err) { return `<div class="alert">${e(err.message)}</div>`; }
    sim.step = Math.min(sim.step, steps.length - 1);
    const s = steps[sim.step];
    const hops = sim.scenario === 'local' ? ['Client', 'Printer'] : ['Client', 'Home router', 'ISP router', 'Web server'];
    const rows = s.frame ? FIELD_ROWS.map(([layer, name, key]) => {
      const changed = s.changed.includes(key);
      return `<tr class="${changed ? 'changed' : ''}"><td>${layer}</td><th scope="row">${name}</th><td><code>${e(s.frame[key])}</code></td><td>${changed ? '<span class="badge">changed</span>' : ''}</td></tr>`;
    }).join('') : '';
    return `<ol class="hops" aria-label="Path">${hops.map(h => `<li ${h === s.where ? 'aria-current="step" class="active"' : ''}>${e(h)}</li>`).join('')}</ol>
      <section class="card sim-step ${s.failed ? 'failed' : s.delivered ? 'delivered' : ''}" aria-live="polite">
        <span class="tag">STEP ${sim.step + 1} OF ${steps.length} · ${e(s.where.toUpperCase())}</span><h2>${e(s.title)}</h2><p>${e(s.text)}</p>
        ${rows ? `<div class="table-wrap"><table class="packet"><caption class="sr-only">Packet headers at this step</caption><thead><tr><th>Layer</th><th>Field</th><th>Value</th><th><span class="sr-only">Change</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      </section>
      <div class="button-row"><button class="button secondary" data-feature="sim-prev" ${sim.step === 0 ? 'disabled' : ''}>Previous step</button><button class="button" data-feature="sim-next" ${sim.step === steps.length - 1 ? 'disabled' : ''}>Next step</button><button class="button subtle" data-feature="sim-reset">Restart</button></div>`;
  }

  function refreshSim() {
    const out = main.querySelector('#sim-output');
    if (out) out.innerHTML = simOutput();
  }

  // ---- events --------------------------------------------------------------

  main.addEventListener('click', ev => {
    const b = ev.target.closest('[data-feature]');
    if (!b || b.disabled) return;
    switch (b.dataset.feature) {
      case 'rv-start': startReview(); break;
      case 'rv-end': rv = null; paint(reviewHome()); break;
      case 'rv-reveal': rv.revealed = true; paint(reviewCard()); break;
      case 'rv-choose': {
        const card = rv.queue[rv.pos];
        rv.chosen = rv.order[Number(b.dataset.i)];
        applyRating(card, rv.chosen === card.answer ? 'good' : 'again');
        paint(reviewCard());
        break;
      }
      case 'rv-rate': applyRating(rv.queue[rv.pos], b.dataset.rating); advance(); break;
      case 'rv-next': advance(); break;
      case 'dr-choose': submitDrill(b.dataset.i); break;
      case 'dr-next': nextDrill(dr.mode); paint(drillCard()); break;
      case 'dr-end': dr = null; paint(drillsHome()); break;
      case 'sim-next': sim.step++; refreshSim(); break;
      case 'sim-prev': sim.step = Math.max(0, sim.step - 1); refreshSim(); break;
      case 'sim-reset': sim.step = 0; refreshSim(); break;
      default: return;
    }
  });

  main.addEventListener('submit', ev => {
    const form = ev.target.closest('[data-feature-form]');
    if (!form) return;
    ev.preventDefault();
    if (form.dataset.featureForm === 'dr-start') {
      dr = null;
      nextDrill(new FormData(form).get('type'));
      paint(drillCard());
    } else if (form.dataset.featureForm === 'dr-answer' && dr?.stage === 'ask') {
      submitDrill(new FormData(form).get('answer'));
    }
  });

  // Apply settings as they are edited ('input'), and ignore the browser's later
  // 'change' on blur when nothing differs. Re-rendering on blur would replace the
  // button the user is tapping and swallow that tap.
  main.addEventListener('input', ev => {
    const form = ev.target.closest('[data-feature-form="sim-form"]');
    if (!form) return;
    const fd = new FormData(form);
    const next = { scenario: String(fd.get('scenario')), ttl: Number(fd.get('ttl')), nat: fd.has('nat'), gateway: fd.has('gateway') };
    if (Object.keys(next).every(k => next[k] === sim[k])) return;
    sim = { ...next, step: 0 };
    refreshSim();
  });

  // ---- public surface ------------------------------------------------------

  return {
    /** Markup for #review, #drills or #simulator. */
    view(route) {
      const inner = route === 'review' ? (rv ? reviewCard() : reviewHome())
        : route === 'drills' ? (dr ? drillCard() : drillsHome())
        : simulatorView();
      return `<div id="feature-root">${inner}</div>`;
    },
    /** Start a review session over the given card ids (the mistakes notebook). Ratings update the normal schedule. */
    startCustom(ids) {
      const set = new Set(ids), queue = allCards().filter(c => set.has(c.id)).slice(0, 24);
      rv = queue.length ? { queue, pos: 0, presentedPos: -1, retried: new Set(), reviewed: 0, right: 0, order: null, chosen: null, revealed: false } : null;
      paint(rv ? reviewCard() : reviewHome());
    },
    /** Called after the view is in the DOM. */
    afterRender(route) {
      if (route === 'simulator') refreshSim();
      main.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
    },
    /** Leaving a view abandons its in-progress session (progress is already saved per card). */
    leave() { rv = null; dr = null; },
    dueCount() { return summarize(allCards(), view(), dayNumber()).due; },
    /** Compact "today" band for the overview page. */
    todayBand() {
      const p = view(), today = dayNumber();
      const s = summarize(allCards(), p, today), streak = liveStreak(p.streak, today);
      const msg = s.due ? `${s.due} card${s.due === 1 ? '' : 's'} due for review` : s.available ? `${s.available} new card${s.available === 1 ? '' : 's'} ready` : 'Finish a lesson to unlock review cards';
      return `<div class="flow-band today-band"><div><h3>Today</h3><p>${e(msg)}${streak ? ` · ${streak}-day streak` : ''}</p></div><div class="button-row"><a class="button" href="#review">Review</a><a class="button secondary" href="#drills">Subnet drills</a></div></div>`;
    },
    /** Extra statistics for the progress page. */
    progressExtras() {
      const p = view(), today = dayNumber();
      const s = summarize(allCards(), p, today);
      const d = p.drills;
      return `<div class="section-head"><h2>Retention and practice</h2></div><div class="stats">${stat(s.mature, 'cards well known')}${stat(s.due, 'cards due now')}${stat(p.streak.best + ' d', 'best study streak')}${stat(d.attempted ? Math.round(d.correct / d.attempted * 100) + '%' : '—', `drill accuracy (${d.attempted})`)}</div>`;
    },
    isLeech,
  };
}
