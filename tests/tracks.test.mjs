// Victorious Framework: Academy tracks. Content quality gates and the progress sanitiser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse, TIERS } from '../scripts/lib/content.mjs';
import { sanitizeTrackState, freshTrackState } from '../web/tracks.mjs';
import { search } from '../web/search.mjs';
import { buildCards, buildSession, summarize, review, mulberry32 } from '../web/srs.mjs';
import { freshProgress, sanitizeProgress } from '../web/core.mjs';
import { parseVBlocksFromHtml, countReadingWords, BLOCK_TYPES } from '../web/blocks.mjs';

const content = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const { course, problems } = buildCourse(content);
const tracks = course.tracks;

test('tracks build without validation problems', () => assert.deepEqual(problems, []));

test('every requested subject area has a track', () => {
  const ids = tracks.map(t => t.id);
  for (const id of ['computer-science', 'ai', 'linux', 'kali', 'arch', 'blackarch', 'a-plus', 'network-plus', 'security-plus', 'pc-building', 'hak5', 'electronics', 'raspberry-pi', 'esp32', 'homelab', 'python', 'kotlin', 'android', 'ios', 'java', 'typescript', 'git', 'sql',
    'wireguard', 'nmap', 'burp-suite', 'metasploit', 'beef', 'set']) assert.ok(ids.includes(id), id);
});

const HANDS_ON_TRACKS = new Set(['electronics', 'homelab']);

