// Victorious Framework: unit tests for the pure course modules. Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { freshProgress, sanitizeProgress, reconcile, grade, subnet } from '../web/core.mjs';
import { buildCards, review, buildSession, summarize, touchStreak, liveStreak, mulberry32, INTERVAL_DAYS, MAX_BOX, isLeech } from '../web/srs.mjs';
import { DRILL_TYPES, makeDrill, checkAnswer, pickType, recordDrill, prefixForHosts } from '../web/drills.mjs';
import { journey } from '../web/sim.mjs';
import { search, tokenize } from '../web/search.mjs';
import { videoResumeTime } from '../web/video-playback.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const course = JSON.parse(readFileSync(process.env.COURSE_JSON ?? join(here, '..', 'legacy', 'course.v1.json'), 'utf8'));

// ---- progress schema -------------------------------------------------------

test('a v1 backup imports and upgrades to the current schema', () => {
  const v1 = { schema: 1, completed: [1, 2], bookmarks: [], notes: { 3: 'x' }, quizzes: { 1: { answers: [0, 1, 2], score: 2, total: 3 } }, labs: [], final: null, lastLesson: 2 };
  const out = sanitizeProgress(v1);
  assert.equal(out.schema, 2);
  assert.deepEqual(out.srs, {});
  assert.deepEqual(out.videoState, {});
  assert.equal(out.streak.count, 0);
  assert.equal(out.quizzes[1].score, 2);
});

test('round-trips a populated v2 record', () => {
  const p = freshProgress();
  p.srs['q1.0'] = { box: 3, due: 20000, reps: 4, lapses: 1 };
  p.drills = { attempted: 5, correct: 3, byType: { network: { a: 5, c: 3 } } };
  p.streak = { last: 20000, count: 3, best: 7 };
  p.videoState['01-packet-journey'] = { time: 32.5, rate: 1.25, revision: 2 };
  assert.deepEqual(sanitizeProgress(JSON.parse(JSON.stringify(p))), p);
});

test('imports video history from v1.1 backups and discards invalid video entries', () => {
  const old = { ...freshProgress(), schema: 1, notes: { 1: 'Retain this note' } };
  old.videoState = {
    '01-packet-journey': { time: 32.5, rate: 0.75, revision: 2 },
    '02-subnetting': { time: 28.25, rate: 8, revision: 2 },
    '03-dns-and-tcp': { time: -10, rate: 2, revision: 2 },
    '04-troubleshooting': { time: 25, rate: 2, revision: 0 },
    '05-kali-lab': { time: Infinity, rate: 2, revision: 2 },
    bogus: { time: 10, rate: 2, revision: 2 },
  };
  const upgraded = sanitizeProgress(old);
  assert.deepEqual(upgraded.notes, old.notes);
  assert.deepEqual(upgraded.videoState, {
    '01-packet-journey': { time: 32.5, rate: 0.75, revision: 2 },
    '02-subnetting': { time: 28.25, rate: 1, revision: 2 },
  });
});

test('video resume starts from the beginning for a finished video or a different media revision', () => {
  const video = { durationSeconds: 160, mediaRevision: 2 };
  assert.equal(videoResumeTime({ time: 46.25, revision: 2 }, video), 46.25);
  assert.equal(videoResumeTime({ time: 46.25, revision: 1 }, video), 0);
  assert.equal(videoResumeTime({ time: 159, revision: 2 }, video), 0);
  assert.equal(videoResumeTime(undefined, video), 0);
});

test('rejects malformed review, drill and streak data', () => {
  const base = () => JSON.parse(JSON.stringify(freshProgress()));
  const bad = [
    p => { p.srs['bogus'] = { box: 1, due: 1, reps: 1, lapses: 0 }; },
    p => { p.srs['q1.0'] = { box: 99, due: 1, reps: 1, lapses: 0 }; },
    p => { p.drills = { attempted: 1, correct: 5, byType: {} }; },
    p => { p.streak = { last: -1, count: 1, best: 1 }; },
    p => { p.quizzes[1] = { answers: [9], score: 0, total: 1 }; },
  ];
  for (const mutate of bad) { const p = base(); mutate(p); assert.throws(() => sanitizeProgress(p)); }
});

test('reconcile re-grades matching quizzes and drops changed ones', () => {
  const p = freshProgress();
  p.quizzes[1] = { answers: [0, 0, 0], score: 3, total: 3 }; // score deliberately wrong
  p.quizzes[2] = { answers: [0, 0], score: 2, total: 2 };    // wrong length for a 3-question quiz
  p.final = { answers: [0], score: 1, total: 1 };            // wrong length for the final exam
  reconcile(p, course);
  assert.equal(p.quizzes[1].score, course.lessons[0].quiz.filter(q => q.answer === 0).length);
  assert.equal(p.quizzes[2], undefined);
  assert.equal(p.final, null);
});

// ---- spaced repetition -----------------------------------------------------

test('cards are built for every quiz, final question and glossary term', () => {
  const cards = buildCards(course);
  const expected = course.lessons.reduce((n, l) => n + l.quiz.length, 0) + course.finalExam.length + course.glossary.length;
  assert.equal(cards.length, expected);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length, 'card ids are unique');
});

