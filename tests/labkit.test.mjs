// Victorious Framework: the lab kit source in labkit/ (extracted from the v1.0.0 zip, then extended for lessons 13
// to 18). Files that were not deliberately changed must still equal the v1.0.0 zip; the synthetic DHCP capture must
// rebuild byte for byte and carry the lease numbers lesson 18 teaches. Needs python3; skipped without it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, mkdtempSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = join(root, 'labkit');
const python = spawnSync('python3', ['--version']).status === 0;
const opts = { skip: python ? false : 'python3 is not installed' };
const py = (args, cwd = kit) => spawnSync('python3', args, { cwd, encoding: 'utf8' });

// Deliberate changes since v1.0.0, and new files.
const CHANGED = new Set(['README.md', 'labs/netlab.py']);
const ADDED = new Set(['labs/make_synthetic_dhcp.py', 'labs/data/synthetic-dhcp.pcap', 'labs/data/synthetic-dhcp.json']);

function walk(dir) {
  return readdirSync(dir).flatMap(n => statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]);
}

test('unchanged lab kit files equal the v1.0.0 zip, and nothing else was added', opts, () => {
  const r = py(['-c', 'import hashlib, json, sys, zipfile\nz = zipfile.ZipFile(sys.argv[1])\nprint(json.dumps({i.filename: hashlib.sha256(z.read(i)).hexdigest() for i in z.infolist() if not i.is_dir()}))',
    join(root, 'legacy', 'downloads', 'Victorious-Networking-Lab-Kit.zip')]);
  assert.equal(r.status, 0, r.stderr);
  const zip = JSON.parse(r.stdout);
  const files = walk(kit).map(f => relative(kit, f).split('\\').join('/')).filter(f => !f.includes('__pycache__'));
  for (const f of files) {
    if (ADDED.has(f)) continue;
    assert.ok(f in zip, 'not in the v1.0.0 kit and not listed as added: ' + f);
    const sha = createHash('sha256').update(readFileSync(join(kit, f))).digest('hex');
    if (CHANGED.has(f)) assert.notEqual(sha, zip[f], f + ' is listed as changed');
    else assert.equal(sha, zip[f], f + ' must equal the v1.0.0 kit');
  }
  for (const f of Object.keys(zip)) assert.ok(files.includes(f), 'missing from labkit/: ' + f);
});

test('netlab.py describes every scenario without root, and the routed plan is unchanged', opts, () => {
  const plan = s => { const r = py(['labs/netlab.py', 'plan', '--scenario', s]); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout); };
  assert.deepEqual(plan('routed'), { client: '10.10.0.10/24', router: ['10.10.0.1/24', '10.20.0.1/24'], server: '10.20.0.10/24',
    IPv6: ['2001:db8:10::/64', '2001:db8:20::/64'], namespaces: ['vn-client', 'vn-router', 'vn-server'], host_route_changes: false });
  const sw = plan('switch');
  assert.deepEqual(Object.values(sw.hosts).map(h => h.mac), ['02:00:00:00:09:01', '02:00:00:00:09:02', '02:00:00:00:09:03']);
  assert.deepEqual(plan('vlan').vlans, { 10: ['pa', 'pb'], 20: ['pc'] });
  assert.equal(plan('stp').stp_state, 1);
  const nat = plan('nat');
  assert.deepEqual(nat.inside, { 'vn-c1': '10.30.0.11/24', 'vn-c2': '10.30.0.12/24' });
  assert.equal(nat.outside['vn-out'], '198.51.100.20/24');
  for (const s of ['switch', 'vlan', 'stp', 'nat']) assert.equal(plan(s).host_route_changes, false);
  const up = py(['labs/netlab.py', 'up', '--scenario', 'switch']);
  if (process.getuid?.() !== 0) assert.match(up.stderr, /Run this operation as root/);
});

test('the synthetic DHCP capture rebuilds byte for byte', opts, () => {
  const dir = mkdtempSync(join(tmpdir(), 'victorious-kit-'));
  cpSync(join(kit, 'labs'), join(dir, 'labs'), { recursive: true });
  const r = py(['labs/make_synthetic_dhcp.py'], dir);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['synthetic-dhcp.pcap', 'synthetic-dhcp.json']) {
    assert.deepEqual(readFileSync(join(dir, 'labs', 'data', f)), readFileSync(join(kit, 'labs', 'data', f)), f);
  }
});

test('the synthetic DHCP capture is the lease lesson 18 describes', () => {
  const buf = readFileSync(join(kit, 'labs', 'data', 'synthetic-dhcp.pcap'));
  assert.equal(buf.readUInt32LE(0), 0xa1b2c3d4); assert.equal(buf.readUInt32LE(20), 1); // classic pcap, Ethernet
  const frames = [];
  for (let off = 24; off < buf.length;) {
    const sec = buf.readUInt32LE(off), usec = buf.readUInt32LE(off + 4), len = buf.readUInt32LE(off + 8);
    frames.push({ t: sec + usec / 1e6, data: buf.subarray(off + 16, off + 16 + len) });
    off += 16 + len;
  }
  assert.equal(frames.length, 6);
  const dhcp = frames.map(({ t, data }) => {
    assert.equal(data.readUInt16BE(12), 0x0800); // IPv4
    const ip = data.subarray(14), udp = ip.subarray((ip[0] & 15) * 4), bootp = udp.subarray(8);
    assert.deepEqual([udp.readUInt16BE(0), udp.readUInt16BE(2)].sort(), [67, 68]);
    assert.equal(bootp.readUInt32BE(236), 0x63825363); // magic cookie
    const opt = {};
    for (let i = 240; bootp[i] !== 255;) { if (bootp[i] === 0) { i++; continue; } opt[bootp[i]] = bootp.subarray(i + 2, i + 2 + bootp[i + 1]); i += 2 + bootp[i + 1]; }
    return { t: t - frames[0].t, src: [...ip.subarray(12, 16)].join('.'), dst: [...ip.subarray(16, 20)].join('.'), type: opt[53][0], opt };
  });
  assert.deepEqual(dhcp.map(d => d.type), [1, 2, 3, 5, 3, 5]); // DISCOVER OFFER REQUEST ACK, then a renewal
  const lease = dhcp[1].opt[51].readUInt32BE(0), t1 = dhcp[1].opt[58].readUInt32BE(0), t2 = dhcp[1].opt[59].readUInt32BE(0);
  assert.deepEqual([lease, t1, t2], [86400, 43200, 75600]);
  assert.equal(t1, lease * 0.5); assert.equal(t2, lease * 0.875); // RFC 2131 defaults
  assert.equal(Math.round(dhcp[4].t), t1); // the renewal happens at T1
  assert.deepEqual([dhcp[4].src, dhcp[4].dst], ['192.0.2.100', '192.0.2.1']); // unicast to the leasing server
  assert.equal(dhcp[0].dst, '255.255.255.255');
  // Lesson 18 quotes these numbers; keep them in step with the capture.
  const lesson = readFileSync(join(root, 'content', 'lessons', '18-dhcp-leases-reservations-and-relays.md'), 'utf8');
  for (const s of ['86,400', '43,200', '75,600', '192.0.2.100', '28,800', '14,400', '25,200']) assert.ok(lesson.includes(s), s);
  assert.equal(28800 * 0.5, 14400); assert.equal(28800 * 0.875, 25200);
});
