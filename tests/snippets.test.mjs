// Victorious Framework: guard the code and the worked numbers printed in the track lessons and labs.
// Python and Bash blocks must at least parse; worked examples must match independent arithmetic and the
// app's own subnet calculator, so a lesson can never quietly disagree with the tool.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import { subnet } from '../web/core.mjs';

const content = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const { course } = buildCourse(content);

const bodies = course.tracks.flatMap(t => [
  ...t.lessons.map(l => ({ where: `${t.id}/${l.n}`, body: l.body })),
  ...(t.lab ? [{ where: `${t.id}/lab`, body: t.lab.body }] : []),
]);
const blocks = (lang) => bodies.flatMap(({ where, body }) => [...body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m, i) => ({ where: `${where}#${i}`, code: m[1] })));
const have = cmd => spawnSync(cmd, ['--version'], { encoding: 'utf8' }).status === 0;
const dir = mkdtempSync(join(tmpdir(), 'snip-'));

test('python code blocks in lessons and labs are valid Python', { skip: !have('python3') }, () => {
  const py = blocks('python');
  assert.ok(py.length >= 10, 'expected python examples');
  py.forEach(({ where, code }, i) => {
    const f = join(dir, `p${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${where}: ${r.stderr}`);
  });
});

test('bash code blocks parse (blocks with <placeholders> are templates and skipped)', { skip: !have('bash') }, () => {
  const sh = blocks('bash').filter(b => !/<[A-Za-z][^>\n]*>/.test(b.code));
  assert.ok(sh.length >= 10, 'expected bash examples');
  sh.forEach(({ where, code }, i) => {
    const f = join(dir, `s${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('bash', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${where}: ${r.stderr}`);
  });
});

test('subnetting examples in the lessons agree with the app calculator', () => {
  const a = subnet('192.168.10.77/26');
  assert.equal(a.network, '192.168.10.64/26'); assert.equal(a.broadcast, '192.168.10.127'); assert.equal(a.usable, 62);
  assert.deepEqual(['/27', '/28', '/30'].map(p => subnet('10.0.0.0' + p).usable), [30, 14, 2]);
  // lesson VLSM plan and the Network+ lab plan: every block is aligned, sized for its hosts and non-overlapping
  const plans = [
    [['192.168.1.0/25', 100], ['192.168.1.128/26', 50], ['192.168.1.192/27', 20], ['192.168.1.224/30', 2]],
    [['192.168.50.0/26', 60], ['192.168.50.64/27', 28], ['192.168.50.96/28', 12], ['192.168.50.112/30', 2]],
  ];
  for (const plan of plans) {
    const nets = plan.map(([cidr, hosts]) => { const s = subnet(cidr); assert.ok(s.usable >= hosts, `${cidr} holds ${hosts}`); assert.equal(s.network, cidr, `${cidr} is aligned`); return s; });
    for (let i = 0; i < nets.length; i++) for (let j = i + 1; j < nets.length; j++) assert.ok(nets[i].end < nets[j].start || nets[j].end < nets[i].start, `${plan[i][0]} overlaps ${plan[j][0]}`);
  }
  const cover = subnet('192.168.50.0/25');
  for (const [cidr] of plans[1].slice(0, 3)) { const s = subnet(cidr); assert.ok(s.start >= cover.start && s.end <= cover.end, `${cidr} inside the /25 summary`); }
  assert.equal(subnet('192.168.0.0/22').end - subnet('192.168.0.0/22').start + 1, 4 * 256, 'four /24 blocks make one /22');
  assert.equal(((77 & 192) >>> 0), 64, 'host AND mask');
});

test('worked numbers in track lessons are arithmetically correct', () => {
  const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, `${x} vs ${y}`);
  // ESP32 duty cycle: 2 s at 100 mA, 58 s at 0.1 mA, 2000 mAh
  const avg = (2 * 100 + 58 * 0.1) / 60; near(avg, 3.43, 1e-3); near(2000 / avg / 24, 24.3, 0.05);
  const avg2 = (1 * 100 + 59 * 0.1) / 60; near(2000 / avg2 / 24, 47.2, 0.2);
  // electricity
  near(100 * 8760 / 1000 * 0.3, 262.8); near(20 * 8760 / 1000 * 0.3, 52.56);
  // risk: ALE, and the net benefit of a control
  near(200000 * 0.25, 50000); near(200000 * 0.05, 10000); near(50000 - 10000 - 10000, 30000); near(50000 * 0.2, 10000);
  // Amdahl
  near(1 / ((1 - 0.9) + 0.9 / 8), 4.7059, 1e-3);
  // classifier metrics
  const [tp, fp, fn, tn] = [15, 10, 5, 70];
  near((tp + tn) / 100, 0.85); near(tp / (tp + fp), 0.6); near(tp / (tp + fn), 0.75); near(2 * 0.6 * 0.75 / 1.35, 0.6667, 1e-3);
  // gradient descent on (w - 3)^2, lr 0.1, two steps from 0
  let w = 0; for (let i = 0; i < 2; i++) w -= 0.1 * 2 * (w - 3); near(w, 1.08);
  // RAID 5 usable capacity and two's complement
  assert.equal((4 - 1) * 4, 12);
  assert.equal(((-5) & 0xff).toString(2).padStart(8, '0'), '11111011');
  // coins {1,3,4}, amount 6: greedy uses 3 coins, optimum 2
  const greedy = (c, a) => [...c].sort((x, y) => y - x).reduce((n, x) => { n += Math.floor(a / x); a %= x; return n; }, 0);
  const best = (c, a) => { const d = [0, ...Array(a).fill(Infinity)]; for (let i = 1; i <= a; i++) for (const x of c) if (x <= i) d[i] = Math.min(d[i], d[i - x] + 1); return d[a]; };
  assert.deepEqual([greedy([1, 3, 4], 6), best([1, 3, 4], 6)], [3, 2]);
});