test('scheduling: good, easy and again move cards as documented', () => {
  const day = 20000;
  const first = review(undefined, 'good', day);
  assert.equal(first.box, 2); assert.equal(first.due, day + INTERVAL_DAYS[2]);
  assert.equal(review(undefined, 'easy', day).box, 3);
  const lapsed = review({ box: 5, due: day, reps: 9, lapses: 3 }, 'again', day);
  assert.deepEqual(lapsed, { box: 1, due: day, reps: 10, lapses: 4 });
  assert.ok(isLeech(lapsed));
  assert.equal(review({ box: MAX_BOX, due: 0, reps: 0, lapses: 0 }, 'easy', day).box, MAX_BOX, 'box is capped');
});

test('review never mutates its input', () => {
  const rec = Object.freeze({ box: 2, due: 5, reps: 1, lapses: 0 });
  assert.doesNotThrow(() => review(rec, 'good', 10));
});

test('session: new cards unlock only for started lessons, weak cards first, limits respected', () => {
  const cards = buildCards(course);
  const p = freshProgress();
  assert.equal(buildSession(cards, p, 100).length, 0, 'nothing to review before starting');

  p.completed = [1];
  p.quizzes[1] = { answers: [9 % 3, 9 % 3, 9 % 3], score: 0, total: 3 };
  const q1 = course.lessons[0].quiz;
  p.quizzes[1].answers = q1.map(q => (q.answer + 1) % 3); // every answer wrong
  const session = buildSession(cards, p, 100, { newLimit: 3, rng: mulberry32(1) });
  assert.equal(session.length, 3);
  assert.ok(session.every(c => c.lesson === 1), 'weak lesson-1 cards come first');

  p.srs['q1.0'] = { box: 1, due: 90, reps: 1, lapses: 0 };
  const due = buildSession(cards, p, 100, { newLimit: 0 });
  assert.deepEqual(due.map(c => c.id), ['q1.0']);
  assert.equal(buildSession(cards, p, 100, { newLimit: 50, max: 5 }).length, 5, 'max caps the session');
});

test('summary counts due, learning and mature cards', () => {
  const cards = buildCards(course);
  const p = freshProgress();
  p.completed = [1];
  p.srs['q1.0'] = { box: 1, due: 5, reps: 1, lapses: 0 };
  p.srs['q1.1'] = { box: 5, due: 500, reps: 5, lapses: 4 };
  const s = summarize(cards, p, 10);
  assert.equal(s.due, 1); assert.equal(s.learning, 1); assert.equal(s.mature, 1); assert.equal(s.leeches, 1);
});

test('streak grows on consecutive days and resets after a gap', () => {
  let s = { last: null, count: 0, best: 0 };
  s = touchStreak(s, 10); s = touchStreak(s, 10); assert.equal(s.count, 1);
  s = touchStreak(s, 11); s = touchStreak(s, 12); assert.equal(s.count, 3);
  s = touchStreak(s, 15); assert.equal(s.count, 1); assert.equal(s.best, 3);
  assert.equal(liveStreak(s, 15), 1); assert.equal(liveStreak(s, 16), 1); assert.equal(liveStreak(s, 17), 0);
});

// ---- drills ----------------------------------------------------------------

