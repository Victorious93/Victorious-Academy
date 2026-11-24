// Victorious Framework: the content pipeline must reproduce the shipped v1.0.0 course exactly
// (apart from the intentional removal of CSP-violating <colgroup> hints), and must reject bad content.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, cpSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildCourse, parseSource, serializeSource } from '../scripts/lib/content.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const content = join(here, '..', 'content');
const legacy = JSON.parse(readFileSync(join(here, '..', 'legacy', 'course.v1.json'), 'utf8'));
const noColgroup = html => html.replace(/<colgroup>[\s\S]*?<\/colgroup>\n?/g, '');

// Lessons deliberately expanded since v1.0.0. Everything else must still match the shipped text exactly.
const EXPANDED = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

test('sources build without validation problems', () => {
  const { problems } = buildCourse(content);
  assert.deepEqual(problems, []);
});

test('structure counts are consistent', () => {
  const { course } = buildCourse(content);
  assert.equal(course.levels.length, 12);
  assert.equal(course.lessons.length, course.levels.length * 6);
  assert.ok(course.lessons.every(l => l.quiz.length >= 3));
  assert.ok(course.glossary.length >= 132);
});

test('untouched v1.0.0 lessons and labs are reproduced exactly', () => {
  const { course } = buildCourse(content);
  for (const [i, l] of course.lessons.entries()) {
    if (EXPANDED.has(l.id)) continue;
    const w = legacy.lessons[i];
    assert.equal(l.body, w.body, `lesson ${l.id} body`);
    assert.equal(l.html, noColgroup(w.html).trimEnd(), `lesson ${l.id} html`);
    assert.equal(l.words, w.words, `lesson ${l.id} words`);
    assert.deepEqual(l.quiz, w.quiz); assert.deepEqual(l.references, w.references); assert.equal(l.visual, w.visual);
  }
  for (const [i, l] of course.labs.entries()) {
    assert.equal(l.body, legacy.labs[i].body); assert.equal(l.html, noColgroup(legacy.labs[i].html).trimEnd());
  }
  for (const k of ['levels', 'atlas', 'catalog', 'glossary', 'finalExam']) assert.deepEqual(course[k], legacy[k], k);
  // Sources may only grow: every v1 entry must be unchanged (ids are cited from lessons).
  for (const [id, entry] of Object.entries(legacy.sources)) assert.deepEqual(course.sources[id], entry, `source ${id}`);
});

test('expanded lessons keep their original questions first and grow in substance', () => {
  const { course } = buildCourse(content);
  for (const id of EXPANDED) {
    const l = course.lessons[id - 1], w = legacy.lessons[id - 1];
    assert.deepEqual(l.quiz.slice(0, w.quiz.length), w.quiz, `lesson ${id}: original questions must stay first so review-card ids remain stable`);
    assert.ok(l.quiz.length >= 6, `lesson ${id}: at least 6 questions`);
    assert.ok(l.words >= 900, `lesson ${id}: ${l.words} words`);
    assert.ok(l.words > w.words * 2, `lesson ${id}: more than doubled`);
    assert.deepEqual(l.references.slice(0, w.references.length), w.references);
    for (const heading of ['## Learn', '## Worked example', '## Practice', '## Common mistake']) assert.ok(l.body.includes(heading), `lesson ${id}: ${heading}`);
    // the opening 'Learn' paragraph is the learning objective; it must not be rewritten
    assert.equal(l.body.split('\n\n')[1], w.body.split('\n\n')[1]);
  }
});

test('every quiz question has a distinct correct answer position mix (no always-first answers)', () => {
  const { course } = buildCourse(content);
  for (const id of EXPANDED) {
    const answers = course.lessons[id - 1].quiz.map(q => q.answer);
    assert.ok(new Set(answers).size > 1, `lesson ${id}: answers vary in position`);
  }
});

test('no rendered lesson or lab contains inline style attributes (page CSP forbids them)', () => {
  const { course } = buildCourse(content);
  for (const item of [...course.lessons, ...course.labs]) assert.ok(!/\sstyle=/.test(item.html), `${item.title}`);
  assert.ok(!/\sstyle=/.test(course.introHtml) && !/\sstyle=/.test(course.guideHtml));
});

test('front matter round-trips', () => {
  const meta = { id: 3, title: 'T', quiz: [] };
  assert.deepEqual(parseSource(serializeSource(meta, 'Body\n\n---\n\nrule'), 'x').meta, meta);
  assert.equal(parseSource(serializeSource(meta, 'Body\n\n---\n\nrule'), 'x').body, 'Body\n\n---\n\nrule');
});

function scratchCopy() {
  const dir = mkdtempSync(join(tmpdir(), 'victorious-content-'));
  cpSync(content, dir, { recursive: true });
  return dir;
}

test('validation catches broken quizzes, references, visuals and numbering', () => {
  const dir = scratchCopy();
  const file = join(dir, 'lessons', readdirSync(join(dir, 'lessons'))[0]);
  const { meta, body } = parseSource(readFileSync(file, 'utf8'), file);
  meta.quiz[0].answer = 9;
  meta.quiz[1].explanation = '';
  meta.quiz[2].options = ['same', 'Same'];
  meta.references = ['S999'];
  meta.visual = 'nope';
  writeFileSync(file, serializeSource(meta, body));
  const { problems } = buildCourse(dir);
  const text = problems.join('\n');
  for (const needle of ['answer index out of range', 'missing explanation', 'duplicate options', 'unknown reference S999', 'unknown visual nope']) assert.match(text, new RegExp(needle));
});
