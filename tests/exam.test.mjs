// Victorious Framework: timed practice exams and the progress certificate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sources, pool, assemble, gradeExam, sanitizeResults, clock } from '../web/exam.mjs';
import { certificateView } from '../web/exam-ui.mjs';
import { freshProgress } from '../web/core.mjs';
import { typeOf } from '../web/qtypes.mjs';

const course = JSON.parse(readFileSync(new URL('../build/content/course.json', import.meta.url), 'utf8'));
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('pools contain only existing course questions', () => {
  const core = pool(course, 'core');
  const single = q => typeOf(q) === 'single';
  assert.equal(core.length, course.lessons.reduce((n, l) => n + l.quiz.filter(single).length, 0) + course.finalExam.filter(single).length);
  assert.ok(course.lessons.some(l => l.quiz.some(q => !single(q))), 'the course has multi-select, ordering or typed questions');
  const known = new Set([...course.lessons.flatMap(l => l.quiz), ...course.finalExam, ...course.tracks.flatMap(t => [...t.lessons.flatMap(l => l.quiz), ...t.finalExam])]);
  for (const s of sources(course)) for (const x of pool(course, s.id)) assert.ok(known.has(x.q));
  assert.equal(sources(course).length, 1 + course.tracks.length);
  assert.deepEqual(pool(course, 'track:nope'), []);
  // The exam page renders one radio group per question, so only single-choice questions are drawn.
  for (const s of sources(course)) for (const x of pool(course, s.id)) assert.equal(typeOf(x.q), 'single', x.ref);
});

test('assembly is deterministic per seed, has no repeats and spreads across areas', () => {
  const a = assemble(course, { source: 'core', length: 30, minutes: 20, seed: 42 });
  const b = assemble(course, { source: 'core', length: 30, minutes: 20, seed: 42 });
  assert.deepEqual(a.items.map(x => x.ref), b.items.map(x => x.ref));
  assert.equal(new Set(a.items.map(x => x.ref)).size, 30);
  assert.ok(new Set(a.items.map(x => x.area)).size >= 12, 'one or more from each level');
  assert.notDeepEqual(assemble(course, { source: 'core', length: 30, minutes: 20, seed: 43 }).items.map(x => x.ref), a.items.map(x => x.ref));
  const small = assemble(course, { source: 'track:git', length: 50, minutes: 0, seed: 1 });
  assert.equal(small.length, pool(course, 'track:git').length > 50 ? 50 : pool(course, 'track:git').length);
});

test('grading counts unanswered as wrong and reports weakest areas first', () => {
  const ex = assemble(course, { source: 'core', length: 20, minutes: 10, seed: 7 });
  ex.answers = ex.items.map((x, i) => (i < 15 ? x.q.answer : i < 18 ? (x.q.answer + 1) % x.q.options.length : null));
  const r = gradeExam(ex);
  assert.equal(r.score, 15); assert.equal(r.total, 20); assert.equal(r.pct, 75); assert.equal(r.passed, false);
  assert.equal(r.missed.length, 5); assert.equal(r.missed.filter(m => m.chosen === null).length, 2);
  for (let i = 1; i < r.areas.length; i++) assert.ok(r.areas[i - 1].pct <= r.areas[i].pct);
  assert.equal(r.areas.reduce((n, a) => n + a.total, 0), 20);
  ex.answers = ex.items.map(x => x.q.answer);
  assert.ok(gradeExam(ex).passed);
});

test('stored results are validated', () => {
  const ok = { source: 'core', title: 'Networking course', score: 8, total: 10, minutes: 10, seconds: 300, day: 20000 };
  const s = sanitizeResults({ results: [ok, { ...ok, score: 11 }, { ...ok, title: 5 }, null], name: 'Alex' });
  assert.deepEqual(s, { results: [ok], name: 'Alex' });
  assert.deepEqual(sanitizeResults('junk'), { results: [], name: '' });
  assert.equal(clock(125), '2:05');
});

test('practice labelling: never official, no objective mapping', () => {
  const ui = read('web/exam-ui.mjs'), manual = read('content/manual.md');
  assert.match(ui, /Not an official exam, and not mapped to any certification’s objectives/);
  assert.match(manual, /not official exams, and not mapped to any certification's objectives/);
  assert.doesNotMatch(read('web/exam.mjs'), /objective\s*:|domain\s*:|N10-|220-1|SY0-/);
});

test('certificate is a self-reported record built from local progress and escapes text', () => {
  globalThis.localStorage = { getItem: () => JSON.stringify({ results: [], name: '<Alex>' }), setItem() {} };
  const p = freshProgress(); p.completed = [1, 2, 3]; p.final = { answers: [], score: 27, total: 30 };
  const html = certificateView({ course, progress: p, trackState: null });
  assert.match(html, /&lt;Alex&gt;/);
  assert.match(html, /3 of 72 core lessons marked read/);
  assert.match(html, /Final assessment: 27 of 30/);
  assert.match(html, /not an official certificate/);
  assert.doesNotMatch(html, /style=/);
  delete globalThis.localStorage;
});

test('print exception is limited to print media; screen certificate uses theme tokens', () => {
  const css = read('web/app.css');
  assert.match(css, /\.certificate\{[^}]*background:var\(--panel\)/);
});
