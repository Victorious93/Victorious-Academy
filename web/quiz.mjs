// Victorious Framework: shared quiz engine for core lessons, Academy track lessons and final assessments.
// Options are shown in a stable shuffled order per quiz and question, but every input keeps the
// option's original index as its value, so stored answers and grading never depend on display order.
// Question types (single choice, multi-select, ordering, typed answer) are defined in qtypes.mjs.
import { escapeHtml as e, grade } from './core.mjs';
import { typeOf, isCorrect, answerText } from './qtypes.mjs';

/** Recommended pass mark. A lesson quiz at or above it marks the lesson read. */
export const PASS_RATIO = 0.8;
export const passed = attempt => !!attempt && attempt.total > 0 && attempt.score / attempt.total >= PASS_RATIO;

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Deterministic display order for one question: a permutation of 0..n-1 seeded by quiz key and question index. */
export function optionOrder(key, index, n) {
  let s = hash(key + '#' + index) || 1;
  const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}

const HINT = { multi: 'Select all that apply.', order: 'Choose the item for each position, first to last.', typed: '' };

/** Feedback for one answered question. Uses only the explanation the course content provides. */
export function questionFeedback(q, chosen) {
  const ok = isCorrect(q, chosen);
  return '<div class="feedback ' + (ok ? '' : 'wrong') + '"><strong>' + (ok ? 'Correct' : 'Not quite') + '</strong><p>Answer: ' + e(answerText(q)) + '</p><span>' + e(q.explanation) + '</span></div>';
}

/** Whole-quiz feedback after "Check answers". Practice quizzes offer "Retry missed questions". */
export function feedbackHtml(questions, attempt, { practice = false } = {}) {
  const missed = questions.filter((q, i) => !isCorrect(q, attempt.answers[i])).length;
  const pct = Math.round(attempt.score / attempt.total * 100);
  return '<div class="quiz-summary">' + attempt.score + ' of ' + attempt.total + ' correct · ' + pct + '%' + (passed(attempt) ? ' · passed' : '') + '</div>'
    + (practice && missed ? '<div class="button-row"><button type="button" class="button secondary" data-qretry>Retry missed questions (' + missed + ')</button></div>' : '')
    + questions.map((q, i) => { const ok = isCorrect(q, attempt.answers[i]); return '<div class="feedback ' + (ok ? '' : 'wrong') + '"><strong>Question ' + (i + 1) + ': ' + (ok ? 'Correct' : 'Review this concept') + '</strong><p>Answer: ' + e(answerText(q)) + '</p><span>' + e(q.explanation) + '</span></div>'; }).join('');
}

function inputs(q, i, key, saved) {
  const t = typeOf(q), name = 'q' + i;
  if (t === 'typed') {
    return '<label class="field-label" for="' + e(key) + '-' + name + '">Your answer</label><input class="field typed-answer" id="' + e(key) + '-' + name + '" name="' + name + '" required maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false"' + (q.numeric ? ' inputmode="decimal"' : '') + ' value="' + e(typeof saved === 'string' ? saved : '') + '">';
  }
  if (t === 'order') {
    const shown = optionOrder(key, i, q.items.length);
    return q.items.map((_, slot) => '<label class="order-slot"><span>Position ' + (slot + 1) + '</span><select class="field" name="' + name + '.' + slot + '" required><option value="">Choose…</option>'
      + shown.map(j => '<option value="' + j + '"' + (Array.isArray(saved) && saved[slot] === j ? ' selected' : '') + '>' + e(q.items[j]) + '</option>').join('') + '</select></label>').join('');
  }
  const multi = t === 'multi';
  return optionOrder(key, i, q.options.length).map(j => '<label class="option"><input ' + (multi ? 'type="checkbox"' : 'required type="radio"') + ' name="' + name + '" value="' + j + '" '
    + ((multi ? Array.isArray(saved) && saved.includes(j) : saved === j) ? 'checked' : '') + '><span>' + e(q.options[j]) + '</span></label>').join('');
}

/**
 * Render a quiz form. attr is the form's data attribute (data-quiz, data-tquiz or data-texam) and key its value.
 * practice=true adds a per-question "Check" button (instant feedback) and "Retry missed questions".
 * Final assessments use practice=false so they stay an assessment.
 */
