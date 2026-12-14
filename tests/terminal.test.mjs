// Victorious Framework: simulated practice terminal and broken-network scenarios.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCENARIOS, freshState, runSafe, grade, pathTo, HEALTHY } from '../web/terminal.mjs';
import { loadSolved } from '../web/terminal-ui.mjs';

const runAll = (id, lines) => lines.reduce((acc, l) => { const r = runSafe(acc.state, l); return { state: r.state, outs: [...acc.outs, r.out] }; }, { state: freshState(id), outs: [] });

test('healthy network: real-format output for the taught commands', () => {
  const { outs } = runAll('practice', ['ip a', 'ip route', 'ping -c 2 www.example.com', 'traceroute 198.51.100.20', 'dig www.example.com', 'nslookup www.example.com', 'resolvectl status', 'ip route get 198.51.100.20']);
  assert.match(outs[0], /inet 192\.0\.2\.10\/24 brd 192\.0\.2\.255 scope global eth0/);
  assert.equal(outs[1], 'default via 192.0.2.1 dev eth0 proto static\n192.0.2.0/24 dev eth0 proto kernel scope link src 192.0.2.10');
  assert.match(outs[2], /^PING www\.example\.com \(198\.51\.100\.20\) 56\(84\) bytes of data\.\n64 bytes from 198\.51\.100\.20: icmp_seq=1 ttl=62/);
  assert.match(outs[2], /2 packets transmitted, 2 received, 0% packet loss/);
  assert.match(outs[3], / 1  192\.0\.2\.1 [\s\S]* 2  203\.0\.113\.1 [\s\S]* 3  198\.51\.100\.20 /);
  assert.match(outs[4], /status: NOERROR[\s\S]*www\.example\.com\.\t\t300\tIN\tA\t198\.51\.100\.20[\s\S]*SERVER: 192\.0\.2\.53#53/);
  assert.match(outs[5], /Name:\twww\.example\.com\nAddress: 198\.51\.100\.20/);
  assert.match(outs[6], /Current DNS Server: 192\.0\.2\.53/);
  assert.match(outs[7], /198\.51\.100\.20 via 192\.0\.2\.1 dev eth0 src 192\.0\.2\.10/);
  assert.ok(grade(freshState('practice')).fixed);
});

test('wrong gateway: LAN works, remote fails with host unreachable, and the route fix solves it', () => {
  const s = runAll('gateway', ['ping -c 1 192.0.2.50', 'ping -c 2 198.51.100.20', 'ip route', 'ip route del default', 'sudo ip route add default via 192.0.2.1']);
  assert.match(s.outs[0], /1 received, 0% packet loss/);
  assert.match(s.outs[1], /From 192\.0\.2\.10 icmp_seq=1 Destination Host Unreachable[\s\S]*2 packets transmitted, 0 received, \+2 errors, 100% packet loss/);
  assert.match(s.outs[2], /^default via 192\.0\.2\.254/);
  assert.match(s.outs[3], /needs sudo/);
  assert.match(s.outs[4], /File exists/);
  assert.ok(!grade(s.state).fixed);
  const fixed = runAll('gateway', ['sudo ip route del default', 'sudo ip route add default via 192.0.2.1', 'ping -c 1 www.example.com']);
  assert.ok(grade(fixed.state).fixed); assert.match(fixed.outs[2], /1 received/);
});

test('DNS fault: addresses work, names time out, resolvectl fixes it', () => {
  const s = runAll('dns', ['ping -c 1 198.51.100.20', 'ping www.example.com', 'dig www.example.com', 'resolvectl status', 'sudo resolvectl dns eth0 192.0.2.53', 'dig www.example.com']);
  assert.match(s.outs[0], /1 received/);
  assert.equal(s.outs[1], 'ping: www.example.com: Temporary failure in name resolution');
  assert.match(s.outs[2], /no servers could be reached/);
  assert.match(s.outs[3], /Current DNS Server: 192\.0\.2\.99/);
  assert.match(s.outs[5], /status: NOERROR/);
  assert.ok(grade(s.state).fixed);
});

test('wrong mask: /30 isolates the host; re-adding the /24 address and the default route fixes it', () => {
  const s = runAll('mask', ['ip a', 'ip route', 'ping 192.0.2.50', 'sudo ip route add default via 192.0.2.1', 'sudo ip addr del 192.0.2.10/30 dev eth0', 'ping 192.0.2.1', 'sudo ip addr add 192.0.2.10/24 dev eth0', 'sudo ip route add default via 192.0.2.1', 'ping -c 1 www.example.com']);
  assert.match(s.outs[0], /inet 192\.0\.2\.10\/30 brd 192\.0\.2\.11/);
  assert.equal(s.outs[1], '192.0.2.8/30 dev eth0 proto kernel scope link src 192.0.2.10');
  assert.equal(s.outs[2], 'ping: connect: Network is unreachable');
  assert.equal(s.outs[3], 'Error: Nexthop has invalid gateway.');
  assert.equal(s.outs[5], 'connect: Network is unreachable');
  assert.match(s.outs[8], /1 received/);
  assert.ok(grade(s.state).fixed);
});

test('grading is deterministic and lists what is still wrong; unknown commands are refused', () => {
  const g = grade(freshState('mask'));
  assert.equal(g.fixed, false); assert.equal(g.problems.length, 2);
  assert.deepEqual(grade(freshState('dns')), grade(freshState('dns')));
  assert.match(runSafe(freshState('practice'), 'rm -rf /').out, /command not found in this simulator/);
  assert.match(runSafe(freshState('practice'), 'nmap 192.0.2.0/24').out, /command not found/);
  assert.equal(pathTo(HEALTHY, '192.0.2.77'), 'nohost');
  assert.equal(Object.keys(SCENARIOS).length, 4);
});

test('solved record is sanitised', () => {
  assert.deepEqual(loadSolved({ getItem: () => '{"solved":{"dns":true,"evil":true,"mask":"yes"}}' }), { dns: true });
  assert.deepEqual(loadSolved({ getItem: () => '{bad' }), {});
});

test('the terminal module never reaches the network', () => {
  for (const f of ['web/terminal.mjs', 'web/terminal-ui.mjs']) assert.doesNotMatch(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /fetch\(|XMLHttpRequest|WebSocket|http:\/\/|https:\/\//);
});
