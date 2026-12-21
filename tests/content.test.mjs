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
const CARD_LESSONS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
const EXPANDED = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72]);

// v1.0.0 source entries corrected in place (Level 3 deepening pass). The id stays, so every lesson that cites it
// keeps its exact v1 text; only the registry entry changes. Each value records the old entry and why it changed.
const REVISED_SOURCES = {
  S25: 'was "Wireshark: capture filtering", a duplicate of S46; now the Wireshark Ethernet capture-setup page (lesson 13)',
  S26: 'was the Linux DSA switch-driver page, which is not a VLAN source; now the IEEE 802.1Q working-group page (lesson 14)',
  S28: 'was NIST IR 8235, mistitled as a Wi-Fi source (it covers first-responder mobile devices); now NIST SP 800-153 (lessons 16, 17)',
  S29: 'was the Kali Aircrack-ng tool page used as Wi-Fi fundamentals; now the IEEE 802.11 working-group approval notice (lesson 16)',
  S41: 'was RFC 8446, obsoleted by RFC 9846 (lessons 21, 46)',
  S71: 'was RFC 3376, obsoleted by RFC 9776 (lessons 13, 34)',
  S102: 'was titled as ESP32 chip documentation but pointed at the ESP-IDF getting-started page, the same page as S104; now the ESP32 Series Datasheet (lessons 51, 52)',
  S110: 'was the ?title=Sample_Rate_Tutorial address, which could not be fetched when Level 10 was checked; now the TimingTutorial address the same GNU Radio Sample Rate Tutorial was read at (lessons 56, 58)',
};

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
  // Corrected entries are listed in REVISED_SOURCES.
  for (const [id, entry] of Object.entries(legacy.sources)) {
    if (id in REVISED_SOURCES) {
      assert.notDeepEqual(course.sources[id], entry, `source ${id} is listed as revised but still equals v1`);
      assert.match(course.sources[id].url, /^https:\/\//, `source ${id}`);
      continue;
    }
    assert.deepEqual(course.sources[id], entry, `source ${id}`);
  }
  assert.notEqual(course.sources.S25.url, course.sources.S46.url, 'S25 and S46 used to be the same page');
  assert.notEqual(course.sources.S102.url, course.sources.S104.url, 'S102 and S104 used to be the same page');
});

test('expanded lessons keep their original questions first and follow either the textbook or card-pilot contract', () => {
  const { course } = buildCourse(content);
  for (const id of EXPANDED) {
    const l = course.lessons[id - 1], w = legacy.lessons[id - 1];
    assert.deepEqual(l.quiz.slice(0, w.quiz.length), w.quiz, `lesson ${id}: original questions must stay first so review-card ids remain stable`);
    assert.ok(l.quiz.length >= 6, `lesson ${id}: at least 6 questions`);
    assert.deepEqual(l.references.slice(0, w.references.length), w.references);
    if (l.format === 'cards') {
      assert.ok(CARD_LESSONS.has(id), `lesson ${id}: card format must be in CARD_LESSONS allowlist`);
      assert.ok(l.readingWords >= 350 && l.readingWords <= 600, `lesson ${id}: card readingWords ${l.readingWords} must be 350-600`);
      assert.ok(l.body.includes('## Common mistake'), `lesson ${id}: Common mistake card`);
      assert.ok(l.body.includes('data-type="microcheck"'), `lesson ${id}: inline microcheck`);
      const cards = l.body.trim().split(/(?=^## )/m);
      for (const card of cards) {
        const cleaned = card.replace(/::: *\{\.(?:vblock|vdiagram)[\s\S]*?:::/g, ' ')
          .replace(/::: *\{\.vnatlab[\s\S]*?\n:::\n?/g, ' ').replace(/```[\s\S]*?```/g, ' ').replace(/^#{1,6}\s+/gm, ' ');
        const cw = cleaned.split(/\s+/).filter(Boolean).length;
        assert.ok(cw <= 120, `lesson ${id}: card "${card.split('\n')[0]}" has ${cw} reading words (max 120)`);
      }
      continue;
    }
    assert.ok(!CARD_LESSONS.has(id), `lesson ${id}: listed in CARD_LESSONS but missing format: "cards"`);
    assert.ok(l.words >= 900, `lesson ${id}: ${l.words} words`);
    assert.ok(l.words > w.words * 2, `lesson ${id}: more than doubled`);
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
