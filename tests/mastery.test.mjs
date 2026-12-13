// Victorious Framework: placement check and mastery meters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { freshProgress, sanitizeProgress } from '../web/core.mjs';
import { levelMastery, trackMastery, masteryLabel, placementQuestions, recommendStart, meter } from '../web/mastery.mjs';

const course = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));

test('placement uses one existing question per level, in level order', () => {
  const qs = placementQuestions(course);
  assert.equal(qs.length, course.levels.length);
  qs.forEach((q, i) => {
    assert.equal(q.level, i + 1);
    const l = course.lessons.find(x => x.id === q.lesson);
    assert.equal(l.level, i + 1);
    assert.deepEqual({ question: q.question, options: q.options, answer: q.answer, explanation: q.explanation }, l.quiz[0]);
  });
});

test('placement recommends the first level with a miss, or the last level when all correct', () => {
  const qs = placementQuestions(course);
  const right = qs.map(q => q.answer);
  const all = recommendStart(qs, right, course);
  assert.equal(all.level, 12); assert.equal(all.score, 12); assert.ok(all.allCorrect);
  const miss = right.slice(); miss[3] = (miss[3] + 1) % 3; miss[8] = (miss[8] + 1) % 3;
  const r = recommendStart(qs, miss, course);
  assert.equal(r.level, 4); assert.equal(r.lesson, course.lessons.find(l => l.level === 4).id); assert.equal(r.score, 10);
});

test('mastery mixes quiz score (60%) and review strength (40%)', () => {
  const p = freshProgress();
  assert.ok(levelMastery(p, course).every(m => m.pct === 0 && m.label === 'Not started'));
  const l1 = course.lessons.filter(l => l.level === 1);
  for (const l of l1) p.quizzes[l.id] = { answers: l.quiz.map(q => q.answer), score: l.quiz.length, total: l.quiz.length };
  assert.equal(levelMastery(p, course)[0].pct, 60);
  for (const l of l1) l.quiz.forEach((_, i) => { p.srs['q' + l.id + '.' + i] = { box: 6, due: 0, reps: 3, lapses: 0 }; });
  const m = levelMastery(p, course)[0];
  assert.equal(m.pct, 100); assert.equal(m.label, 'Mastered');
  assert.equal(levelMastery(p, course)[1].pct, 0);
});

test('track mastery reads track quiz state and track review cards', () => {
  const t = course.tracks.find(x => x.id === 'git');
  const st = { quizzes: { git: { 1: { answers: [], score: t.lessons[0].quiz.length, total: t.lessons[0].quiz.length } } } };
  assert.equal(trackMastery(t, st, {}).pct, Math.round(0.6 / t.lessons.length * 100));
  assert.equal(trackMastery(t, null, {}).label, 'Not started');
});

test('labels and meter markup', () => {
  assert.equal(masteryLabel(0), 'Not started'); assert.equal(masteryLabel(30), 'Learning'); assert.equal(masteryLabel(79), 'Developing'); assert.equal(masteryLabel(80), 'Mastered');
  const html = meter('<Level>', { pct: 40, label: 'Learning' }, '#course/1');
  assert.match(html, /&lt;Level&gt;/); assert.match(html, /value="40" max="100"/); assert.doesNotMatch(html, /style=/);
});

test('placement record is optional and validated; v1 still imports', () => {
  const ok = sanitizeProgress({ ...freshProgress(), placement: { level: 4, lesson: 19, score: 10, total: 12 } });
  assert.deepEqual(ok.placement, { level: 4, lesson: 19, score: 10, total: 12 });
  assert.equal(sanitizeProgress(freshProgress()).placement, undefined);
  for (const bad of [{ level: 13, lesson: 1, score: 0, total: 12 }, { level: 1, lesson: 1, score: 13, total: 12 }, 'x'])
    assert.throws(() => sanitizeProgress({ ...freshProgress(), placement: bad }));
  assert.equal(sanitizeProgress({ schema: 1, completed: [], bookmarks: [], notes: {}, quizzes: {}, labs: [], final: null, lastLesson: 1 }).schema, 2);
});
