// Victorious Framework: animated lesson diagrams and the vendored libraries behind them.
// The libraries are bundled (no CDN), their MIT licenses ship with them, nothing loads from the network,
// and every diagram is built from a text list that stays on the page as its accessible fallback.
// Run: node --test tests/diagrams.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import { buildModel, parseStep, parseLayer, ANIME_URL } from '../web/diagrams.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(join(root, rel), 'utf8');
const sha = rel => createHash('sha256').update(readFileSync(join(root, rel))).digest('hex');

export const VENDOR = [
  { name: 'Anime.js', version: '5.0.1', file: 'web/vendor/anime/anime.esm.min.js', license: 'web/vendor/anime/LICENSE.txt', holder: 'Julian Garnier',
    sha256: '442251fb30d4836ff2370d8548d3feb5ac72a44ef449eeddc0e39b026ed55cb3' },
  { name: 'Konva', version: '10.14.0', file: 'web/vendor/konva/konva.min.js', license: 'web/vendor/konva/LICENSE.txt', holder: 'Anton Lavrenov',
    sha256: 'e5d23c1d944b30795d309ef557691f7f6d35391946610154193c1ab994f6f49b' },
];

test('vendored libraries are present, pinned and unmodified', () => {
  for (const v of VENDOR) {
    assert.ok(existsSync(join(root, v.file)), v.file);
    assert.ok(statSync(join(root, v.file)).size > 50_000, v.file + ' is the real minified build');
    assert.equal(sha(v.file), v.sha256, v.file + ' differs from the pinned release');
    assert.ok(read(v.file).includes(v.version), v.file + ' carries its version ' + v.version);
  }
  assert.equal(ANIME_URL, './vendor/anime/anime.esm.min.js');
});

test('each library ships its MIT license and is listed in the notices and the manual', () => {
  const notices = read('web/vendor/THIRD-PARTY-NOTICES.txt');
  const manual = read('content/manual.md');
  for (const v of VENDOR) {
    const lic = read(v.license);
    assert.match(lic, /MIT License/);
    assert.match(lic, /Permission is hereby granted, free of charge/);
    assert.ok(lic.includes(v.holder), v.license + ' names ' + v.holder);
    assert.ok(notices.includes(v.name + ' ' + v.version) && notices.includes(v.sha256), 'notices list ' + v.name);
    assert.ok(manual.includes(v.name + ' ' + v.version), 'manual names ' + v.name + ' ' + v.version);
  }
  assert.match(manual, /MIT/);
});

test('nothing loads from the network: no CDN, CSP still self-only, no INTERNET permission', () => {
  const html = read('web/index.html');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(csp, "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'");
  assert.ok(!/<script[^>]+src="(https?:)?\/\//.test(html) && !/<link[^>]+href="(https?:)?\/\//.test(html), 'no remote scripts or styles');
  for (const f of readdirSync(join(root, 'web')).filter(f => /\.(m?js)$/.test(f))) {
    const src = read('web/' + f);
    assert.ok(!/(import\s*\(|from\s*)['"](https?:)?\/\//.test(src), f + ' imports nothing remote');
  }
  const d = read('web/diagrams.mjs');
  assert.ok(!/fetch\(|XMLHttpRequest|https?:\/\//.test(d), 'diagrams.mjs makes no requests');
  for (const v of VENDOR) assert.ok(!/\bfetch\(|XMLHttpRequest|importScripts\(|\beval\(|new Function\(/.test(read(v.file)), v.file + ' has no network calls or eval');
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  assert.ok(!/uses-permission/.test(manifest), 'the app requests no permissions');
});

test('the diagram text format parses, and bad blocks are rejected', () => {
  assert.deepEqual(parseLayer('TCP header: at least 20 bytes'), { label: 'TCP header', detail: 'at least 20 bytes', text: 'TCP header: at least 20 bytes' });
  assert.equal(parseStep('A → B: hello').type, 'message');
  assert.equal(parseStep('A → B: hello').to, 'B');
  assert.equal(parseStep('A: thinks').type, 'note');
  assert.equal(parseStep('no colon here'), null);
  assert.equal(parseStep('Client → Gateway: to ff:ff:ff:ff:ff:ff').label, 'to ff:ff:ff:ff:ff:ff');
  assert.ok(buildModel('pie', ['a', 'b']).problems.length);
  assert.ok(buildModel('stack', ['only one']).problems.length);
  assert.ok(buildModel('exchange', ['A → B: x', 'C → D: y']).problems.length, 'four parties is too many');
  assert.deepEqual(buildModel('exchange', ['A → B: x', 'B → A: y']).problems, []);
});

const blocks = html => [...html.matchAll(/<div class="vdiagram" data-kind="([a-z]+)">([\s\S]*?)<\/div>/g)].map(m => ({
  kind: m[1], inner: m[2],
  items: [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&gt;/g, '>').replace(/&lt;/g, '<').trim()),
}));

test('every lesson diagram parses, keeps its text list, and only repeats numbers the lesson already states', () => {
  const { course, problems } = buildCourse(join(root, 'content'));
  assert.deepEqual(problems, []);
  const found = [];
  for (const l of [...course.lessons, ...course.labs]) {
    const bs = blocks(l.html);
    if (!bs.length) { assert.ok(!l.html.includes('vdiagram'), l.title + ': malformed diagram block'); continue; }
    const outside = l.body.replace(/::: \{\.vdiagram[\s\S]*?\n:::/g, '');
    for (const b of bs) {
      found.push(l.id ?? l.title);
      assert.match(b.inner, /<ol[ >]/, l.title + ': the text version is an ordered list');
      assert.match(b.inner, /<p><strong>Diagram:/, l.title + ': a caption names the diagram');
      const m = buildModel(b.kind, b.items);
      assert.deepEqual(m.problems, [], l.title);
      for (const item of b.items) for (const tok of item.match(/[0-9a-f]*[0-9][0-9a-f:.,]*[0-9a-f]|\b\d\b/gi) ?? []) {
        const t = tok.replace(/[.,]$/, '');
        assert.ok(outside.includes(t), l.title + ': diagram value "' + t + '" must appear in the lesson text');
      }
    }
  }
  assert.deepEqual(found, [1, 5, 10, 18], 'lessons with diagrams');
});