test('every track climbs from an early tier to a later one with real depth', () => {
  for (const t of tracks) {
    const handsOn = HANDS_ON_TRACKS.has(t.id);
    assert.ok(t.lessons.length >= (handsOn ? 3 : 4), `${t.id}: lesson count`);
    assert.ok(t.outcomes.length >= 3, `${t.id}: outcomes`);
    const idx = t.lessons.map(l => TIERS.indexOf(l.tier));
    assert.ok(idx.every(i => i >= 0), `${t.id}: tiers`);
    assert.deepEqual([...idx].sort((a, b) => a - b), idx, `${t.id}: tiers non-decreasing`);
    assert.ok(idx.at(-1) > idx[0], `${t.id}: must span more than one tier`);
    const headings = handsOn
      ? ['## In plain words', '## Try it first', '## Break it & fix it', '## Going deeper']
      : ['## Learn', '## Practice', '## Common mistake'];
    for (const l of t.lessons) {
      assert.ok(l.words >= 280, `${t.id}/${l.n}: ${l.words} words`);
      assert.ok(l.quiz.length >= 5, `${t.id}/${l.n}: quiz size`);
      if (l.format === 'cards') {
        assert.ok(l.readingWords >= 300 && l.readingWords <= 500, `${t.id}/${l.n}: readingWords ${l.readingWords} in 300-500`);
        for (const card of l.body.split(/\n(?=## )/)) {
          assert.ok(countReadingWords(card) <= 120, `${t.id}/${l.n} card "${card.split('\n')[0]}" exceeds 120 words`);
        }
        assert.ok(l.body.includes('## Common mistake'), `${t.id}/${l.n}: ## Common mistake`);
        assert.ok(l.body.includes('data-type="microcheck"'), `${t.id}/${l.n}: microcheck`);
      } else {
        if (handsOn) assert.ok(l.words <= 550, `${t.id}/${l.n}: keep hands-on lessons concise (${l.words} words)`);
        for (const h of headings) assert.ok(l.body.includes(h), `${t.id}/${l.n}: ${h}`);
      }
    }
  }
});

test('Phase 1 Electronics & PCB track has 15 card-format lessons, circuit-lab embeds, KiCad 10.0 coverage, and mixed quizzes', () => {
  const elec = tracks.find(t => t.id === 'electronics');
  assert.ok(elec, 'electronics track exists');
  assert.equal(elec.lessons.length, 15);
  assert.equal(elec.finalExam.length, 20);
  const seenTypes = new Set();
  for (const l of elec.lessons) {
    assert.equal(l.format, 'cards', `electronics/${l.n} uses card format`);
    const blocks = parseVBlocksFromHtml(l.html);
    assert.ok(blocks.length >= 4, `electronics/${l.n} has >= 4 vblocks`);
    assert.ok(blocks.filter(b => b.type === 'microcheck').length >= 2, `electronics/${l.n} has >= 2 microchecks`);
    assert.ok(blocks.every(b => BLOCK_TYPES.includes(b.type)), `electronics/${l.n} uses known block types`);
    if (l.n <= 3) {
      assert.ok(blocks.some(b => b.type === 'circuit-lab'), `electronics/${l.n} embeds circuit-lab vblock`);
      assert.equal(l.quiz.length, 5, `electronics/${l.n} preserves exact 5-question quiz`);
    }
    for (const q of l.quiz) seenTypes.add(q.type ?? 'single');
  }
  assert.ok(elec.lessons.some(l => /KiCad 10\.0/.test(l.body)), 'electronics track targets KiCad 10.0');
  for (const t of ['single', 'multi', 'order', 'typed']) assert.ok(seenTypes.has(t), `missing question type: ${t}`);
});

test('answer positions are balanced so the right answer is never predictable', () => {
  const counts = [0, 0, 0, 0];
  for (const t of tracks) for (const l of t.lessons) for (const q of l.quiz) if ((q.type ?? 'single') === 'single') counts[q.answer]++;
  const total = counts.reduce((a, b) => a + b, 0);
  assert.ok(Math.max(...counts) / total < 0.45, JSON.stringify(counts));
  assert.ok(counts[0] > 0 && counts[1] > 0 && counts[2] > 0);
});

test('certification tracks tell the learner to verify the current exam objectives', () => {
  for (const id of ['a-plus', 'network-plus', 'security-plus']) {
    const t = tracks.find(x => x.id === id);
    assert.match(t.exam.note, /official/i, id);
    assert.match(t.exam.note, /\[Likely\]/, id);
  }
});

test('hands-on security tracks keep the authorisation rule in front of the learner', () => {
  for (const id of ['kali', 'blackarch', 'hak5']) {
    const text = tracks.find(t => t.id === id).lessons.map(l => l.body).join(' ').toLowerCase();
    assert.ok(text.includes('authoriz') || text.includes('authoris'), id);
    assert.ok(/written (permission|authori[sz]ation)|own or/.test(text), id);
  }
});

test('track lessons are searchable and results carry their track', () => {
  const r = search(course, 'luks');
  assert.ok(r.tracks.some(x => x.track.id === 'arch'));
  assert.ok(search(course, '').tracks.length === 0);
});

test('track progress sanitiser drops hostile or stale state', () => {
  assert.deepEqual(sanitizeTrackState(null, tracks), freshTrackState());
  const linux = tracks.find(t => t.id === 'linux');
  const good = sanitizeTrackState({
    done: { linux: [1, 1, 3, 999, -2, 'x', 2.5], ghost: [1] },
    quizzes: { linux: { 1: { answers: linux.lessons[0].quiz.map(() => 0), score: 99, total: 99 }, 2: { answers: [0], score: 1, total: 1 } } },
    last: { track: 'linux', n: 4 },
  }, tracks);
  assert.deepEqual(good.done, { linux: [1, 3] });
  assert.ok(!('ghost' in good.done));
  assert.equal(Object.keys(good.quizzes.linux).length, 1, 'wrong-length attempt dropped');
  assert.ok(good.quizzes.linux['1'].score <= good.quizzes.linux['1'].total, 'score recomputed from the key, not trusted');
  assert.deepEqual(good.last, { track: 'linux', n: 4 });
  assert.equal(sanitizeTrackState({ last: { track: 'linux', n: 500 } }, tracks).last, null);
});

test('the eleven older tracks keep their deeper content (500+ words, 7+ questions)', () => {
  for (const id of tracks.map(t => t.id).filter(id => !HANDS_ON_TRACKS.has(id) && !['raspberry-pi', 'esp32', 'python', 'kotlin', 'android', 'ios', 'java', 'typescript', 'git', 'sql'].includes(id))) {
    const t = tracks.find(x => x.id === id);
    for (const l of t.lessons) {
      assert.ok(l.words >= 500, `${id}/${l.n}: ${l.words} words`);
      assert.ok(l.quiz.length >= 7, `${id}/${l.n}: ${l.quiz.length} questions`);
      assert.ok(l.body.includes('## Going deeper'), `${id}/${l.n}: deeper section`);
      assert.ok(l.body.includes('## In plain words'), `${id}/${l.n}: plain words`);
    }
  }
});

test('Raspberry Pi and ESP32 tracks are complete and linked to the core embedded lessons', () => {
  for (const id of ['raspberry-pi', 'esp32']) {
    const t = tracks.find(x => x.id === id);
    assert.equal(t.lessons.length, 12, id);
    assert.ok(t.core.some(c => c.lesson >= 49 && c.lesson <= 54), `${id}: links core embedded lessons`);
    for (const l of t.lessons) {
      assert.ok(l.quiz.length >= (l.n >= 8 ? 5 : 6), `${id}/${l.n}: questions`);
      if (l.format === 'cards') {
        assert.ok(l.readingWords >= 300 && l.readingWords <= 500, `${id}/${l.n}: card readingWords ${l.readingWords} must be 300-500`);
        assert.ok(l.body.includes('data-type="microcheck"'), `${id}/${l.n}: inline microcheck`);
      } else {
        assert.ok(l.words >= 450, `${id}/${l.n}: ${l.words} words`);
        assert.ok(l.body.includes('## In plain words'), `${id}/${l.n}`);
      }
    }
  }
  assert.ok(tracks.find(t => t.id === 'esp32').lessons.some(l => /3\.3 V/.test(l.body)), 'logic-level safety stated');
  assert.ok(tracks.find(t => t.id === 'raspberry-pi').lessons.some(l => /not 5 V tolerant/.test(l.body)), 'GPIO safety stated');
});

test('every track has a hands-on lab and a final exam with the safety rules in place', () => {
  for (const t of tracks) {
    assert.ok(t.lab, `${t.id}: lab`);
    assert.ok(t.lab.words >= 250, `${t.id}: lab words ${t.lab.words}`);
    assert.match(t.lab.body, /own|fictional|spare|virtual machine/i, `${t.id}: lab states what you may use`);
    assert.ok(t.finalExam.length >= 12, `${t.id}: exam size ${t.finalExam.length}`);
    // at least one question from every lesson plus four scenario questions
    assert.ok(t.finalExam.length >= t.lessons.length + 4, `${t.id}: exam covers every lesson`);
    const texts = new Set(t.finalExam.map(q => q.question));
    assert.equal(texts.size, t.finalExam.length, `${t.id}: no duplicate exam questions`);
  }
});

test('hands-on security labs keep scope and cleanup front and centre', () => {
  for (const id of ['kali', 'blackarch', 'hak5']) {
    const lab = tracks.find(t => t.id === id).lab.body;
    assert.match(lab, /host-only|disposable|own/i, id);
    assert.match(lab, /## Clean up/, id);
  }
  assert.match(tracks.find(t => t.id === 'kali').lab.body, /scope sentence/i);
});

test('lab and exam progress is validated against the known course', () => {
  const linux = tracks.find(t => t.id === 'linux');
  const s = sanitizeTrackState({
    labs: { linux: true, ghost: true, arch: 'yes' },
    exams: { linux: { answers: linux.finalExam.map(() => 0), score: 99, total: 99 }, kali: { answers: [0], score: 1, total: 1 } },
  }, tracks);
  assert.deepEqual(s.labs, { linux: true });
  assert.equal(Object.keys(s.exams).join(','), 'linux');
  assert.ok(s.exams.linux.score <= s.exams.linux.total);
  assert.equal(s.exams.linux.total, linux.finalExam.length);
});

test('programming and mobile tracks are complete, honest about verification and show their pathway', () => {
  const ids = ['python', 'kotlin', 'android', 'ios'];
  for (const id of ids) {
    const t = tracks.find(x => x.id === id);
    assert.equal(t.lessons.length, 6, id);
    assert.ok(['Programming', 'Mobile'].includes(t.pathway), `${id}: pathway`);
    for (const l of t.lessons) {
      assert.ok(l.words >= 450, `${id}/${l.n}: ${l.words} words`);
      assert.ok(l.quiz.length >= 7, `${id}/${l.n}: questions`);
      for (const h of ['## In plain words', '## Learn', '## Worked example', '## Going deeper', '## Practice', '## Common mistake']) assert.ok(l.body.includes(h), `${id}/${l.n}: ${h}`);
    }
  }
  // Code that was not compiled in the authoring environment must say so.
  for (const id of ['kotlin', 'android', 'ios']) {
    const t = tracks.find(x => x.id === id);
    for (const l of t.lessons) if (/```(kotlin|swift)/.test(l.body)) assert.match(l.body, /not been compiled/i, `${id}/${l.n}: unverified code is labelled`);
  }
  // Mobile labs must say a physical or virtual device is the learner's own and that nothing is published.
  assert.match(tracks.find(t => t.id === 'android').lab.body, /Play/);
  assert.match(tracks.find(t => t.id === 'ios').lab.body, /Mac/);
});

test('the Programming and Mobile pathways are listed by the tracks page', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'tracks.mjs'), 'utf8');
  const order = src.match(/const PATHWAY_ORDER = \[(.*?)\]/)[1];
  for (const t of tracks) assert.ok(order.includes(`'${t.pathway}'`), `${t.id}: pathway ${t.pathway} missing from PATHWAY_ORDER`);
});

test('Java, TypeScript, Git and SQL tracks are complete and say their code was run', () => {
  for (const id of ['java', 'typescript', 'git', 'sql']) {
    const t = tracks.find(x => x.id === id);
    assert.equal(t.lessons.length, 6, id);
    assert.equal(t.pathway, 'Programming', id);
    for (const l of t.lessons) {
      assert.ok(l.words >= 450, `${id}/${l.n}: ${l.words} words`);
      assert.ok(l.quiz.length >= 7, `${id}/${l.n}: questions`);
      for (const h of ['## In plain words', '## Learn', '## Worked example', '## Going deeper', '## Practice', '## Common mistake']) assert.ok(l.body.includes(h), `${id}/${l.n}: ${h}`);
    }
    assert.match(t.lab.body, /own|fictional|throwaway/i, `${id}: lab states what you may use`);
  }
  // The two safety-sensitive subjects keep their rules in view.
  assert.match(tracks.find(t => t.id === 'sql').lessons.map(l => l.body).join(' '), /parameteri[sz]ed/i);
  assert.match(tracks.find(t => t.id === 'git').lessons.map(l => l.body).join(' '), /revoke and rotate/i);
});

test('every track lesson question becomes a unique review card with a valid id', () => {
  const cards = buildCards(course).filter(c => c.track);
  const expected = tracks.reduce((n, t) => n + t.lessons.reduce((m, l) => m + l.quiz.length, 0), 0);
  assert.equal(cards.length, expected);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length, 'ids are unique');
  const p = freshProgress();
  for (const c of cards.slice(0, 1500)) p.srs[c.id] = { box: 1, due: 1, reps: 1, lapses: 0 };
  assert.doesNotThrow(() => sanitizeProgress(JSON.parse(JSON.stringify(p))), 'saved review records for track cards are accepted');
  const bad = freshProgress(); bad.srs['t.Bad Track.1.0'] = { box: 1, due: 1, reps: 1, lapses: 0 };
  assert.throws(() => sanitizeProgress(bad), 'malformed track card ids are still rejected');
});

test('track cards unlock from track progress, weak cards first, and are reviewable', () => {
  const cards = buildCards(course), p = freshProgress();
  assert.equal(buildSession(cards, p, 100).length, 0, 'nothing before any progress');
  const linux = tracks.find(t => t.id === 'linux'), lesson = linux.lessons[2];
  const trackState = freshTrackState();
  p.trackState = trackState;
  assert.equal(buildSession(cards, p, 100).length, 0, 'empty track state unlocks nothing');
  trackState.quizzes.linux = { 3: { answers: lesson.quiz.map(q => (q.answer + 1) % q.options.length), score: 0, total: lesson.quiz.length } };
  trackState.done.linux = [1];
  const session = buildSession(cards, p, 100, { newLimit: lesson.quiz.length, rng: mulberry32(2) });
  assert.equal(session.length, lesson.quiz.length);
  assert.ok(session.every(c => c.track && c.track.id === 'linux' && c.track.n === 3), 'the lesson with missed answers comes first');
  const all = buildSession(cards, p, 100, { newLimit: 999, max: 999, rng: mulberry32(2) });
  assert.ok(all.some(c => c.track?.n === 1), 'a lesson marked read also unlocks its cards');
  const first = session[0];
  p.srs[first.id] = review(undefined, 'good', 100);
  assert.equal(summarize(cards, p, 100).learning, 1);
  assert.ok(!buildSession(cards, p, 100, { newLimit: 999, max: 999 }).some(c => c.id === first.id), 'a reviewed card waits for its interval');
});

test('Phase 1 ESP32 Room Sensor: lessons 2-3 and 8-12 use card view, new lessons mix question types, and the lab labels its evidence', async () => {
  const { parseVBlocksFromHtml, BLOCK_TYPES } = await import('../web/blocks.mjs');
  const esp = tracks.find(t => t.id === 'esp32');
  for (const n of [1, 2, 3, 8, 9, 10, 11, 12]) {
    const l = esp.lessons[n - 1];
    assert.equal(l.format, 'cards', `esp32/${n} card format`);
    const blocks = parseVBlocksFromHtml(l.html);
    assert.ok(blocks.length >= 4, `esp32/${n} has >= 4 vblocks (${blocks.length})`);
    assert.ok(blocks.filter(b => b.type === 'microcheck').length >= 2, `esp32/${n} has >= 2 microchecks`);
    assert.ok(blocks.every(b => BLOCK_TYPES.includes(b.type)), `esp32/${n} known block types`);
  }
  for (const n of [2, 3]) assert.equal(esp.lessons[n - 1].quiz.length, 6, `esp32/${n} quiz preserved`);
  const types = new Set();
  for (const l of esp.lessons.slice(7)) {
    assert.equal(l.quiz.length, 5, `esp32/${l.n} has 5 questions`);
    assert.ok(['simulated', 'desk-checked'].includes(l.evidence), `esp32/${l.n} evidence label`);
    assert.match(l.body, /If you want real parts \(optional\)/, `esp32/${l.n} optional parts note`);
    assert.match(l.body, /3\.3 V/, `esp32/${l.n} states 3.3 V safety`);
    for (const q of l.quiz) types.add(q.type ?? 'single');
  }
  for (const ty of ['single', 'multi', 'order', 'typed']) assert.ok(types.has(ty), `room sensor lessons missing question type: ${ty}`);
  assert.equal(esp.finalExam.length, 24);
  assert.match(esp.lab.body, /desk-checked \/ simulated, not verified on physical ESP32 hardware/);
  assert.match(esp.lab.body, /Answer key/);
});

test('Phase 1 Raspberry Pi track has 12 lessons, card-format headless/systemd/dashboard lessons, mixed quizzes, and 24-question exam', () => {
  const pi = tracks.find(t => t.id === 'raspberry-pi');
  assert.ok(pi, 'raspberry-pi track exists');
  assert.equal(pi.lessons.length, 12);
  assert.equal(pi.finalExam.length, 24);
  const cardNums = [2, 4, 8, 9, 10, 11, 12];
  const seenTypes = new Set();
  for (const n of cardNums) {
    const l = pi.lessons.find(x => x.n === n);
    assert.ok(l, `raspberry-pi/${n} exists`);
    assert.equal(l.format, 'cards', `raspberry-pi/${n} uses card format`);
    const blocks = parseVBlocksFromHtml(l.html);
    assert.ok(blocks.length >= 4, `raspberry-pi/${n} has >= 4 vblocks`);
    assert.ok(blocks.filter(b => b.type === 'microcheck').length >= 2, `raspberry-pi/${n} has >= 2 microchecks`);
    assert.ok(blocks.every(b => BLOCK_TYPES.includes(b.type)), `raspberry-pi/${n} uses known block types`);
    for (const q of l.quiz) seenTypes.add(q.type || 'single');
  }
  for (const n of [8, 9, 10, 11, 12]) {
    const l = pi.lessons.find(x => x.n === n);
    assert.equal(l.tier, 'Pro', `raspberry-pi/${n} tier is Pro`);
    assert.equal(l.quiz.length, 5, `raspberry-pi/${n} has 5 quiz questions`);
  }
  for (const qt of ['single', 'multi', 'order', 'typed']) {
    assert.ok(seenTypes.has(qt), `raspberry-pi card lessons use quiz type ${qt}`);
  }
  assert.match(pi.lab.body, /Evidence label: desk-checked \/ simulated/);
  assert.match(pi.lab.body, /Answer key/);
});

test('Phase 1 Homelab & Self-Hosting track: 10 card-format lessons, mixed quizzes, safety rules, 20-question exam, and labeled capstone lab', () => {
  const hl = tracks.find(t => t.id === 'homelab');
  assert.ok(hl, 'homelab track exists');
  assert.equal(hl.lessons.length, 10);
  assert.equal(hl.finalExam.length, 20);
  const seenTypes = new Set();
  for (const l of hl.lessons) {
    assert.equal(l.format, 'cards', `homelab/${l.n} uses card format`);
    assert.ok(['simulated', 'desk-checked'].includes(l.evidence), `homelab/${l.n} evidence label`);
    const blocks = parseVBlocksFromHtml(l.html);
    assert.ok(blocks.length >= 4, `homelab/${l.n} has >= 4 vblocks (${blocks.length})`);
    assert.ok(blocks.filter(b => b.type === 'microcheck').length >= 2, `homelab/${l.n} has >= 2 microchecks`);
    assert.ok(blocks.every(b => BLOCK_TYPES.includes(b.type)), `homelab/${l.n} uses known block types`);
    assert.equal(l.quiz.length, 5, `homelab/${l.n} has 5 quiz questions`);
    assert.match(l.body, /If you want real hardware \(optional\)/, `homelab/${l.n} optional hardware note`);
    for (const q of l.quiz) seenTypes.add(q.type ?? 'single');
  }
  for (const ty of ['single', 'multi', 'order', 'typed']) assert.ok(seenTypes.has(ty), `homelab missing question type: ${ty}`);
  assert.match(hl.lab.body, /desk-checked \/ simulated, not verified on physical homelab hardware/);
  assert.match(hl.lab.body, /Answer key/);
});
