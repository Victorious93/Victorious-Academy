// Victorious Framework: the lesson 22 NAT lab diagram (web/natlab.mjs) only shows values that lesson 22 and the
// lab kit's nat scenario already state, and its text tables agree with the diagram.
// Run: node --test tests/natlab.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import { NAT_LAB, KONVA_URL, placementResult, flowSteps } from '../web/natlab.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const netlab = readFileSync(join(root, 'labkit/labs/netlab.py'), 'utf8');
const { course } = buildCourse(join(root, 'content'));
const lesson = course.lessons[21];
const outside = lesson.body.replace(/::: \{\.vnatlab\}[\s\S]*?\n:::/, '');
const plain = lesson.html.replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
const tokens = s => s.match(/\d+(\.\d+){3}(\/\d+)?|\b\d{4,5}\b/g) ?? [];

test('lesson 22 carries the NAT lab block with its text tables', () => {
  assert.equal(lesson.id, 22);
  assert.match(lesson.html, /<div class="vnatlab">/);
  assert.ok(existsSync(join(root, 'web', KONVA_URL)));
  for (const d of NAT_LAB.devices) for (const v of [d.name, d.ns]) assert.ok(plain.includes(v), 'table lists ' + v);
  for (const f of NAT_LAB.flows) for (const v of [f.before, f.after, f.reply, f.replyInside]) assert.ok(plain.includes(v), 'table shows ' + v);
  assert.ok(plain.includes(NAT_LAB.unsolicited.before));
});

test('every address and port in the diagram is in lesson 22 or the nat scenario, and the recorded ports are in the lesson', () => {
  const values = new Set([...NAT_LAB.devices.flatMap(d => d.lines.flatMap(tokens)), ...NAT_LAB.flows.flatMap(f => tokens(f.before + ' ' + f.after + ' ' + f.reply + ' ' + f.replyInside)), ...tokens(NAT_LAB.unsolicited.before)]);
  assert.ok(values.size >= 10);
  for (const v of values) {
    const bare = v.replace(/\/\d+$/, '');
    assert.ok(outside.includes(bare) || netlab.includes(bare), v + ' must come from lesson 22 or netlab.py');
  }
  for (const v of ['10.30.0.11', '10.30.0.12', '10.30.0.1', '198.51.100.1', '198.51.100.20', '8080']) assert.ok(netlab.includes(v), 'netlab.py: ' + v);
  for (const v of ['45539', '35877', '10.30.0.11:45539', '198.51.100.1:45539', '10.30.0.12:45539', '198.51.100.1:35877']) assert.ok(outside.includes(v), 'lesson 22 text: ' + v);
  for (const d of NAT_LAB.devices) assert.ok(netlab.includes("'" + d.ns + "'"), 'namespace ' + d.ns + ' is in the nat scenario');
});

test('placement rules: inside clients inside, router in the middle, outside host outside', () => {
  const [c1, c2, nat, out] = NAT_LAB.devices;
  const slot = id => NAT_LAB.slots.find(s => s.id === id);
  assert.equal(placementResult(c1, slot('in1'), null).ok, true);
  assert.equal(placementResult(c2, slot('in2'), null).ok, true);
  assert.equal(placementResult(c2, slot('in1'), 'c1').ok, false, 'taken');
  assert.equal(placementResult(c1, slot('rt'), null).ok, false);
  assert.match(placementResult(c1, slot('wan'), null).message, /inside network, 10\.30\.0\.0\/24/);
  assert.equal(placementResult(nat, slot('rt'), null).ok, true);
  assert.equal(placementResult(out, slot('wan'), null).ok, true);
  assert.equal(placementResult(out, null, null).ok, false);
});

test('flow steps say what the lab showed, in order', () => {
  const s = flowSteps(NAT_LAB.flows[1]);
  assert.equal(s.length, 4);
  assert.equal(s[0], 'Client 2 sends 10.30.0.12:45539 → 198.51.100.20:8080.');
  assert.match(s[1], /198\.51\.100\.1:35877 → 198\.51\.100\.20:8080/);
  assert.match(s[3], /198\.51\.100\.20:8080 → 10\.30\.0\.12:45539/);
});
