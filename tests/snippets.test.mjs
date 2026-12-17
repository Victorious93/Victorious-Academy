// Victorious Framework: guard the code and the worked numbers printed in the track lessons and labs.
// Python and Bash blocks must at least parse; worked examples must match independent arithmetic and the
// app's own subnet calculator, so a lesson can never quietly disagree with the tool.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import { subnet } from '../web/core.mjs';

const content = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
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

test('worked numbers in the Level 5 core lessons are arithmetically correct and printed as computed', () => {
  const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, `${x} vs ${y}`);
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 25: a blocked connection attempt and its two retries, each a 60-byte SYN, as the lab counters showed
  near(3 * 60, 180); has(25, '3 packets of 60 bytes');
  // 26: WireGuard overhead (16-byte header + 16-byte tag + 8 UDP + 20 IPv4 or 40 IPv6) and a 32-byte key in base64
  near(1500 - (20 + 8 + 16 + 16), 1440); near(1500 - (40 + 8 + 16 + 16), 1420); has(26, '1,440 bytes over IPv4 and 1,420 over IPv6');
  assert.equal(Math.ceil(32 / 3) * 4, 44); has(26, '44 base64 characters');
  // 27: counter rate, syslog priority and error-budget burn
  near((1500 - 1200) / 300, 1); has(27, '300 / 300 = 1 error per second');
  near(20 * 8 + 5, 165); has(27, 'priority 165');
  near(14.4 / 720, 0.02); has(27, '14.4 / 720 = 2%');
  // 28: bandwidth-delay products, the window-limited rate and full-buffer delay
  near(20e6 * 0.05 / 8, 125000); near(100e6 * 0.08 / 8, 1e6); has(28, '8,000,000 bits, or 1,000,000 bytes');
  near(65535 * 8 / 0.1, 5242800); has(28, '65,535 × 8 / 0.1 = 5,242,800');
  near(250000 * 8 / 10e6, 0.2); has(28, '250,000 × 8 / 10,000,000 = 0.2 s');
  // 29: downtime per year, series and parallel availability, VRRP down interval and the RPO example
  near(365 * 24 * 60 * 0.0001, 52.56); has(29, '52.56 minutes');
  near(365 * 24 * 0.001, 8.76); has(29, 'about 8.8 hours');
  near(0.999 * 0.999, 0.998001); near(1 - 0.001 * 0.001, 0.999999); has(29, '0.998001'); has(29, '99.9999%');
  near(3 + (256 - 100) / 256, 3.609375); near(3 + (256 - 200) / 256, 3.21875); has(29, 'about 3.61 s'); has(29, 'about 3.22 s');
  near(17 - 2, 15); has(29, 'up to 15 hours');
});

test('worked numbers in the Level 6 core lessons are arithmetically correct and printed as computed', () => {
  const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, `${x} vs ${y}`);
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 31: shortest paths in the five-router example, cost with a raised reference bandwidth, BFD detection time
  near(10 + 10 + 10, 30); near(30 + 5, 35); near(30 + 10 + 5, 45);
  has(31, '10 + 10 + 10 = 30'); has(31, 'for a total of 35'); has(31, 'R5 at 45');
  near(100000 / 1000, 100); near(100000 / 10000, 10); has(31, 'a 1 Gb/s link cost 100 and a 10 Gb/s link cost 10');
  near(3 * 300, 900); has(31, 'detects a failure in 900 ms');
  // 32: full-mesh iBGP sessions
  const mesh = n => n * (n - 1) / 2;
  near(mesh(10), 45); near(mesh(100), 4950); has(32, '45 for 10 routers and 4,950 for 100');
  // 33: VXLAN overhead over IPv4, IPv6 and IPv6 with an inner tag, and the largest DF ping the lab sent
  near(14 + 8 + 8 + 20, 50); near(1500 - 50, 1450); has(33, '14 + 8 + 8 + 20 = 50'); has(33, 'an MTU of 1,450');
  near(1500 - (14 + 8 + 8 + 40), 1430); has(33, 'inner MTU 1,430');
  near(14 + 4 + 8 + 8 + 40, 74); near(1500 - 74, 1426); has(33, '14 + 4 + 8 + 8 + 40 = 74'); has(33, '1,426 bytes');
  near(1422 + 28, 1450); has(33, '1,422 + 28 = 1,450');
  // 34: EF in the ToS byte, serialization delay, a G.711 call, groups per multicast MAC
  near(46 * 4, 0xb8); has(34, '46 × 4 = 184, or 0xB8');
  near(1500 * 8 / 20e6 * 1000, 0.6); near(1500 * 8 / 1e6 * 1000, 12); has(34, '1,500 × 8 / 20,000,000 = 0.6 ms'); has(34, '12 ms at 1 Mb/s');
  near(160 + 12 + 8 + 20, 200); near(200 * 8 * 50, 80000); has(34, '200 bytes, 50 times a second, or 80 kb/s');
  near(2 ** 28 / 2 ** 23, 32); has(34, '2^28 / 2^23 = 32');
  const mac = g => { const o = g.split('.').map(Number); return ['01', '00', '5e', (o[1] & 0x7f), o[2], o[3]].map(x => typeof x === 'number' ? x.toString(16).padStart(2, '0') : x).join(':'); };
  assert.equal(mac('239.1.2.3'), '01:00:5e:01:02:03'); assert.equal(mac('239.129.2.3'), '01:00:5e:01:02:03');
  has(34, '239.1.2.3 and 239.129.2.3 both map to 01:00:5e:01:02:03');
  // 35: AWS subnet reservations
  near(256 - 5, 251); near(16 - 5, 11); has(35, '256 − 5 = 251'); has(35, '16 − 5 = 11');
});

