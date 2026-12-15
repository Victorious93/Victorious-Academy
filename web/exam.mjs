// Victorious Framework: timed practice exams (pure functions). Questions come only from the course's existing
// lesson quizzes, final assessment and Academy track quizzes. These are practice exams from course content: they
// are not official exams and are not mapped to any certification's objectives.
import { mulberry32 } from './srs.mjs';
import { typeOf } from './qtypes.mjs';

export const LENGTHS = [10, 20, 30, 50];
export const MINUTES = [0, 10, 20, 30, 45, 60]; // 0 = untimed
export const PASS = 0.8;
export const EXAM_KEY = 'victorious-exam-v1';

/** Sources: the core course, or one Academy track. */
export function sources(course) {
  return [{ id: 'core', title: 'Networking course (all 12 levels)' }, ...(course.tracks ?? []).map(t => ({ id: 'track:' + t.id, title: t.title + ' (Academy track)' }))];
}

/** Every single-choice question in a source, tagged with the area it came from. The exam page renders one radio
 *  group per question, so multi-select, ordering and typed questions stay in their lesson quizzes and review. */
export function pool(course, source) {
  return allItems(course, source).filter(x => typeOf(x.q) === 'single');
}

function allItems(course, source) {
  if (source === 'core') {
    const items = course.lessons.flatMap(l => l.quiz.map((q, i) => ({ q, area: 'Level ' + l.level + ': ' + course.levels[l.level - 1].title, href: '#lesson/' + l.id, ref: 'q' + l.id + '.' + i })));
    return [...items, ...course.finalExam.map((q, i) => ({ q, area: 'Final assessment', href: '#final', ref: 'f.' + i }))];
  }
  const t = (course.tracks ?? []).find(x => 'track:' + x.id === source);
  if (!t) return [];
  return [...t.lessons.flatMap(l => l.quiz.map((q, i) => ({ q, area: t.title + ' · ' + l.tier, href: '#track/' + t.id + '/' + l.n, ref: 't.' + t.id + '.' + l.n + '.' + i }))),
    ...t.finalExam.map((q, i) => ({ q, area: t.title + ' · final assessment', href: '#track/' + t.id + '/exam', ref: 'x.' + t.id + '.' + i }))];
}

/** Draw a deterministic set for a seed: spread across areas, then shuffled. */
export function assemble(course, { source, length, minutes, seed }) {
  const all = pool(course, source);
  if (!all.length) throw new Error('No questions for that source.');
  const rng = mulberry32(seed);
  const shuffled = all.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const areas = [...new Set(shuffled.map(x => x.area))];
  const byArea = Object.fromEntries(areas.map(a => [a, shuffled.filter(x => x.area === a)]));
  const picked = [];
  for (let round = 0; picked.length < Math.min(length, all.length); round++) for (const a of areas) { const x = byArea[a][round]; if (x && picked.length < length) picked.push(x); }
  const items = picked.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  return { source, length: items.length, minutes, seed, items, answers: items.map(() => null), startedAt: null };
}

/** Grade an exam: unanswered questions count as wrong. Weak areas are sorted worst first. */
export function gradeExam(exam) {
  const byArea = {};
  let score = 0;
  exam.items.forEach((x, i) => {
    const ok = exam.answers[i] === x.q.answer;
    if (ok) score++;
    const a = (byArea[x.area] ??= { area: x.area, href: x.href, correct: 0, total: 0 });
    a.total++; if (ok) a.correct++;
  });
  const areas = Object.values(byArea).map(a => ({ ...a, pct: Math.round(a.correct / a.total * 100) })).sort((a, b) => a.pct - b.pct || b.total - a.total);
  const total = exam.items.length;
  return { score, total, pct: Math.round(score / total * 100), passed: score / total >= PASS, areas, missed: exam.items.map((x, i) => ({ ...x, chosen: exam.answers[i] })).filter((x, i) => exam.answers[i] !== x.q.answer) };
}

/** Saved results (latest first, at most 20), validated. */
export function sanitizeResults(raw) {
  const list = Array.isArray(raw?.results) ? raw.results : [];
  const out = [];
  for (const r of list.slice(0, 20)) {
    if (!r || typeof r !== 'object' || typeof r.source !== 'string' || r.source.length > 60 || typeof r.title !== 'string' || r.title.length > 120) continue;
    if (![r.score, r.total, r.minutes, r.seconds, r.day].every(Number.isInteger) || r.total < 1 || r.total > 200 || r.score < 0 || r.score > r.total || r.seconds < 0 || r.seconds > 86400 || r.minutes < 0 || r.minutes > 600 || r.day < 0 || r.day > 100000) continue;
    out.push({ source: r.source, title: r.title, score: r.score, total: r.total, minutes: r.minutes, seconds: r.seconds, day: r.day });
  }
  return { results: out, name: typeof raw?.name === 'string' ? raw.name.slice(0, 80) : '' };
}

export const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
