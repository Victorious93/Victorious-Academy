// Victorious Framework: notes hub and mistakes notebook.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { freshProgress, escapeHtml } from '../web/core.mjs';
import { answerText } from '../web/qtypes.mjs';
import { collectNotes, notesMarkdown, collectMistakes, mistakeCards, mistakesHtml, notesHtml } from '../web/notebook.mjs';
import { buildCards } from '../web/srs.mjs';

const course = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));
const wrongOf = q => (q.answer + 1) % q.options.length;

test('notes are collected in lesson order, filtered by every word, and exported as Markdown', () => {
  const p = freshProgress();
  p.notes = { 5: 'ARP cache check', 2: 'latency vs bandwidth', 9: '   ' };
  assert.deepEqual(collectNotes(p, course).map(n => n.id), [2, 5]);
  assert.deepEqual(collectNotes(p, course, 'arp CHECK').map(n => n.id), [5]);
  assert.deepEqual(collectNotes(p, course, 'arp latency'), []);
  const md = notesMarkdown(collectNotes(p, course));
  assert.match(md, /^# My Victorious Networking Academy notes/);
  assert.match(md, /## Lesson 2: .*\n\nlatency vs bandwidth/);
  assert.match(notesHtml([{ id: 1, title: '<t>', note: '<b>' }]), /&lt;t&gt;[\s\S]*&lt;b&gt;/);
});

test('mistakes come from latest wrong answers across lessons, final, tracks and forgotten cards', () => {
  const p = freshProgress();
  const l3 = course.lessons[2];
  p.quizzes['3'] = { answers: l3.quiz.map((q, i) => (i === 1 ? wrongOf(q) : q.answer)), score: l3.quiz.length - 1, total: l3.quiz.length };
  p.final = { answers: course.finalExam.map((q, i) => (i === 0 ? wrongOf(q) : q.answer)), score: 29, total: 30 };
  const git = course.tracks.find(t => t.id === 'git');
  const ts = { quizzes: { git: { 1: { answers: git.lessons[0].quiz.map(q => wrongOf(q)), score: 0, total: git.lessons[0].quiz.length } } }, exams: { git: { answers: git.finalExam.map((q, i) => (i < 2 ? wrongOf(q) : q.answer)), score: 0, total: git.finalExam.length } } };
  p.srs = { 'q7.0': { box: 1, due: 0, reps: 2, lapses: 1 }, 'q8.0': { box: 3, due: 0, reps: 4, lapses: 1 }, 'g.4': { box: 1, due: 0, reps: 1, lapses: 1 }, 'q3.1': { box: 1, due: 0, reps: 1, lapses: 1 } };
  const m = collectMistakes(p, course, ts);
  const keys = m.map(x => x.key);
  assert.ok(keys.includes('q3.1')); assert.ok(!keys.includes('q3.0'));
  assert.ok(keys.includes('f.0'));
  assert.equal(keys.filter(k => k.startsWith('t.git.1.')).length, git.lessons[0].quiz.length);
  assert.equal(keys.filter(k => k.startsWith('x.git.')).length, 2);
  assert.ok(keys.includes('q7.0')); assert.ok(!keys.includes('q8.0')); assert.ok(!keys.includes('g.4'));
  assert.equal(keys.filter(k => k === 'q3.1').length, 1, 'no duplicates');
  const cards = mistakeCards(m);
  assert.ok(!cards.some(c => c.startsWith('x.')), 'track exam questions are listed but are not review cards');
  const ids = new Set(buildCards(course).map(c => c.id));
  for (const c of cards) assert.ok(ids.has(c), 'every mistake card is a real review card: ' + c);
  const html = mistakesHtml(m);
  assert.match(html, /Your answer: /); assert.doesNotMatch(html, /style=/);
  assert.match(mistakesHtml([]), /No mistakes/);
});

test('mistakes count the new question types correctly (multi, order, typed)', () => {
  const fx = JSON.parse(readFileSync(new URL('./fixtures/question-types.json', import.meta.url), 'utf8'));
  const [typed, , multi, order] = fx;
  const c = { lessons: [{ id: 1, title: 'Fixture', quiz: fx }], finalExam: [], tracks: [] };
  const p = freshProgress();
  // typed right, typed wrong, multi wrong (partial), order right
  p.quizzes['1'] = { answers: [String(typed.answer[0]), 'no idea', [multi.answer[0]], order.items.map((_, i) => i)], score: 2, total: 4 };
  const m = collectMistakes(p, c, { quizzes: {}, exams: {} });
  assert.deepEqual(m.map(x => x.key).sort(), ['q1.1', 'q1.2'], 'only the wrong typed and multi answers are mistakes');
  const html = mistakesHtml(m);
  assert.match(html, /no idea/);
  assert.ok(html.includes(escapeHtml(answerText(multi))), 'the correct multi answer is shown');
});
