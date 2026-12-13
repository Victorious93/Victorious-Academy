// Victorious Framework: practice exam and progress certificate pages (#exam, #certificate).
// Results and the name on the certificate are kept on this device under their own key (not in progress backups).
import { escapeHtml as e } from './core.mjs';
import { dayNumber } from './srs.mjs';
import { LENGTHS, MINUTES, EXAM_KEY, sources, assemble, gradeExam, sanitizeResults, clock } from './exam.mjs';

let exam = null, timer = null, result = null;
const LABEL = 'Practice exam from course content. Not an official exam, and not mapped to any certification’s objectives.';

export function loadExamStore(storage = globalThis.localStorage) {
  try { return sanitizeResults(JSON.parse(storage.getItem(EXAM_KEY) || 'null')); } catch { return sanitizeResults(null); }
}
function saveStore(s) { try { localStorage.setItem(EXAM_KEY, JSON.stringify(s)); } catch { /* shown this session only */ } }
const stopTimer = () => { clearInterval(timer); timer = null; };
const head = (k, t, l) => '<div class="page-head"><span class="eyebrow">' + e(k) + '</span><h1>' + e(t) + '</h1><p class="lead">' + e(l) + '</p></div>';

function setupHtml(course) {
  const store = loadExamStore();
  return head('PRACTICE EXAMS', 'Test yourself against the clock.', 'Questions are drawn from the course’s own quizzes and assessments, spread across every level or lesson of the source you pick.')
    + '<div class="alert"><strong>Practice only.</strong> ' + e(LABEL) + '</div>'
    + '<form class="card exam-setup" data-exam-form="setup"><label class="field-label" for="exam-source">Questions from</label><select id="exam-source" class="field">' + sources(course).map(s => '<option value="' + e(s.id) + '">' + e(s.title) + '</option>').join('') + '</select>'
    + '<label class="field-label" for="exam-length">Number of questions</label><select id="exam-length" class="field">' + LENGTHS.map(n => '<option value="' + n + '"' + (n === 20 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>'
    + '<label class="field-label" for="exam-minutes">Time limit</label><select id="exam-minutes" class="field">' + MINUTES.map(m => '<option value="' + m + '"' + (m === 30 ? ' selected' : '') + '>' + (m ? m + ' minutes' : 'Untimed') + '</option>').join('') + '</select>'
    + '<div class="button-row"><button class="button" type="submit">Start practice exam</button><a class="button secondary" href="#certificate">Progress certificate</a></div><p class="muted small">Leaving this page ends an exam in progress without saving it. When time runs out the exam is submitted and unanswered questions count as wrong. The recommended pass mark is 80%.</p></form>'
    + (store.results.length ? '<div class="section-head"><h2>Recent results</h2></div><div class="lesson-list">' + store.results.map(r => '<div class="lesson-row"><span class="lesson-number">' + Math.round(r.score / r.total * 100) + '%</span><div><h3>' + e(r.title) + '</h3><p>' + r.score + ' of ' + r.total + ' · ' + (r.minutes ? r.minutes + '-minute limit' : 'untimed') + ' · took ' + clock(r.seconds) + '</p></div></div>').join('') + '</div>' : '');
}

function examHtml() {
  const left = exam.minutes ? Math.max(0, exam.minutes * 60 - Math.floor((Date.now() - exam.startedAt) / 1000)) : null;
  return '<div class="exam-bar"><span class="tag">PRACTICE EXAM</span><span>' + exam.items.length + ' questions</span>' + (left !== null ? '<span class="exam-timer" role="timer" aria-label="Time remaining">' + clock(left) + '</span>' : '<span>Untimed</span>') + '</div>'
    + '<form class="quiz" data-exam-form="answers" aria-label="Practice exam"><p class="muted small">' + e(LABEL) + '</p>'
    + exam.items.map((x, i) => '<fieldset class="question" data-q="' + i + '"><legend>' + (i + 1) + '. ' + e(x.q.question) + '</legend>' + x.q.options.map((o, j) => '<label class="option"><input type="radio" name="q' + i + '" value="' + j + '"' + (exam.answers[i] === j ? ' checked' : '') + '><span>' + e(o) + '</span></label>').join('') + '</fieldset>').join('')
    + '<div class="button-row"><button class="button" type="submit">Submit exam</button><button class="button subtle" type="button" data-exam="quit">Quit without saving</button></div><div class="quiz-result" aria-live="polite"></div></form>';
}

function resultHtml() {
  const r = result;
  return head('PRACTICE EXAM RESULT', r.score + ' of ' + r.total + ' · ' + r.pct + '%', (r.passed ? 'At or above the 80% practice mark.' : 'Below the 80% practice mark.') + (r.timedOut ? ' Time ran out; unanswered questions count as wrong.' : ''))
    + '<div class="alert">' + e(LABEL) + '</div>'
    + '<div class="section-head"><h2>Weak-area report</h2></div><p class="muted small">Weakest areas first. Each links back to where the questions came from.</p><div class="mastery-list">'
    + r.areas.map(a => '<div class="mastery-row"><div class="mastery-head"><a href="' + e(a.href) + '">' + e(a.area) + '</a><span class="tag">' + a.correct + '/' + a.total + ' · ' + a.pct + '%</span></div><progress value="' + a.pct + '" max="100" aria-label="' + e(a.area) + ' ' + a.pct + ' percent"></progress></div>').join('') + '</div>'
    + (r.missed.length ? '<div class="section-head"><h2>Questions to review</h2></div>' + r.missed.map(m => '<div class="feedback wrong"><strong>' + e(m.q.question) + '</strong><p>' + (m.chosen === null ? 'Not answered' : 'Your answer: ' + e(m.q.options[m.chosen])) + '</p><p>Answer: ' + e(m.q.options[m.q.answer]) + '</p><span>' + e(m.q.explanation) + '</span></div>').join('') : '')
    + '<div class="button-row"><button class="button" data-exam="again">New practice exam</button><a class="button secondary" href="#certificate">Progress certificate</a></div>';
}

/** #certificate: a personal progress record built from this device's data. */
export function certificateView({ course, progress, trackState }) {
  const store = loadExamStore();
  const quizzes = Object.values(progress.quizzes), qc = quizzes.reduce((s, q) => s + q.score, 0), qt = quizzes.reduce((s, q) => s + q.total, 0);
  const tracksDone = (course.tracks ?? []).filter(t => (trackState?.done?.[t.id] ?? []).length === t.lessons.length).map(t => t.title);
  const best = {};
  for (const r of store.results) if (!best[r.title] || r.score / r.total > best[r.title].score / best[r.title].total) best[r.title] = r;
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return '<div class="no-print">' + head('PROGRESS CERTIFICATE', 'A record of your work.', 'Generated on this device from your own progress. Add your name, then print or save it, or take a screenshot in the Android app.')
    + '<form class="card" data-exam-form="name"><label class="field-label" for="cert-name">Name on the certificate</label><input id="cert-name" class="field" maxlength="80" autocomplete="name" value="' + e(store.name) + '"><div class="button-row"><button class="button" type="submit">Save name</button><button class="button secondary" type="button" data-exam="print">Print or save as PDF</button></div><p class="muted small">Printing needs a browser. The Android app may not offer printing, so a screenshot is the reliable way to keep a copy there.</p></form></div>'
    + '<article class="certificate" aria-label="Progress certificate"><p class="eyebrow">VICTORIOUS NETWORKING ACADEMY</p><h2>Certificate of progress</h2><p class="cert-name">' + e(store.name || 'Your name') + '</p><p>has recorded the following study progress, as of ' + e(date) + ':</p><ul>'
    + '<li>' + progress.completed.length + ' of ' + course.lessons.length + ' core lessons marked read</li>'
    + '<li>Lesson quizzes: ' + (qt ? Math.round(qc / qt * 100) + '% of ' + qt + ' attempted questions correct' : 'none attempted yet') + '</li>'
    + '<li>Final assessment: ' + (progress.final ? progress.final.score + ' of ' + progress.final.total : 'not taken') + '</li>'
    + '<li>' + progress.labs.length + ' of ' + course.labs.length + ' practice labs recorded</li>'
    + '<li>Academy tracks with every lesson read: ' + (tracksDone.length ? e(tracksDone.join(', ')) : 'none yet') + '</li>'
    + Object.values(best).map(r => '<li>Best practice exam, ' + e(r.title) + ': ' + r.score + ' of ' + r.total + '</li>').join('')
    + '</ul><p class="cert-note">Self-reported study record generated by the app from this device’s data. It is not an official certificate, qualification or exam result. Original course by Victorious.</p></article>';
}

export function examView(course) {
  if (exam) return '<div id="exam-root">' + examHtml() + '</div>';
  if (result) return '<div id="exam-root">' + resultHtml() + '</div>';
  return '<div id="exam-root">' + setupHtml(course) + '</div>';
}

/** Leaving the exam route ends any exam in progress. */
export function leaveExam() { stopTimer(); exam = null; result = null; }

export function bindExam(main, { getCourse, rerender }) {
  if (main.dataset.examBound) return;
  main.dataset.examBound = '1';
  const root = () => main.querySelector('#exam-root');
  const finish = timedOut => {
    stopTimer();
    const store = loadExamStore();
    const r = gradeExam(exam), src = sources(getCourse()).find(s => s.id === exam.source);
    result = { ...r, timedOut };
    store.results = [{ source: exam.source, title: src?.title ?? exam.source, score: r.score, total: r.total, minutes: exam.minutes, seconds: Math.min(86400, Math.round((Date.now() - exam.startedAt) / 1000)), day: dayNumber() }, ...store.results].slice(0, 20);
    saveStore(store);
    exam = null;
    root().innerHTML = resultHtml();
    root().querySelector('h1')?.setAttribute('tabindex', '-1');
    root().querySelector('h1')?.focus();
  };
  const tick = () => {
    if (!exam || !root()) { stopTimer(); return; }
    const left = exam.minutes * 60 - Math.floor((Date.now() - exam.startedAt) / 1000);
    const el = root().querySelector('.exam-timer');
    if (el) el.textContent = clock(Math.max(0, left));
    if (left <= 0) finish(true);
  };
  main.addEventListener('submit', ev => {
    const f = ev.target.closest('[data-exam-form]');
    if (!f) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (f.dataset.examForm === 'setup') {
      exam = assemble(getCourse(), { source: f.querySelector('#exam-source').value, length: Number(f.querySelector('#exam-length').value), minutes: Number(f.querySelector('#exam-minutes').value), seed: (Date.now() ^ (Math.random() * 2 ** 31)) >>> 0 });
      exam.startedAt = Date.now(); result = null;
      root().innerHTML = examHtml();
      root().querySelector('input')?.focus();
      if (exam.minutes) timer = setInterval(tick, 1000);
    } else if (f.dataset.examForm === 'answers') {
      if (exam.answers.some(a => a === null) && !globalThis.confirm('Some questions are unanswered and will count as wrong. Submit anyway?')) return;
      finish(false);
    } else if (f.dataset.examForm === 'name') {
      const store = loadExamStore(); store.name = f.querySelector('#cert-name').value.slice(0, 80); saveStore(store); rerender();
    }
  }, true);
  main.addEventListener('change', ev => {
    const m = ev.target.closest('[data-exam-form="answers"] input');
    if (m && exam) exam.answers[Number(m.name.slice(1))] = Number(m.value);
  });
  main.addEventListener('click', ev => {
    const b = ev.target.closest('[data-exam]');
    if (!b) return;
    if (b.dataset.exam === 'quit' && globalThis.confirm('Quit this practice exam without saving a result?')) { leaveExam(); root().innerHTML = setupHtml(getCourse()); }
    if (b.dataset.exam === 'again') { result = null; root().innerHTML = setupHtml(getCourse()); root().querySelector('#exam-source')?.focus(); }
    if (b.dataset.exam === 'print') globalThis.print();
  });
}
