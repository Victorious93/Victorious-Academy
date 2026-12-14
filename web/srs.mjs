// Victorious Framework: spaced-repetition engine (pure functions, no DOM).
//
// A seven-box Leitner scheduler. A correct answer moves a card up one box
// ("good") or two ("easy"); a wrong answer returns it to box 1 and counts a
// lapse. Each box maps to a review interval in days. Cards are introduced
// gradually, and cards the learner already got wrong in a lesson quiz are
// introduced first so practice targets weak spots.

import { typeOf, isCorrect, answerText } from './qtypes.mjs';

export const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16, 32, 64];
export const MAX_BOX = INTERVAL_DAYS.length - 1;
export const LEECH_LAPSES = 4;
export const MATURE_BOX = 4;

/** Whole days since the Unix epoch in the learner's local time zone. */
export function dayNumber(now = Date.now()) {
  return Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000);
}

/**
 * Build every reviewable card from the course.
 * Quiz and final-exam questions become multiple-choice cards; glossary terms
 * become flip cards. Card ids are stable so scheduling survives course edits
 * that append or reorder content only if the id scheme is preserved.
 */
/**
 * Single-choice questions become multiple-choice cards. Multi-select, ordering and typed questions
 * become self-rated recall cards: the learner answers in their head, reveals the answer and rates recall.
 */
function questionCard(q, id, where) {
  if (typeOf(q) === 'single') return { id, type: 'mcq', ...where, prompt: q.question, options: q.options, answer: q.answer, explanation: q.explanation };
  return { id, type: 'term', kind: 'question', ...where, prompt: q.question, definition: 'Answer: ' + answerText(q) + '. ' + q.explanation, q };
}

export function buildCards(course) {
  const cards = [];
  for (const lesson of course.lessons) {
    lesson.quiz.forEach((q, i) => cards.push(questionCard(q, `q${lesson.id}.${i}`, { lesson: lesson.id, index: i })));
  }
  course.finalExam.forEach((q, i) => cards.push(questionCard(q, `f.${i}`, { lesson: null, index: i })));
  course.glossary.forEach((g, i) => cards.push({
    id: `g.${i}`, type: 'term', lesson: null, index: i, prompt: g.term, definition: g.definition,
  }));
  // Academy track lesson questions. They unlock from the separate track progress (see eligibleNew).
  for (const track of course.tracks ?? []) {
    for (const lesson of track.lessons) {
      lesson.quiz.forEach((q, i) => cards.push(questionCard(q, `t.${track.id}.${lesson.n}.${i}`, { lesson: null, index: i, track: { id: track.id, n: lesson.n, title: track.title } })));
    }
  }
  return cards;
}

/** Apply one review. Returns a new record; never mutates the input. */
export function review(record, rating, today) {
  const prev = record ?? { box: 0, due: today, reps: 0, lapses: 0 };
  if (rating === 'again') {
    return { box: 1, due: today, reps: prev.reps + 1, lapses: prev.lapses + 1 };
  }
  const step = rating === 'easy' ? 2 : 1;
  const box = Math.min(MAX_BOX, Math.max(1, prev.box) + step);
  return { box, due: today + INTERVAL_DAYS[box], reps: prev.reps + 1, lapses: prev.lapses };
}

export function isDue(record, today) {
  return Boolean(record) && record.due <= today;
}

export function isLeech(record) {
  return Boolean(record) && record.lapses >= LEECH_LAPSES;
}

/** Deterministic PRNG so sessions are reproducible in tests. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng = Math.random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Was this quiz card answered wrongly in the learner's most recent lesson attempt? */
function missedInQuiz(card, progress) {
  if (card.track) {
    const attempt = progress.trackState?.quizzes?.[card.track.id]?.[card.track.n];
    return Boolean(attempt) && (card.q ? !isCorrect(card.q, attempt.answers[card.index]) : attempt.answers[card.index] !== card.answer);
  }
  if (card.lesson === null) return false;
  const attempt = progress.quizzes[card.lesson];
  return Boolean(attempt) && (card.q ? !isCorrect(card.q, attempt.answers[card.index]) : attempt.answers[card.index] !== card.answer);
}

/**
 * Which new (never-reviewed) cards may be introduced?
 * Lesson cards unlock once the lesson is marked read or its quiz was attempted.
 * Final-exam and glossary cards unlock after the learner has begun the course.
 */
function eligibleNew(card, progress) {
  if (progress.srs[card.id]) return false;
  if (card.track) {
    const t = progress.trackState;
    return Boolean(t) && ((t.done?.[card.track.id] ?? []).includes(card.track.n) || Boolean(t.quizzes?.[card.track.id]?.[card.track.n]));
  }
  if (card.lesson !== null) {
    return progress.completed.includes(card.lesson) || Boolean(progress.quizzes[card.lesson]);
  }
  return progress.completed.length > 0;
}

/**
 * Pick today's session: every due card (most overdue first), then up to
 * `newLimit` new cards, weak-spot cards before the rest, capped at `max`.
 */
export function buildSession(cards, progress, today, { newLimit = 8, max = 24, rng = Math.random } = {}) {
  const due = cards
    .filter(c => isDue(progress.srs[c.id], today))
    .sort((a, b) => {
      const ra = progress.srs[a.id], rb = progress.srs[b.id];
      return ra.due - rb.due || rb.lapses - ra.lapses;
    });
  const fresh = cards.filter(c => eligibleNew(c, progress));
  const weak = shuffle(fresh.filter(c => missedInQuiz(c, progress)), rng);
  const rest = shuffle(fresh.filter(c => !missedInQuiz(c, progress)), rng);
  const introduced = [...weak, ...rest].slice(0, newLimit);
  return [...due, ...introduced].slice(0, max);
}

/** Dashboard numbers. */
export function summarize(cards, progress, today) {
  let due = 0, learning = 0, mature = 0, leeches = 0, unseen = 0;
  for (const card of cards) {
    const r = progress.srs[card.id];
    if (!r) { if (eligibleNew(card, progress)) unseen++; continue; }
    if (isDue(r, today)) due++;
    if (r.box >= MATURE_BOX) mature++; else learning++;
    if (isLeech(r)) leeches++;
  }
  return { total: cards.length, due, learning, mature, leeches, available: unseen };
}

/** Update the consecutive-day study streak. Returns a new streak record. */
export function touchStreak(streak, today) {
  if (streak.last === today) return streak;
  const count = streak.last === today - 1 ? streak.count + 1 : 1;
  return { last: today, count, best: Math.max(streak.best, count) };
}

/** A streak is only "alive" if studied today or yesterday. */
export function liveStreak(streak, today) {
  return streak.last !== null && streak.last >= today - 1 ? streak.count : 0;
}
