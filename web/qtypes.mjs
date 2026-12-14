// Victorious Framework: question types shared by the quiz engine, grading, review and the content validator.
//   single (default): { question, options[2-4], answer: index, explanation }
//   multi:   { type: 'multi', question, options[2-6], answer: [indexes, at least one], explanation }
//   order:   { type: 'order', question, items[2-6] in the correct order, explanation }
//   typed:   { type: 'typed', question, answer: [accepted answers], numeric?: true, tolerance?: number, explanation }
// Stored answers: single = option index; multi = sorted index list; order = item index chosen for each position;
// typed = the text the learner entered.
export const TYPES = ['single', 'multi', 'order', 'typed'];
export const typeOf = q => q.type ?? 'single';
const sorted = a => [...a].sort((x, y) => x - y);

/** Typed answers compare case-insensitively with spaces collapsed. */
export function normalizeTyped(text) {
  return String(text).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
}

function typedNumber(text) {
  const t = String(text).trim().replace(/,/g, '');
  return /^[-+]?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/** Has the learner given a complete answer of the right shape? */
export function answered(q, a) {
  switch (typeOf(q)) {
    case 'multi': return Array.isArray(a) && a.length > 0 && a.length <= q.options.length && a.every(v => Number.isInteger(v) && v >= 0 && v < q.options.length) && new Set(a).size === a.length;
    case 'order': return Array.isArray(a) && a.length === q.items.length && a.every(v => Number.isInteger(v) && v >= 0 && v < q.items.length);
    case 'typed': return typeof a === 'string' && a.trim().length > 0 && a.length <= 200;
    default: return Number.isInteger(a) && a >= 0 && a < q.options.length;
  }
}

export function isCorrect(q, a) {
  if (!answered(q, a)) return false;
  switch (typeOf(q)) {
    case 'multi': { const x = sorted(a), y = sorted(q.answer); return x.length === y.length && x.every((v, i) => v === y[i]); }
    case 'order': return a.every((v, i) => v === i);
    case 'typed': {
      if (q.numeric) { const n = typedNumber(a); return Number.isFinite(n) && q.answer.some(v => Math.abs(Number(v) - n) <= (q.tolerance ?? 0)); }
      return q.answer.some(v => normalizeTyped(v) === normalizeTyped(a));
    }
    default: return a === q.answer;
  }
}

/** The correct answer, as text for feedback and review cards. */
export function answerText(q) {
  switch (typeOf(q)) {
    case 'multi': return sorted(q.answer).map(i => q.options[i]).join('; ');
    case 'order': return q.items.join(' → ');
    case 'typed': return String(q.answer[0]);
    default: return q.options[q.answer];
  }
}

/** Shape check for a stored answer value, independent of the course (used when importing backups). */
export function plausibleAnswer(a) {
  if (Number.isInteger(a)) return a >= 0 && a < 8;
  if (Array.isArray(a)) return a.length >= 1 && a.length <= 8 && a.every(v => Number.isInteger(v) && v >= 0 && v < 8);
  return typeof a === 'string' && a.length >= 1 && a.length <= 200;
}

/** Content validation: returns a list of problems for one question (empty when valid). */
export function questionProblems(q) {
  const out = [];
  const t = typeOf(q);
  if (!TYPES.includes(t)) return ['unknown question type ' + JSON.stringify(q.type)];
  if (!q.question?.trim()) out.push('empty question');
  if (!q.explanation?.trim()) out.push('missing explanation');
  const dupes = list => new Set(list.map(o => String(o).trim().toLowerCase())).size !== list.length;
  if (t === 'single') {
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) out.push('needs 2-4 options');
    else {
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) out.push('answer index out of range');
      if (dupes(q.options)) out.push('duplicate options');
    }
  } else if (t === 'multi') {
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) out.push('needs 2-6 options');
    else {
      if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some(i => !Number.isInteger(i) || i < 0 || i >= q.options.length) || new Set(q.answer).size !== q.answer.length) out.push('answer must list one or more distinct option indexes');
      if (dupes(q.options)) out.push('duplicate options');
    }
  } else if (t === 'order') {
    if (!Array.isArray(q.items) || q.items.length < 2 || q.items.length > 6) out.push('needs 2-6 items');
    else if (dupes(q.items)) out.push('duplicate items');
  } else if (t === 'typed') {
    if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some(v => typeof v !== 'string' || !v.trim() || v.length > 200)) out.push('answer must list accepted text answers');
    else if (q.numeric && q.answer.some(v => !Number.isFinite(typedNumber(v)))) out.push('numeric answers must be numbers');
    if (q.tolerance !== undefined && (!q.numeric || !(q.tolerance >= 0))) out.push('tolerance needs numeric: true and a value of 0 or more');
  }
  return out;
}
