// Victorious Framework: placement check and mastery meters (pure functions plus small HTML helpers).
// Mastery of a lesson = 60% its latest quiz score + 40% spaced-review strength of its question cards
// (a card's strength is its Leitner box up to the "well known" box, so box 4 or higher counts fully).
import { escapeHtml as e } from './core.mjs';
import { MATURE_BOX } from './srs.mjs';

export const QUIZ_WEIGHT = 0.6, SRS_WEIGHT = 0.4;

export function masteryLabel(pct) {
  if (pct < 1) return 'Not started';
  if (pct < 50) return 'Learning';
  if (pct < 80) return 'Developing';
  return 'Mastered';
}

function lessonMastery(attempt, cardIds, srs) {
  const q = attempt ? attempt.score / attempt.total : 0;
  const s = cardIds.length ? cardIds.reduce((n, id) => n + Math.min(srs[id]?.box ?? 0, MATURE_BOX) / MATURE_BOX, 0) / cardIds.length : 0;
  return QUIZ_WEIGHT * q + SRS_WEIGHT * s;
}

const pack = list => { const pct = list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length * 100) : 0; return { pct, label: masteryLabel(pct) }; };

/** Mastery per core level: [{ level, title, pct, label }]. */
export function levelMastery(progress, course) {
  const srs = progress.srs ?? {};
  return course.levels.map(v => {
    const lessons = course.lessons.filter(l => l.level === v.id);
    return { level: v.id, title: v.title, ...pack(lessons.map(l => lessonMastery(progress.quizzes[l.id], l.quiz.map((_, i) => 'q' + l.id + '.' + i), srs))) };
  });
}

/** Mastery of one Academy track from its own quiz state and the shared review records. */
export function trackMastery(track, trackState, srs = {}) {
  return pack(track.lessons.map(l => lessonMastery(trackState?.quizzes?.[track.id]?.[l.n], l.quiz.map((_, i) => 't.' + track.id + '.' + l.n + '.' + i), srs)));
}

export function meter(label, m, href) {
  const name = href ? '<a href="' + e(href) + '">' + e(label) + '</a>' : e(label);
  return '<div class="mastery-row"><div class="mastery-head"><span>' + name + '</span><span class="tag">' + e(m.label.toUpperCase()) + ' · ' + m.pct + '%</span></div><progress value="' + m.pct + '" max="100" aria-label="' + e(label) + ' mastery ' + m.pct + ' percent"></progress></div>';
}

/** Placement check: one existing question per level, taken from the middle lesson of each level. */
export function placementQuestions(course) {
  return course.levels.map(v => {
    const lessons = course.lessons.filter(l => l.level === v.id);
    const l = lessons[Math.min(2, lessons.length - 1)];
    return { ...l.quiz[0], level: v.id, lesson: l.id };
  });
}

/** Recommend the first level whose question was missed (levels build on each other). */
export function recommendStart(questions, answers, course) {
  const miss = questions.findIndex((q, i) => q.answer !== answers[i]);
  const level = miss === -1 ? questions.at(-1).level : questions[miss].level;
  const first = course.lessons.find(l => l.level === level);
  return { level, lesson: first.id, score: questions.filter((q, i) => q.answer === answers[i]).length, total: questions.length, allCorrect: miss === -1 };
}
