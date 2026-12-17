// Victorious Framework: quiz engine tests (shuffled display order, pass mark, feedback text).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { optionOrder, passed, PASS_RATIO, quizHtml, feedbackHtml, questionFeedback } from '../web/quiz.mjs';

const q = { question: 'Q?', options: ['right', 'wrong a', 'wrong b'], answer: 0, explanation: 'Because.' };

test('option order is a deterministic permutation per quiz and question', () => {
  for (const key of ['1', '12', 'linux/3', 'final', 'sql']) for (let i = 0; i < 12; i++) for (const n of [2, 3, 4]) {
    const a = optionOrder(key, i, n);
    assert.deepEqual([...a].sort(), [...Array(n).keys()]);
    assert.deepEqual(optionOrder(key, i, n), a, 'stable across renders');
  }
  const orders = new Set();
  for (let i = 0; i < 30; i++) orders.add(optionOrder('7', i, 3).join(''));
  assert.ok(orders.size > 1, 'not always the authored order');
});

test('rendered inputs keep the original option index, so grading ignores display order', () => {
  const html = quizHtml({ questions: [q, q], attr: 'data-quiz', key: '5', heading: 'Check your understanding', saved: { answers: [0, 2], score: 1, total: 2 }, practice: true });
  for (let i = 0; i < 2; i++) {
    const order = optionOrder('5', i, 3);
    const values = [...html.split('data-q="' + i + '"')[1].split('</fieldset>')[0].matchAll(/value="(\d)"/g)].map(m => Number(m[1]));
    assert.deepEqual(values, order);
  }
  assert.match(html, /name="q0" value="0" checked/);
  assert.match(html, /name="q1" value="2" checked/);
  assert.match(html, /data-qcheck="0"/);
  assert.match(html, /data-qretry/);
});

test('assessments get no per-question check or retry', () => {
  const html = quizHtml({ questions: [q], attr: 'data-quiz', key: 'final', heading: 'Final assessment', saved: { answers: [1], score: 0, total: 1 }, practice: false });
  assert.doesNotMatch(html, /data-qcheck|data-qretry/);
});

test('pass mark is 80 percent', () => {
  assert.equal(PASS_RATIO, 0.8);
  assert.ok(passed({ score: 5, total: 6 }));
  assert.ok(passed({ score: 4, total: 5 }));
  assert.ok(!passed({ score: 2, total: 3 }));
  assert.ok(passed({ score: 3, total: 3 }));
  assert.ok(!passed(null));
});

test('feedback shows only the content explanation and escapes text', () => {
  const evil = { ...q, explanation: '<b>x</b>' };
  assert.match(questionFeedback(evil, 1), /Not quite[\s\S]*Answer: right[\s\S]*&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(questionFeedback(q, 0), /Correct/);
  const f = feedbackHtml([q, q], { answers: [0, 1], score: 1, total: 2 }, { practice: true });
  assert.match(f, /Retry missed questions \(1\)/);
  assert.doesNotMatch(feedbackHtml([q], { answers: [0], score: 1, total: 1 }, { practice: true }), /data-qretry/);
});

test('course questions carry no per-option rationale, so none is shown', () => {
  const c = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));
  const all = [...c.lessons.flatMap(l => l.quiz), ...c.finalExam, ...c.tracks.flatMap(t => [...t.lessons.flatMap(l => l.quiz), ...t.finalExam])];
  // Only the fields the question types define (web/qtypes.mjs); nothing that explains individual options.
  const allowed = new Set(['answer', 'explanation', 'options', 'question', 'type', 'items', 'numeric', 'tolerance']);
  for (const x of all) for (const k of Object.keys(x)) assert.ok(allowed.has(k), 'unexpected question field ' + k);
});

test('intro states the real quiz counts and that gates are not enforced', () => {
  const intro = readFileSync(new URL('../content/intro.md', import.meta.url), 'utf8');
  assert.doesNotMatch(intro, /three quiz questions per lesson/);
  assert.match(intro, /Lessons 1 to 12 have six quiz questions each, lessons 13 to 18 have eight or nine, lessons 19 to 24 have nine or ten, lessons 25 to 30 have nine, and lessons 31 to 72 have three/);
  const c = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));
  const counts = id => c.lessons[id - 1].quiz.length;
  for (let id = 1; id <= 12; id++) assert.equal(counts(id), 6, 'lesson ' + id);
  for (let id = 13; id <= 18; id++) assert.ok([8, 9].includes(counts(id)), 'lesson ' + id);
  for (let id = 19; id <= 24; id++) assert.ok([9, 10].includes(counts(id)), 'lesson ' + id);
  for (let id = 25; id <= 30; id++) assert.equal(counts(id), 9, 'lesson ' + id);
  for (let id = 31; id <= 72; id++) assert.equal(counts(id), 3, 'lesson ' + id);
});