export function quizHtml({ questions, attr, key, heading, saved, practice }) {
  const intro = practice
    ? 'Check each answer as you go, or answer every question and press Check answers to save a scored attempt. Your latest attempt is saved on this device.'
    : 'Answer every question. Your latest attempt is saved on this device.';
  return '<form class="quiz" ' + attr + '="' + e(key) + '"' + (practice ? ' data-practice="1"' : '') + ' aria-label="' + e(heading) + '"><h2>' + e(heading) + '</h2><p class="muted small">' + intro + '</p>'
    + questions.map((q, i) => '<fieldset class="question" data-q="' + i + '" data-type="' + typeOf(q) + '"><legend>' + (i + 1) + '. ' + e(q.question) + '</legend>'
      + (HINT[typeOf(q)] ? '<p class="muted small">' + HINT[typeOf(q)] + '</p>' : '')
      + inputs(q, i, key, saved?.answers[i])
      + (practice ? '<div class="button-row"><button type="button" class="button secondary small-button" data-qcheck="' + i + '" aria-label="Check question ' + (i + 1) + '">Check</button></div><div class="q-feedback" aria-live="polite"></div>' : '')
      + '</fieldset>').join('')
    + '<p class="retry-note muted small" hidden></p><button class="button" type="submit">Check answers</button><div class="quiz-result" aria-live="polite">' + (saved ? feedbackHtml(questions, saved, { practice }) : '') + '</div></form>';
}

/** Read one question's answer from the form (NaN, [] or '' when unanswered). */
export function readAnswer(form, q, i) {
  const fd = new FormData(form), name = 'q' + i, t = typeOf(q);
  if (t === 'multi') return fd.getAll(name).map(Number).sort((a, b) => a - b);
  if (t === 'order') return q.items.map((_, slot) => { const v = fd.get(name + '.' + slot); return v === null || v === '' ? NaN : Number(v); });
  if (t === 'typed') return String(fd.get(name) ?? '');
  return fd.get(name) === null ? NaN : Number(fd.get(name));
}

/** Read and grade a submitted quiz form (throws "Answer every question first." when incomplete). */
export function gradeForm(form, questions) {
  return grade(questions, questions.map((q, i) => readAnswer(form, q, i)));
}

/** After grading, show every question again and leave retry mode. */
export function resetRetry(form) {
  form.querySelectorAll('fieldset.question').forEach(f => { f.hidden = false; });
  const note = form.querySelector('.retry-note'); if (note) { note.hidden = true; note.textContent = ''; }
}

function clearQuestion(f) {
  f.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(input => { input.checked = false; });
  f.querySelectorAll('input.typed-answer').forEach(input => { input.value = ''; });
  f.querySelectorAll('select').forEach(s => { s.value = ''; });
  const box = f.querySelector('.q-feedback'); if (box) box.innerHTML = '';
}

/** Handle per-question Check and Retry missed clicks. questionsFor(form) returns the form's questions. */
export function onQuizClick(ev, questionsFor) {
  const check = ev.target.closest('[data-qcheck]'), retry = ev.target.closest('[data-qretry]');
  if (!check && !retry) return false;
  const form = ev.target.closest('form.quiz'), questions = form && questionsFor(form);
  if (!questions) return true;
  if (check) {
    const i = Number(check.dataset.qcheck), q = questions[i], box = form.querySelector('fieldset[data-q="' + i + '"] .q-feedback');
    const a = readAnswer(form, q, i);
    const empty = typeOf(q) === 'typed' ? !a.trim() : typeOf(q) === 'multi' ? !a.length : typeOf(q) === 'order' ? a.some(Number.isNaN) : Number.isNaN(a);
    box.innerHTML = empty ? '<p class="muted small">Choose an answer first.</p>' : questionFeedback(q, a);
    return true;
  }
  const missed = questions.map((q, i) => (isCorrect(q, readAnswer(form, q, i)) ? -1 : i)).filter(i => i >= 0);
  questions.forEach((q, i) => {
    const f = form.querySelector('fieldset[data-q="' + i + '"]');
    if (!missed.includes(i)) { f.hidden = true; return; }
    f.hidden = false;
    clearQuestion(f);
  });
  form.querySelector('.quiz-result').innerHTML = '';
  const note = form.querySelector('.retry-note');
  note.textContent = 'Retrying ' + missed.length + ' missed question' + (missed.length === 1 ? '' : 's') + '. Your correct answers are kept.';
  note.hidden = false;
  const first = form.querySelector('fieldset[data-q="' + missed[0] + '"] input, fieldset[data-q="' + missed[0] + '"] select');
  if (first) first.focus();
  return true;
}
