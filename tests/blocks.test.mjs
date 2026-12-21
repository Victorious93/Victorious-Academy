// Victorious Framework: unit tests for Phase 0 reusable interactive blocks, card state isolation, and pilot lessons.
import test from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import {
  CARDS_KEY,
  BLOCK_TYPES,
  BUILTIN_TOPOLOGIES,
  freshCardState,
  sanitizeCardState,
  loadCardState,
  saveCardState,
  isReachable,
  parseVBlocksFromHtml,
  validateVBlocks,
  countReadingWords,
} from '../web/blocks.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const content = join(here, '..', 'content');

test('CARDS_KEY is completely separate from core and track progress keys', () => {
  assert.equal(CARDS_KEY, 'victorious-academy-cards-v1');
  assert.notEqual(CARDS_KEY, 'victorious-networking-progress-v1');
  assert.notEqual(CARDS_KEY, 'victorious-academy-tracks-v1');
});

test('sanitizeCardState drops hostile or corrupt values cleanly', () => {
  assert.deepEqual(sanitizeCardState(null), freshCardState());
  const clean = sanitizeCardState({
    viewMode: 'all',
    pos: { 'core:1': 3, bad: -1, huge: 999 },
    blocks: { 'core:1': { 'l1-c3q': { answer: 0, ok: true }, nope: 'bad' } },
  });
  assert.equal(clean.viewMode, 'all');
  assert.deepEqual(clean.pos, { 'core:1': 3 });
  assert.deepEqual(clean.blocks, { 'core:1': { 'l1-c3q': { answer: 0, ok: true } } });
});

test('loadCardState and saveCardState round-trip via an isolated storage key', () => {
  const map = new Map();
  const store = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
  const s = { viewMode: 'cards', pos: { 'core:21': 4 }, blocks: { 'core:21': { 'l21-c2': { choice: 1, ok: true } } } };
  assert.equal(saveCardState(s, store), true);
  assert.deepEqual([...map.keys()], [CARDS_KEY]);
  assert.deepEqual(loadCardState(store), s);
  assert.deepEqual(loadCardState({ getItem: () => '{broken' }), freshCardState());
});

test('phone-printer-web topology reachability responds accurately to link toggles', () => {
  const base = BUILTIN_TOPOLOGIES['phone-printer-web'];
  assert.equal(isReachable(base.nodes, base.links, 'phone', 'printer'), true);
  assert.equal(isReachable(base.nodes, base.links, 'phone', 'web'), true);

  // Disconnect upstream link (ap <-> router): printing still works, website is blocked
  const noUpstream = base.links.map(l => l.id === 'ap-router' ? { ...l, up: false } : l);
  assert.equal(isReachable(base.nodes, noUpstream, 'phone', 'printer'), true);
  assert.equal(isReachable(base.nodes, noUpstream, 'phone', 'web'), false);

  // Disconnect Wi-Fi link (phone <-> ap): both blocked
  const noWifi = base.links.map(l => l.id === 'phone-ap' ? { ...l, up: false } : l);
  assert.equal(isReachable(base.nodes, noWifi, 'phone', 'printer'), false);
  assert.equal(isReachable(base.nodes, noWifi, 'phone', 'web'), false);
});

test('validateVBlocks catches unknown types, duplicate ids, missing fallbacks, bad JSON, and bad microchecks', () => {
  const badHtml = `
    <div class="vblock" data-type="mystery" data-id="b1"><p>Fallback</p></div>
    <div class="vblock" data-type="reveal" data-id="dup"><p>One</p></div>
    <div class="vblock" data-type="reveal" data-id="dup"><p>Two</p></div>
    <div class="vblock" data-type="reveal" data-id="empty"></div>
    <div class="vblock" data-type="predict" data-id="badjson"><p>Prompt</p><ul><li>A</li><li>B</li></ul><pre class="json"><code>{bad</code></pre></div>
    <div class="vblock" data-type="microcheck" data-id="badmc"><p>Prompt</p><ul><li>A</li><li>B</li></ul><pre class="json"><code>{"answer": 9, "explanation": ""}</code></pre></div>
  `;
  const probs = validateVBlocks(badHtml, 'test').join('\n');
  assert.match(probs, /unknown data-type "mystery"/);
  assert.match(probs, /duplicate vblock data-id "dup"/);
  assert.match(probs, /missing text fallback/);
  assert.match(probs, /invalid JSON/);
  assert.match(probs, /answer index out of range/);
  assert.match(probs, /missing explanation/);
});

test('Phase 0 pilot lessons (Core 1, Core 21, ESP32 1) meet card budgets, block minimums, and preserve quizzes', () => {
  const { problems, course } = buildCourse(content);
  assert.deepEqual(problems, []);

  const l1 = course.lessons[0];
  const l21 = course.lessons[20];
  const esp1 = course.tracks.find(t => t.id === 'esp32').lessons[0];

  for (const [name, lesson, minW, maxW, quizLen] of [
    ['Core 1', l1, 350, 600, 6],
    ['Core 21', l21, 350, 600, 10],
    ['ESP32 1', esp1, 300, 500, 6],
  ]) {
    assert.equal(lesson.format, 'cards', `${name}: format cards`);
    assert.equal(lesson.quiz.length, quizLen, `${name}: end-quiz count preserved`);
    assert.ok(lesson.readingWords >= minW && lesson.readingWords <= maxW, `${name}: readingWords ${lesson.readingWords} in ${minW}-${maxW}`);
    const blocks = parseVBlocksFromHtml(lesson.html);
    assert.ok(blocks.length >= 4, `${name}: has interactive blocks`);
    const mc = blocks.filter(b => b.type === 'microcheck');
    assert.ok(mc.length >= 2, `${name}: at least 2 inline microchecks`);
    assert.ok(blocks.every(b => BLOCK_TYPES.includes(b.type)), `${name}: all block types known`);
    // Every individual card must stay at or below 120 reading words
    for (const card of lesson.body.split(/\n(?=## )/)) {
      assert.ok(countReadingWords(card) <= 120, `${name} card "${card.split('\n')[0]}" exceeds 120 words`);
    }
  }
});
