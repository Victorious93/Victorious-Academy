// Victorious Framework: notes hub and mistakes notebook (pure functions plus HTML helpers).
// Notes and bookmarks already live in the core progress record. The mistakes notebook is derived, not stored:
// it lists questions whose latest quiz or assessment answer was wrong, plus review cards you recently forgot.
// Nothing new is saved, so backups and v1 import are unchanged.
import { escapeHtml as e } from './core.mjs';
import { isCorrect, answerText, typeOf, answered } from './qtypes.mjs';

const MAX_LISTED = 400;

/** Every saved core-lesson note, in lesson order, optionally filtered by words in the title or note. */
export function collectNotes(progress, course, query = '') {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return course.lessons
    .filter(l => (progress.notes[l.id] ?? '').trim())
    .map(l => ({ id: l.id, title: l.title, note: progress.notes[l.id] }))
    .filter(n => words.every(w => (n.title + ' ' + n.note).toLowerCase().includes(w)));
}

export function notesMarkdown(notes) {
  return '# My Victorious Networking Academy notes\n\n' + notes.map(n => '## Lesson ' + n.id + ': ' + n.title + '\n\n' + n.note.trim() + '\n').join('\n');
}

const wrong = (q, a) => !isCorrect(q, a);
/** What the learner answered, as text, for any question type. */
const optionText = (q, a) => {
  if (!answered(q, a)) return '—';
  switch (typeOf(q)) {
    case 'multi': return a.map(i => q.options[i]).join('; ');
    case 'order': return a.map(i => q.items[i]).join(' → ');
    case 'typed': return a.trim();
    default: return q.options[a];
  }
};

/** Questions answered wrong in the latest attempts, plus forgotten review cards. */
export function collectMistakes(progress, course, trackState) {
  const out = [], seen = new Set();
  const add = m => { if (!seen.has(m.key) && out.length < MAX_LISTED) { seen.add(m.key); out.push(m); } };
  for (const [id, att] of Object.entries(progress.quizzes)) {
    const l = course.lessons[Number(id) - 1];
    l?.quiz.forEach((q, i) => { if (wrong(q, att.answers[i])) add({ key: 'q' + l.id + '.' + i, card: 'q' + l.id + '.' + i, q, yours: optionText(q, att.answers[i]), where: 'Lesson ' + l.id + ': ' + l.title, href: '#lesson/' + l.id, source: 'Lesson quiz' }); });
  }
  if (progress.final) course.finalExam.forEach((q, i) => { if (wrong(q, progress.final.answers[i])) add({ key: 'f.' + i, card: 'f.' + i, q, yours: optionText(q, progress.final.answers[i]), where: 'Final assessment', href: '#final', source: 'Final assessment' }); });
  for (const t of course.tracks ?? []) {
    for (const [n, att] of Object.entries(trackState?.quizzes?.[t.id] ?? {})) {
      const l = t.lessons[Number(n) - 1];
      l?.quiz.forEach((q, i) => { if (wrong(q, att.answers[i])) add({ key: 't.' + t.id + '.' + l.n + '.' + i, card: 't.' + t.id + '.' + l.n + '.' + i, q, yours: optionText(q, att.answers[i]), where: t.title + ', lesson ' + l.n + ': ' + l.title, href: '#track/' + t.id + '/' + l.n, source: 'Track quiz' }); });
    }
    const ex = trackState?.exams?.[t.id];
    if (ex) t.finalExam.forEach((q, i) => { if (wrong(q, ex.answers[i])) add({ key: 'x.' + t.id + '.' + i, card: null, q, yours: optionText(q, ex.answers[i]), where: t.title + ': final assessment', href: '#track/' + t.id + '/exam', source: 'Track assessment' }); });
  }
  // Review cards answered "again" and not yet relearned (box 1 with at least one lapse).
  for (const [id, rec] of Object.entries(progress.srs ?? {})) {
    if (seen.has(id) || rec.lapses < 1 || rec.box > 1) continue;
    const r = resolveCard(id, course);
    if (r) add({ key: id, card: id, q: r.q, yours: null, where: r.where, href: r.href, source: 'Review' });
  }
  return out;
}

function resolveCard(id, course) {
  let m = id.match(/^q(\d+)\.(\d+)$/);
  if (m) { const l = course.lessons[Number(m[1]) - 1], q = l?.quiz[Number(m[2])]; return q && { q, where: 'Lesson ' + l.id + ': ' + l.title, href: '#lesson/' + l.id }; }
  m = id.match(/^f\.(\d+)$/);
  if (m) { const q = course.finalExam[Number(m[1])]; return q && { q, where: 'Final assessment', href: '#final' }; }
  m = id.match(/^t\.([a-z0-9-]+)\.(\d+)\.(\d+)$/);
  if (m) { const t = (course.tracks ?? []).find(x => x.id === m[1]), l = t?.lessons[Number(m[2]) - 1], q = l?.quiz[Number(m[3])]; return q && { q, where: t.title + ', lesson ' + l.n + ': ' + l.title, href: '#track/' + t.id + '/' + l.n }; }
  return null; // glossary cards are terms, not questions
}

export function mistakeCards(mistakes) { return [...new Set(mistakes.map(m => m.card).filter(Boolean))]; }

export function mistakesHtml(mistakes) {
  if (!mistakes.length) return '<p class="empty">No mistakes to show. Questions you answer wrong in a quiz or assessment, and review cards you forget, appear here.</p>';
  return '<ol class="mistake-list">' + mistakes.map(m => '<li class="card mistake"><span class="tag">' + e(m.source.toUpperCase()) + '</span><h3>' + e(m.q.question) + '</h3>'
    + (m.yours !== null ? '<p class="wrong-answer">Your answer: ' + e(m.yours) + '</p>' : '')
    + '<p>Answer: ' + e(answerText(m.q)) + '</p><p class="muted">' + e(m.q.explanation) + '</p><a class="text-link" href="' + e(m.href) + '">' + e(m.where) + '</a></li>').join('') + '</ol>';
}

export function notesHtml(notes) {
  if (!notes.length) return '<p class="empty">No notes match. Write notes at the bottom of any core lesson.</p>';
  return notes.map(n => '<article class="card note-card"><h3><a href="#lesson/' + n.id + '">Lesson ' + n.id + ': ' + e(n.title) + '</a></h3><p class="note-text">' + e(n.note) + '</p></article>').join('');
}
