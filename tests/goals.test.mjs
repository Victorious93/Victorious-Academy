// Victorious Framework: daily goal, activity streak, weekly stats and next best action.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshProgress, sanitizeProgress } from '../web/core.mjs';
import { logActivity, weekStats, todayCount, nextBestAction, goalsBand, KEEP_DAYS, DEFAULT_GOAL } from '../web/goals.mjs';

const course = { lessons: [1, 2, 3].map(id => ({ id, title: 'Lesson ' + id, quiz: [] })) };

test('activity counts per day, drives the streak, and prunes old days', () => {
  const p = freshProgress();
  assert.equal(p.goal, DEFAULT_GOAL);
  logActivity(p, 100); logActivity(p, 100); logActivity(p, 101);
  assert.equal(todayCount(p, 100), 2);
  assert.equal(p.streak.count, 2);
  logActivity(p, 100 + KEEP_DAYS + 5);
  assert.equal(p.activity['100'], undefined);
  assert.equal(p.streak.count, 1);
  assert.equal(p.streak.best, 2);
});

test('week stats cover the last seven days and goal days', () => {
  const p = { ...freshProgress(), goal: 2, activity: { 93: 9, 95: 1, 98: 2, 100: 3 } };
  const w = weekStats(p, 100);
  assert.deepEqual(w.days.map(d => d.count), [0, 1, 0, 0, 2, 0, 3]);
  assert.equal(w.total, 6); assert.equal(w.active, 3); assert.equal(w.goalDays, 2);
});

test('goal and activity survive sanitising; bad values are rejected; old backups default', () => {
  const p = { ...freshProgress(), goal: 5, activity: { 20000: 4 } };
  const out = sanitizeProgress(JSON.parse(JSON.stringify(p)));
  assert.equal(out.goal, 5); assert.deepEqual(out.activity, { 20000: 4 });
  const v1 = { schema: 1, completed: [1], bookmarks: [], notes: {}, quizzes: {}, labs: [], final: null, lastLesson: 1 };
  const up = sanitizeProgress(v1);
  assert.equal(up.goal, 3); assert.deepEqual(up.activity, {});
  for (const bad of [{ goal: 0 }, { goal: 99 }, { goal: 2.5 }, { activity: { x: 1 } }, { activity: { 5: -1 } }, { activity: [] }])
    assert.throws(() => sanitizeProgress({ ...freshProgress(), ...bad }));
});

test('next best action follows the documented priority', () => {
  const p = freshProgress();
  assert.equal(nextBestAction({ progress: p, course, due: 4 }).href, '#review');
  p.lastLesson = 2; p.quizzes = { 2: { answers: [0, 0, 0], score: 1, total: 3 } };
  assert.equal(nextBestAction({ progress: p, course, due: 0 }).href, '#lesson/2');
  p.quizzes = { 2: { answers: [0], score: 1, total: 1 } };
  assert.equal(nextBestAction({ progress: p, course, due: 0 }).href, '#lesson/1');
  p.completed = [1, 2, 3];
  assert.equal(nextBestAction({ progress: p, course, due: 0 }).href, '#final');
  p.final = { answers: [], score: 30, total: 30 };
  assert.equal(nextBestAction({ progress: p, course, due: 0 }).href, '#tracks');
});

test('goals band renders the goal selector and escapes text', () => {
  const p = { ...freshProgress(), goal: 1, activity: { 50: 1 } };
  const html = goalsBand({ progress: p, course: { lessons: [{ id: 1, title: '<x>', quiz: [] }] }, due: 0, today: 50 });
  assert.match(html, /1 of 1<\/strong> study activities today · goal met/);
  assert.match(html, /<option value="1" selected>/);
  assert.match(html, /&lt;x&gt;/);
  assert.doesNotMatch(html, /style=/);
});