// Independent reference using plain bit arithmetic, not core.subnet.
function reference(host, prefix) {
  const o = host.split('.').map(Number);
  const addr = ((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3];
  const size = 2 ** (32 - prefix);
  const start = Math.floor(addr / size) * size;
  const text = n => [Math.floor(n / 2 ** 24) % 256, Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256].join('.');
  return { network: text(start), broadcast: text(start + size - 1), last: text(start + size - 2), mask: text(2 ** 32 - size) };
}

test('2,000 generated drills agree with an independent calculation and accept their own answer', () => {
  const rng = mulberry32(2026);
  for (let i = 0; i < 2000; i++) {
    const type = DRILL_TYPES[i % DRILL_TYPES.length].id;
    const d = makeDrill(type, rng);
    const [, host, prefix] = d.prompt.match(/(\d+\.\d+\.\d+\.\d+)\/(\d+)/) ?? [];
    if (host && type === 'network') assert.equal(d.expected, reference(host, Number(prefix)).network);
    if (host && type === 'broadcast') assert.equal(d.expected, reference(host, Number(prefix)).broadcast);
    if (host && type === 'last-usable') assert.equal(d.expected, reference(host, Number(prefix)).last);
    if (type === 'mask') assert.equal(d.expected, reference('0.0.0.0', Number(d.prompt.match(/\/(\d+)/)[1])).mask);
    assert.ok(checkAnswer(d, d.kind === 'choice' ? d.answer : d.expected).correct, `${type}: ${d.prompt}`);
    assert.ok(!checkAnswer(d, d.kind === 'choice' ? d.options.length : 'wrong').correct);
  }
});

test('answer normalisation: slashes, spaces, commas and IP spelling', () => {
  const ip = makeDrill('network', mulberry32(3));
  assert.ok(checkAnswer(ip, `  ${ip.expected}  `).correct);
  const hosts = { type: 'hosts', kind: 'text', format: 'number', expected: '1022' };
  assert.ok(checkAnswer(hosts, '1,022').correct);
  const fit = { type: 'fit', kind: 'text', format: 'number', expected: '25' };
  assert.ok(checkAnswer(fit, '/25').correct); assert.ok(checkAnswer(fit, '25').correct); assert.ok(!checkAnswer(fit, '26').correct);
  assert.ok(!checkAnswer(ip, '999.1.1.1').correct);
});

test('prefixForHosts picks the longest prefix that still fits', () => {
  for (const [hosts, prefix] of [[2, 30], [6, 29], [7, 28], [30, 27], [31, 26], [100, 25], [254, 24], [255, 23], [1000, 22]]) {
    assert.equal(prefixForHosts(hosts), prefix, `${hosts} hosts`);
    assert.ok(subnet(`10.0.0.0/${prefix}`).usable >= hosts);
    assert.ok(2 ** (31 - prefix) - 2 < hosts, 'one bit longer would be too small'); // classic 2^n-2 rule; /31 is a special case
  }
});

test('type picker favours weak types and drill records accumulate', () => {
  const byType = Object.fromEntries(DRILL_TYPES.map(t => [t.id, { a: 10, c: 10 }]));
  byType.broadcast = { a: 10, c: 0 };
  const rng = mulberry32(11); let hits = 0;
  for (let i = 0; i < 1000; i++) if (pickType(byType, rng) === 'broadcast') hits++;
  assert.ok(hits > 1000 / DRILL_TYPES.length * 2, `weak type picked ${hits}/1000`);
  const r = recordDrill(recordDrill({ attempted: 0, correct: 0, byType: {} }, 'network', true), 'network', false);
  assert.deepEqual(r, { attempted: 2, correct: 1, byType: { network: { a: 2, c: 1 } } });
});

// ---- packet journey --------------------------------------------------------

test('remote journey: MACs change per router, TTL falls by one per router, NAT rewrites the source', () => {
  const steps = journey({ scenario: 'remote', nat: true, ttl: 64 });
  const frames = steps.filter(s => s.frame);
  assert.equal(frames.length, 4);
  assert.equal(frames[1].frame.ttl, 63); assert.equal(frames[2].frame.ttl, 62); assert.equal(frames.at(-1).frame.ttl, 62);
  assert.ok(frames[1].changed.includes('srcIp'), 'NAT rewrites the source');
  assert.ok(frames[1].changed.includes('srcMac') && frames[1].changed.includes('dstMac'));
  assert.ok(!frames[2].changed.includes('srcIp') && !frames[2].changed.includes('dstIp'), 'IPs stay constant after NAT');
  assert.equal(frames.at(-1).frame.dstIp, '198.51.100.20');
  assert.ok(steps.at(-1).delivered);
});

test('without NAT the private source address is preserved', () => {
  const frames = journey({ nat: false }).filter(s => s.frame);
  assert.ok(frames.every(s => s.frame.srcIp === '192.0.2.10'));
});

test('local journey involves no router: TTL and MACs never change', () => {
  const frames = journey({ scenario: 'local', ttl: 64 }).filter(s => s.frame);
  assert.equal(frames.length, 2);
  assert.ok(frames.every(s => s.frame.ttl === 64));
  assert.equal(frames[1].changed.length, 0);
});

test('TTL 1 dies at the first router, TTL 2 at the second, TTL 3 arrives (traceroute behaviour)', () => {
  assert.equal(journey({ ttl: 1 }).at(-1).where, 'Home router');
  assert.equal(journey({ ttl: 2 }).at(-1).where, 'ISP router');
  assert.ok(journey({ ttl: 3 }).at(-1).delivered);
  assert.ok(journey({ ttl: 1 }).at(-1).failed);
});

test('a missing default gateway stops remote traffic but not local traffic', () => {
  assert.ok(journey({ scenario: 'remote', gateway: false }).at(-1).failed);
  assert.ok(journey({ scenario: 'local', gateway: false }).at(-1).delivered);
});

test('journey validates its inputs', () => {
  assert.throws(() => journey({ ttl: 0 })); assert.throws(() => journey({ ttl: 300 }));
  assert.throws(() => journey({ ttl: 1.5 })); assert.throws(() => journey({ scenario: 'nope' }));
});

// ---- search ----------------------------------------------------------------

test('search requires every term and ranks title matches first', () => {
  const r = search(course, 'subnet mask');
  assert.ok(r.lessons.length > 0);
  for (const { lesson } of r.lessons) assert.ok(/subnet/i.test(lesson.title + lesson.body) && /mask/i.test(lesson.title + lesson.body));
  const scores = r.lessons.map(l => l.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.equal(search(course, 'zzzzqqq').lessons.length, 0);
  assert.deepEqual(search(course, '   ').lessons, []);
  assert.deepEqual(tokenize('Wi-Fi 802.11 C++'), ['wi-fi', '802.11', 'c++']);
});

test('grade rejects unanswered questions', () => {
  assert.throws(() => grade(course.lessons[0].quiz, [NaN, 0, 0]));
});
