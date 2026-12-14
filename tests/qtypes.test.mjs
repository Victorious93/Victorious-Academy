// Victorious Framework: question types (multi-select, ordering, typed) in validation, grading, storage and review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { subnet, grade, freshProgress, sanitizeProgress, reconcile } from '../web/core.mjs';
import { questionProblems, isCorrect, answered, answerText, normalizeTyped } from '../web/qtypes.mjs';
import { quizHtml } from '../web/quiz.mjs';
import { buildCards } from '../web/srs.mjs';

const fx = JSON.parse(readFileSync(new URL('./fixtures/question-types.json', import.meta.url), 'utf8'));

test('fixture answers are checked by the subnet calculator, not typed in by hand', () => {
  assert.equal(String(subnet('192.168.10.0/26').usable), fx[0].answer[0]);
  assert.equal(subnet('10.1.2.200/27').network, fx[1].answer[0] + '/27');
  const r = subnet('192.168.1.0/30');
  assert.deepEqual(fx[2].answer.map(i => fx[2].options[i]), [r.first, r.last]);
  const usable = fx[3].items.map(p => subnet('10.0.0.0' + p).usable);
  assert.deepEqual(usable, [...usable].sort((a, b) => b - a));
});

test('validator accepts the new types and every existing course question', () => {
  for (const q of fx) assert.deepEqual(questionProblems(q), [], q.question);
  const c = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));
  for (const q of [...c.lessons.flatMap(l => l.quiz), ...c.finalExam, ...c.tracks.flatMap(t => [...t.lessons.flatMap(l => l.quiz), ...t.finalExam])]) assert.deepEqual(questionProblems(q), []);
});

test('validator rejects malformed questions', () => {
  const bad = [
    { type: 'nope', question: 'x', explanation: 'y' },
    { type: 'multi', question: 'x', options: ['a', 'b'], answer: [], explanation: 'y' },
    { type: 'multi', question: 'x', options: ['a', 'b'], answer: [0, 0], explanation: 'y' },
    { type: 'order', question: 'x', items: ['a'], explanation: 'y' },
    { type: 'typed', question: 'x', answer: [], explanation: 'y' },
    { type: 'typed', numeric: true, question: 'x', answer: ['ten'], explanation: 'y' },
    { type: 'typed', question: 'x', answer: ['a'], tolerance: 1, explanation: 'y' },
    { question: 'x', options: ['a', 'A'], answer: 0, explanation: 'y' },
    { type: 'typed', question: 'x', answer: ['a'] },
  ];
  for (const q of bad) assert.ok(questionProblems(q).length, JSON.stringify(q));
});

test('grading each type', () => {
  const [num, text, multi, order] = fx;
  assert.ok(isCorrect(num, ' 62 ')); assert.ok(isCorrect(num, '62.0')); assert.ok(!isCorrect(num, '64')); assert.ok(!isCorrect(num, 'sixty-two'));
  assert.ok(isCorrect(text, '10.1.2.192')); assert.ok(!isCorrect(text, '10.1.2.200'));
  assert.equal(normalizeTyped('  Hello   World '), 'hello world');
  assert.ok(isCorrect(multi, [2, 1])); assert.ok(!isCorrect(multi, [1])); assert.ok(!isCorrect(multi, [1, 2, 3])); assert.ok(!answered(multi, []));
  assert.ok(isCorrect(order, [0, 1, 2, 3])); assert.ok(!isCorrect(order, [1, 0, 2, 3])); assert.ok(!answered(order, [0, 1, NaN, 3]));
  assert.equal(answerText(order), '/24 → /26 → /28 → /30'); assert.equal(answerText(multi), '192.168.1.1; 192.168.1.2');
  const r = grade(fx, ['62', '10.1.2.0', [1, 2], [0, 1, 2, 3]]);
  assert.equal(r.score, 3); assert.equal(r.total, 4);
  assert.throws(() => grade(fx, ['62', '', [1, 2], [0, 1, 2, 3]]), /Answer every question/);
  assert.throws(() => grade(fx, ['62', 'x', [], [0, 1, 2, 3]]), /Answer every question/);
});

test('stored attempts with new answer shapes survive backup import and re-grading', () => {
  const p = freshProgress();
  p.quizzes['5'] = grade(fx, ['62', '10.1.2.192', [1, 2], [0, 1, 2, 3]]);
  const back = sanitizeProgress(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(back.quizzes['5'].answers, ['62', '10.1.2.192', [1, 2], [0, 1, 2, 3]]);
  const course = { lessons: Array.from({ length: 72 }, (_, i) => ({ id: i + 1, quiz: i === 4 ? fx : [] })), finalExam: [] };
  assert.equal(reconcile(back, course).quizzes['5'].score, 4);
  assert.throws(() => sanitizeProgress({ ...freshProgress(), quizzes: { 1: { answers: [{}], score: 0, total: 1 } } }));
  assert.throws(() => sanitizeProgress({ ...freshProgress(), quizzes: { 1: { answers: ['x'.repeat(201)], score: 0, total: 1 } } }));
});

test('quiz markup per type keeps labels and original indexes', () => {
  const html = quizHtml({ questions: fx, attr: 'data-quiz', key: '9', heading: 'Check your understanding', saved: { answers: ['62', 'a', [1], [3, 2, 1, 0]], score: 1, total: 4 }, practice: true });
  assert.match(html, /<label class="field-label" for="9-q0">Your answer<\/label><input class="field typed-answer" id="9-q0" name="q0"[^>]*inputmode="decimal" value="62">/);
  assert.match(html, /type="checkbox" name="q2" value="1" checked/);
  assert.match(html, /name="q3\.0" required>[\s\S]*?<option value="3" selected>\/30<\/option>/);
  assert.match(html, /Select all that apply/);
  assert.doesNotMatch(html, /style=/);
});

test('non-single questions become self-rated review cards with the answer and explanation', () => {
  const cards = buildCards({ lessons: [{ id: 3, quiz: fx }], finalExam: [], glossary: [], tracks: [] });
  assert.equal(cards.length, 4);
  for (const c of cards) { assert.equal(c.type, 'term'); assert.equal(c.kind, 'question'); assert.match(c.definition, /^Answer: /); }
});