test('Level 6 core-lesson Python compiles, and the two model programs print what the lessons show', { skip: !have('python3') }, () => {
  const py = id => [...course.lessons[id - 1].body.matchAll(/```python\n([\s\S]*?)```/g)].map(m => m[1]);
  for (const id of [31, 32, 33, 34, 35, 36]) py(id).forEach((code, i) => {
    const f = join(dir, `l${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  // each model program is followed directly by a text block holding its recorded output
  for (const id of [31, 32]) for (const m of course.lessons[id - 1].body.matchAll(/```python\n([\s\S]*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
    const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', timeout: 20000 });
    assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
    assert.equal(r.stdout, m[2], `lesson ${id} output`);
  }
  assert.equal([...course.lessons[30].body.matchAll(/```python\n[\s\S]*?```\n\n(?:[^`\n][^\n]*\n\n)?```text/g)].length + [...course.lessons[31].body.matchAll(/```python\n[\s\S]*?```\n\n(?:[^`\n][^\n]*\n\n)?```text/g)].length, 3, 'three model programs with outputs');
});

test('worked numbers in the Level 7 core lessons are arithmetically correct and printed as computed', () => {
  const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, `${x} vs ${y}`);
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 37: usable hosts per prefix (checked against the app's subnet calculator) and the weighted decision
  near(subnet('10.30.0.0/26').usable, 62); near(subnet('10.20.0.0/28').usable, 14); near(subnet('10.99.0.0/29').usable, 6);
  has(37, 'A /26 holds 64 addresses, 62 of them usable'); has(37, 'a /28 holds 14 usable and a /29 holds 6');
  near(0.25 * 2 + 0.25 * 5 + 0.3 * 5 + 0.2 * 5, 4.25); near(0.25 * 5 + 0.25 * 4 + 0.3 * 3 + 0.2 * 4, 3.95);
  has(37, '0.5 + 1.25 + 1.5 + 1.0 = 4.25'); has(37, '1.25 + 1.0 + 0.9 + 0.8 = 3.95');
  // 39: a 90-second clock offset
  const t = hms => hms.split(':').reduce((a, b) => a * 60 + Number(b), 0);
  near(t('14:03:30') - 90, t('14:02:00')); near(t('14:05:30') - 90, t('14:04:00'));
  has(39, 'measured 90 seconds ahead');
  // 40: the parallel-stream experiment's figures
  has(40, 'one stream received 3.79 Mbit/s and four streams received 3.58 Mbit/s');
  // 41: retry amplification and SHA-256 digest size
  near(3 ** 5, 243); has(41, '3^5 = 243'); near(32 * 2, 64); has(41, 'SHA-256 produces a 32-byte digest, written as 64 hexadecimal characters');
  // 42: the rubric adds to 100, and the worked score
  near(15 + 20 + 20 + 15 + 20 + 10, 100); near(13 + 18 + 16 + 14 + 17 + 9, 87); has(42, '13 + 18 + 16 + 14 + 17 + 9 = 87');
});

test('Level 7 core-lesson Python compiles, shell blocks parse, and the three model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [37, 38, 39, 40, 41, 42];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l7-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) fenced(id, 'sh').forEach((code, i) => {
    const f = join(dir, `l7-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  // each model program is followed directly by a text block holding its recorded output
  let n = 0;
  for (const id of [37, 39]) for (const m of course.lessons[id - 1].body.matchAll(/```python\n([\s\S]*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
    const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', timeout: 20000 });
    assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
    assert.equal(r.stdout, m[2], `lesson ${id} output`);
    n++;
  }
  assert.equal(n, 3, 'three model programs with outputs');
});

test('worked numbers in the Level 8 core lessons are arithmetically correct and printed as computed', () => {
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 45: frame and file sizes, the record timestamp and the IPv4 header checksum of the model packet
  assert.equal(14 + 20 + 8 + 14, 56); assert.equal(24 + 16 + 56, 96);
  has(45, '14 + 20 + 8 + 14 = 56 bytes'); has(45, '24 + 16 = 40 bytes of headers, for 96 bytes');
  assert.ok(new Date(1700000000 * 1000).toISOString().includes('T22:13:20')); has(45, '22:13:20.000000');
  const words = [0x4500, 42, 1, 0, 0x4001, 0, 0x0a0a, 0x000a, 0x0a14, 0x000a];
  let sum = words.reduce((a, b) => a + b, 0); while (sum >> 16) sum = (sum & 0xffff) + (sum >> 16);
  assert.equal(~sum & 0xffff, 0x66a1); has(45, 'the correct one is 0x66a1');
  // 47: scrypt memory and the OWASP figures
  assert.equal(2 ** 17, 131072); assert.equal(128 * 131072 * 8, 134217728); assert.equal(134217728 / 2 ** 20, 128);
  has(47, '128 × 131,072 × 8 = 134,217,728 bytes, or 128 MiB'); has(47, '**PBKDF2-HMAC-SHA256:** 600,000 iterations');
});

test('Level 8 core-lesson Python compiles, shell blocks parse, and the two model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [43, 44, 45, 46, 47, 48];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l8-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) fenced(id, 'sh').forEach((code, i) => {
    const f = join(dir, `l8-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  // a model program is followed directly by a text block holding its recorded output; the timing program
  // in lesson 47 measures this machine, so its output is not compared
  let n = 0;
  for (const id of [45, 47]) for (const m of course.lessons[id - 1].body.matchAll(/```python\n((?:(?!```)[\s\S])*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
    if (m[1].includes('perf_counter')) continue;
    const r = spawnSync('python3', ['-I', '-c', m[1], 'model.pcap'], { encoding: 'utf8', cwd: dir, timeout: 20000 });
    assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
    assert.equal(r.stdout, m[2], `lesson ${id} output`);
    n++;
  }
  assert.equal(n, 2, 'two model programs with outputs');
  // the pcap the lesson 45 program wrote has the header the lesson describes
  const pcap = readFileSync(join(dir, 'model.pcap'));
  assert.equal(pcap.length, 96);
  assert.equal(pcap.subarray(0, 4).toString('hex'), 'd4c3b2a1');
  assert.deepEqual([pcap.readUInt16LE(4), pcap.readUInt16LE(6), pcap.readUInt32LE(20)], [2, 4, 1]);
  if (have('tcpdump')) {
    const r = spawnSync('tcpdump', ['-r', 'model.pcap', '-nn', '-v'], { encoding: 'utf8', cwd: dir, env: { ...process.env, TZ: 'UTC' } });
    if (r.status === 0) assert.ok(course.lessons[44].body.includes('```text\n' + r.stdout + '```'), `tcpdump read the model as:\n${r.stdout}`);
  }
});

test('worked numbers in the Level 9 core lessons are arithmetically correct and printed as computed', () => {
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 51: the original ESP32's programmable GPIO numbers
  const gpios = [...Array(20).keys(), 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 37, 38, 39];
  assert.equal(gpios.length, 34); has(51, 'there are 34 programmable GPIOs');
  // 52: a 32-bit millisecond counter wraps after about 49.7 days, and the model's starting value
  assert.equal(2 ** 32 - 1, 4294967295); has(52, 'goes back to zero after 4,294,967,295');
  assert.equal((2 ** 32 / 86400000).toFixed(1), '49.7'); has(52, 'about 49.7 days');
  assert.equal(2 ** 32 - 1 - 4999, 4294962296); has(52, 'from 4,294,962,296 through zero to 5,000');
  assert.equal(5000 - (2 ** 32 - 1 - 4999), -4294957296);
  // 53: Variable Byte Integer ranges
  assert.equal(2 ** 7 - 1, 127); assert.equal(2 ** 14 - 1, 16383); assert.equal(2 ** 21 - 1, 2097151); assert.equal(2 ** 28 - 1, 268435455);
  assert.equal(127 + 127 * 128, 16383); has(53, '16,383 is 127 + 127 × 128');
  has(53, 'two bytes 128 to 16,383, three bytes 16,384 to 2,097,151 and four bytes 2,097,152 to 268,435,455');
  // 50 and 54: figures read from the recorded lab output
  has(50, 'fell from 8.3 to 4.5'); has(50, '8.3 EXPOSED'); has(50, '4.5 OK');
  const rec = body(54).match(/```text\n(service answered[\s\S]*?)```/)[1];
  assert.equal((rec.match(/ FAIL /g) || []).length, 6); assert.equal((rec.match(/ ok   200/g) || []).length, 6);
  has(54, 'Three checks succeeded, six failed');
});

test('Level 9 core-lesson Python compiles, shell blocks parse, and the five model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [49, 50, 51, 52, 53, 54];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l9-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) fenced(id, 'sh').forEach((code, i) => {
    const f = join(dir, `l9-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  let n = 0;
  for (const id of [51, 52, 53]) for (const m of course.lessons[id - 1].body.matchAll(/```python\n((?:(?!```)[\s\S])*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
    const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', cwd: dir, timeout: 20000 });
    assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
    assert.equal(r.stdout, m[2], `lesson ${id} output`);
    n++;
  }
  assert.equal(n, 5, 'five model programs with outputs');
});

test('worked numbers in the Level 10 core lessons are arithmetically correct and printed as computed', () => {
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  const dbm = mw => 10 * Math.log10(mw);
  // 55: -5 dBm in milliwatts, the worked chain and its margin, wavelengths
  assert.equal((10 ** (-5 / 10)).toFixed(3), '0.316'); has(55, 'about 0.316 mW');
  assert.equal(10 - 40 - 1, -31); assert.equal(-5 - (10 - 40 - 1), 26); has(55, '26 dB below the -5 dBm maximum');
  assert.equal(15 - 10 - 1, 4); has(55, '4 dBm at the input, 9 dB over the limit');
  assert.equal((299792458 / 915e6).toFixed(3), '0.328'); assert.equal((299792458 / 915e6 / 4 * 100).toFixed(0), '8');
  // 56: storage, bin spacing, aliasing and the fixture's bin positions
  assert.equal(20e6 * 2 * 60 / 1e9, 2.4); has(56, 'a one-minute capture needs 2.4 GB');
  assert.equal(600000 - 1000000, -400000); has(56, '600,000 - 1,000,000 = -400,000');
  assert.equal((100000 * 1024 / 1e6).toFixed(1), '102.4'); assert.equal((180000 * 1024 / 1e6).toFixed(1), '184.3'); has(56, 'at 102.4 and 184.3 bins');
  assert.equal((20 * Math.log10(0.55 * 120 / 128)).toFixed(1), '-5.8'); assert.equal((20 * Math.log10(0.25 * 120 / 128)).toFixed(1), '-12.6');
  // 57: samples to bytes
  assert.equal(8000000 * 2, 16000000); has(57, '8,000,000 samples make a 16,000,000-byte file');
  // 58: samples per symbol
  assert.equal(1000000 / 10000, 100); has(58, 'each symbol lasts 100 samples'); assert.equal(32 - 18, 14);
  // 59: worst case, margin, attenuator input power and free-space loss (ITU-R P.525 equation 6)
  assert.equal(10 - 40 - 1 + 1 + 0.5, -29.5); assert.equal(-5 - -29.5, 24.5); has(59, '24.5 dB below the limit');
  assert.equal((10 ** 1.5).toFixed(1), '31.6'); has(59, 'puts 31.6 mW into the attenuator');
  const fspl = (f, d) => 32.4 + 20 * Math.log10(f) + 20 * Math.log10(d);
  assert.equal(fspl(915, 0.01).toFixed(1), '51.6'); assert.equal(fspl(915, 0.001).toFixed(1), '31.6'); has(59, 'the loss is only 31.6 dB');
  assert.equal((20 * Math.log10(2)).toFixed(0), '6');
  assert.equal(dbm(1), 0);
  // 60: the clipping product is about 66 dB above its level at normal gain
  has(60, '1,400 of the 2,000 values are clipped'); assert.equal((-11.5 - -77.3).toFixed(0), '66'); has(60, 'about 66 dB stronger');
});

test('Level 10 core-lesson Python compiles, shell blocks parse, and the seven model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [55, 56, 57, 58, 59, 60];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l10-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) [...fenced(id, 'sh'), ...fenced(id, 'bash')].forEach((code, i) => {
    const f = join(dir, `l10-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  let n = 0;
  for (const id of ids) {
    // each lesson's programs run in a fresh folder; lesson 56 reads the fixture that the lab kit's generator writes there
    const work = mkdtempSync(join(dir, `l10-${id}-`));
    if (id === 56) {
      const g = spawnSync('python3', ['-I', join(root, 'labkit', 'tools', 'rf_synthetic.py')], { encoding: 'utf8', cwd: work, timeout: 60000 });
      assert.equal(g.status, 0, g.stderr);
      assert.equal(g.stdout, 'Created three explicitly synthetic files; expected tone offsets +100 and -180 kHz.\n');
      assert.ok(body56Says(g.stdout.trim()));
    }
    for (const m of course.lessons[id - 1].body.matchAll(/```python\n((?:(?!```)[\s\S])*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
      const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', cwd: work, timeout: 20000 });
      assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
      assert.equal(r.stdout, m[2], `lesson ${id} output`);
      n++;
    }
  }
  assert.equal(n, 7, 'seven model programs with outputs');
});

function body56Says(line) { return course.lessons[55].body.includes('`' + line + '`'); }

test('worked numbers in the Level 11 core lessons are arithmetically correct and printed as computed', () => {
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 62: 2.4 GHz channel centers (channel 1 is 2,412 MHz, 5 MHz apart), 22 MHz overlap, and the power figures
  const centre = ch => (ch === 14 ? 2484 : 2407 + 5 * ch);
  assert.equal(centre(1), 2412);
  assert.equal(centre(6), 2437); has(62, 'Channel 6 at 2,437 MHz');
  assert.equal(centre(13), 2472); has(62, 'centered at 2,472 MHz');
  const overlap = [...Array(13).keys()].map(i => i + 1).filter(n => n !== 6 && Math.abs(centre(n) - centre(6)) < 22);
  assert.deepEqual(overlap, [2, 3, 4, 5, 7, 8, 9, 10]); has(62, 'Eight other channels overlap channel 6');
  assert.ok(centre(6) - centre(1) >= 22 && centre(11) - centre(6) >= 22);
  assert.equal(5 * 1.5, 7.5); has(62, 'which is 7.5 W');
  assert.equal(12 * 2, 24); has(62, 'which supplies 24 W');
  // 64: the visible marker is 49 characters, plus Enter
  assert.equal('Victorious networking lab - visible keyboard demo'.length, 49); has(64, '49 visible characters and one Enter, 50 in all');
  // 66: Shark Jack power draw
  assert.equal(5 * 0.5, 2.5); has(66, 'a 2.5 W draw');
});

test('Level 11 core-lesson Python compiles, shell blocks parse, payloads match the reviewed copies, and the seven model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [61, 62, 63, 64, 65, 66];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l11-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) [...fenced(id, 'sh'), ...fenced(id, 'bash')].forEach((code, i) => {
    const f = join(dir, `l11-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  // the review programs check the very payloads the lessons print
  assert.ok(fenced(64, 'python')[0].includes('course = """' + fenced(64, 'text')[0].trimEnd() + '"""'), 'lesson 64 reviews its own worked payload');
  assert.ok(fenced(65, 'python')[0].includes('REVIEWED = """' + fenced(65, 'bash')[0] + '"""'), 'lesson 65 reviews its own worked payload');
  let n = 0;
  for (const id of ids) {
    const work = mkdtempSync(join(dir, `l11-${id}-`));
    for (const m of course.lessons[id - 1].body.matchAll(/```python\n((?:(?!```)[\s\S])*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
      const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', cwd: work, timeout: 20000 });
      assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
      assert.equal(r.stdout, m[2], `lesson ${id} output`);
      n++;
    }
  }
  assert.equal(n, 7, 'seven model programs with outputs');
});

test('worked numbers in the Level 12 core lessons are arithmetically correct and printed as computed', () => {
  const body = id => course.lessons[id - 1].body;
  const has = (id, text) => assert.ok(body(id).includes(text), `lesson ${id} should say "${text}"`);
  // 67: a 10/100 observer caps a faster path
  assert.equal(Math.min(1000, 100), 100); has(67, 'path 1000 Mb/s through a 100 Mb/s observer -> at most 100 Mb/s');
  // 68: LAN Turtle 5 V at about 200 mA
  assert.equal(5 * 0.2, 1); has(68, 'which is about 1 W');
  // 69: HID usage IDs, Screen Crab images and LOW video size
  assert.deepEqual([...'lab'].map(c => 0x04 + c.charCodeAt(0) - 97), [0x0f, 0x04, 0x05]); has(69, 'lab -> 0x0f 0x04 0x05');
  assert.equal(60 * 60 / 5, 720); has(69, 'The 720 images in one hour');
  assert.equal(2e6 * 60 / 8 / 1e6, 15); has(69, '15 MB for each minute of LOW video');
  // 70: the same visible marker as lesson 64
  assert.equal('Victorious networking lab - visible keyboard demo'.length, 49); has(70, '(49 characters)');
  // 72: the rubric adds to 100 and the sample points to 83
  assert.equal(20 + 20 + 25 + 20 + 15, 100);
  assert.equal(18 + 17 + 20 + 16 + 12, 83); has(72, 'All three score 83');
});

test('Level 12 core-lesson Python compiles, shell blocks parse, and the six model programs print what the lessons show', { skip: !have('python3') }, () => {
  const ids = [67, 68, 69, 70, 71, 72];
  const fenced = (id, lang) => [...course.lessons[id - 1].body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map(m => m[1]);
  for (const id of ids) fenced(id, 'python').forEach((code, i) => {
    const f = join(dir, `l12-${id}-${i}.py`);
    writeFileSync(f, code);
    const r = spawnSync('python3', ['-I', '-m', 'py_compile', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} block ${i}: ${r.stderr}`);
  });
  if (spawnSync('sh', ['-c', 'true']).status === 0) for (const id of ids) [...fenced(id, 'sh'), ...fenced(id, 'bash')].forEach((code, i) => {
    const f = join(dir, `l12-${id}-${i}.sh`);
    writeFileSync(f, code);
    const r = spawnSync('sh', ['-n', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, `lesson ${id} sh block ${i}: ${r.stderr}`);
  });
  // lesson 70's reviewer checks the lesson 64 marker and nothing else
  assert.ok(fenced(70, 'python')[0].includes('STRING Victorious networking lab - visible keyboard demo\nENTER"""'), 'lesson 70 reviews the visible marker');
  let n = 0;
  for (const id of ids) {
    const work = mkdtempSync(join(dir, `l12-${id}-`));
    for (const m of course.lessons[id - 1].body.matchAll(/```python\n((?:(?!```)[\s\S])*?)```\n\n(?:[^`\n][^\n]*\n\n)?```text\n([\s\S]*?)```/g)) {
      const r = spawnSync('python3', ['-I', '-c', m[1]], { encoding: 'utf8', cwd: work, timeout: 20000 });
      assert.equal(r.status, 0, `lesson ${id}: ${r.stderr}`);
      assert.equal(r.stdout, m[2], `lesson ${id} output`);
      n++;
    }
  }
  assert.equal(n, 6, 'six model programs with outputs');
});
