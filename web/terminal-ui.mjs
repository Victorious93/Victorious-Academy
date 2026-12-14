// Victorious Framework: practice terminal page (#terminal). The model is in terminal.mjs.
// Solved scenarios are remembered on this device under their own storage key (not in progress backups).
import { escapeHtml as e } from './core.mjs';
import { SCENARIOS, freshState, runSafe, grade } from './terminal.mjs';

export const TERMINAL_KEY = 'victorious-terminal-v1';
let session = null;

export function loadSolved(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage.getItem(TERMINAL_KEY) || 'null');
    const out = {};
    for (const id of Object.keys(SCENARIOS)) if (raw?.solved?.[id] === true) out[id] = true;
    return out;
  } catch { return {}; }
}
function saveSolved(solved) { try { localStorage.setItem(TERMINAL_KEY, JSON.stringify({ solved })); } catch { /* still shown this session */ } }

const prompt = 'learner@practice:~$ ';

export function terminalView() {
  const id = session?.state.scenario ?? 'practice';
  session ??= { state: freshState(id), log: [] };
  const solved = loadSolved(), sc = SCENARIOS[id];
  return '<div class="page-head"><span class="eyebrow">PRACTICE TERMINAL</span><h1>Diagnose a network from the command line.</h1><p class="lead">A simulated terminal over a small practice network. Type the commands the lessons teach, read the output, then repair the client.</p></div>'
    + '<div class="alert"><strong>Simulated.</strong> Nothing here runs a real command or touches a real network. The addresses are documentation ranges and the outputs are shortened models of the real tools.</div>'
    + '<form class="card terminal-controls" data-term-form="scenario"><label class="field-label" for="term-scenario">Scenario</label><select id="term-scenario" class="field">'
    + Object.entries(SCENARIOS).map(([k, v]) => '<option value="' + k + '"' + (k === id ? ' selected' : '') + '>' + e(v.title) + (solved[k] ? ' (solved)' : '') + '</option>').join('') + '</select>'
    + '<p class="ticket"><strong>Ticket:</strong> ' + e(sc.ticket) + '</p><div class="button-row">' + (id === 'practice' ? '' : '<button type="button" class="button" data-term="check">Check my fix</button>') + '<button type="button" class="button secondary" data-term="reset">Reset scenario</button></div><div class="term-result" aria-live="polite"></div></form>'
    + '<section class="terminal" aria-label="Simulated terminal"><pre class="term-out" role="log" aria-live="polite" tabindex="0">' + e(session.log.join('\n') || 'Type help to list the commands.') + '</pre>'
    + '<form class="term-input" data-term-form="cmd"><label for="term-cmd" class="term-prompt">' + e(prompt) + '</label><input id="term-cmd" class="field" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" aria-label="Command"><button class="button" type="submit">Run</button></form></section>'
    + '<p class="muted small">Network: this client 192.0.2.10, gateway 192.0.2.1, printer 192.0.2.50, DNS server 192.0.2.53, web server ' + 'www.example.com (198.51.100.20).</p>';
}

function repaint(main) {
  const out = main.querySelector('.term-out');
  out.textContent = session.log.join('\n');
  out.scrollTop = out.scrollHeight;
}

export function bindTerminal(main) {
  main.querySelector('#term-cmd')?.focus({ preventScroll: true });
  if (main.dataset.termBound) return;
  main.dataset.termBound = '1';
  main.addEventListener('submit', ev => {
    const f = ev.target.closest('[data-term-form="cmd"]');
    if (!f) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    const input = f.querySelector('#term-cmd'), line = input.value.slice(0, 200);
    input.value = '';
    const r = runSafe(session.state, line);
    session.state = r.state;
    if (r.clear) session.log = []; else session.log.push(prompt + line, ...(r.out ? [r.out] : []));
    session.log = session.log.slice(-400);
    repaint(main);
  }, true);
  main.addEventListener('change', ev => {
    if (ev.target.id !== 'term-scenario') return;
    session = { state: freshState(ev.target.value), log: [] };
    main.querySelector('#feature-terminal').innerHTML = terminalView();
    main.querySelector('#term-scenario').focus();
  });
  main.addEventListener('click', ev => {
    const b = ev.target.closest('[data-term]');
    if (!b) return;
    if (b.dataset.term === 'reset') { session = { state: freshState(session.state.scenario), log: [] }; main.querySelector('#feature-terminal').innerHTML = terminalView(); main.querySelector('#term-cmd').focus(); return; }
    const g = grade(session.state), box = main.querySelector('.term-result');
    if (g.fixed) { const solved = { ...loadSolved(), [session.state.scenario]: true }; saveSolved(solved); }
    box.innerHTML = g.fixed
      ? '<div class="feedback"><strong>Fixed.</strong><p>The client now matches the working network. You used ' + g.commands + ' command' + (g.commands === 1 ? '' : 's') + '. Confirm it yourself: ping www.example.com.</p></div>'
      : '<div class="feedback wrong"><strong>Not fixed yet.</strong>' + g.problems.map(p => '<p>' + e(p) + '</p>').join('') + '</div>';
  });
}
