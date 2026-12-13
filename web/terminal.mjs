// Victorious Framework: practice terminal (pure model, no DOM, no network).
// A SIMULATED Linux shell over a tiny scripted network that uses documentation address ranges
// (RFC 5737) and the reserved example.com name, so nothing here refers to a real network.
// Commands are the ones the lessons teach (ip a, ip route, ip route get, ping -c, traceroute, dig, nslookup,
// resolvectl status/query) plus the iproute2 and resolvectl changes needed to repair a misconfigured client.
// Outputs are modelled on the real tools' formats and shortened.
import { subnet, ipv4 } from './core.mjs';

export const NET = { gateway: '192.0.2.1', printer: '192.0.2.50', dns: '192.0.2.53', isp: '203.0.113.1', server: '198.51.100.20', name: 'www.example.com', mac: '02:00:00:00:00:10' };
const LAN_HOSTS = new Set([NET.gateway, NET.printer, NET.dns]);
const REMOTE_HOSTS = new Set([NET.isp, NET.server]);
export const HEALTHY = Object.freeze({ addr: '192.0.2.10', prefix: 24, gateway: NET.gateway, dns: NET.dns });

export const SCENARIOS = {
  practice: { title: 'Free practice (healthy network)', ticket: 'Everything works. Explore the commands and compare the output with what the lessons describe.', config: { ...HEALTHY } },
  gateway: { title: 'Websites fail, the printer works', ticket: 'A user can print to 192.0.2.50 but cannot reach www.example.com or 198.51.100.20. Find the fault and fix this client.', config: { ...HEALTHY, gateway: '192.0.2.254' } },
  dns: { title: 'Addresses work, names fail', ticket: 'ping 198.51.100.20 works, but www.example.com does not load. Find the fault and fix this client.', config: { ...HEALTHY, dns: '192.0.2.99' } },
  mask: { title: 'Nothing beyond this host works', ticket: 'After a manual change this client cannot reach the printer, the gateway or the internet. Its address is meant to be 192.0.2.10 on the 192.0.2.0/24 network. Find the fault and fix this client.', config: { ...HEALTHY, prefix: 30, gateway: null } },
};

export const freshState = id => ({ scenario: id, config: { ...SCENARIOS[id].config }, history: [] });

const inNet = (cfg, ip) => { const n = subnet(cfg.addr + '/' + cfg.prefix); const v = ipv4(ip); return v >= n.start && v <= n.end; };
const isIp = t => /^\d{1,3}(\.\d{1,3}){3}$/.test(t) && t.split('.').every(o => Number(o) <= 255);

/** How a packet to ip would leave: 'self', 'lan', 'nohost' (on-link but nobody answers), 'via' gateway, 'deadgw', 'noroute'. */
export function pathTo(cfg, ip) {
  if (ip === cfg.addr || ip.startsWith('127.')) return 'self';
  if (inNet(cfg, ip)) return LAN_HOSTS.has(ip) ? 'lan' : 'nohost';
  if (!cfg.gateway) return 'noroute';
  if (!LAN_HOSTS.has(cfg.gateway)) return 'deadgw';
  return REMOTE_HOSTS.has(ip) ? 'via' : 'lost';
}

function resolve(cfg, name) {
  if (isIp(name)) return { ip: name };
  const p = pathTo(cfg, cfg.dns);
  if (cfg.dns !== NET.dns || !['lan', 'via'].includes(p)) return { error: 'timeout' };
  return name.toLowerCase().replace(/\.$/, '') === NET.name ? { ip: NET.server } : { error: 'nxdomain' };
}

const ms = (seq, base) => (base + ((seq * 37) % 11) / 100).toFixed(3);

function ping(cfg, args) {
  let count = 4;
  const ci = args.indexOf('-c');
  if (ci >= 0) { count = Number(args[ci + 1]); args = args.filter((_, i) => i !== ci && i !== ci + 1); }
  if (!Number.isInteger(count) || count < 1 || count > 10) return 'ping: invalid count (use -c 1 to 10 in this simulator)';
  const host = args[0];
  if (!host) return 'ping: usage error: Destination address required';
  const r = resolve(cfg, host);
  if (r.error === 'timeout') return 'ping: ' + host + ': Temporary failure in name resolution';
  if (r.error) return 'ping: ' + host + ': Name or service not known';
  const ip = r.ip, path = pathTo(cfg, ip);
  if (path === 'noroute') return 'ping: connect: Network is unreachable';
  const head = 'PING ' + host + ' (' + ip + ') 56(84) bytes of data.';
  const seqs = [...Array(count).keys()].map(i => i + 1);
  const stats = (rx, extra = '') => '\n--- ' + host + ' ping statistics ---\n' + count + ' packets transmitted, ' + rx + ' received, ' + extra + Math.round((count - rx) / count * 100) + '% packet loss, time ' + (count - 1) * 1001 + 'ms';
  if (path === 'self' || path === 'lan' || path === 'via') {
    const ttl = path === 'via' ? 62 : 64, base = path === 'via' ? 18.2 : path === 'self' ? 0.03 : 0.41;
    return head + '\n' + seqs.map(s => '64 bytes from ' + ip + ': icmp_seq=' + s + ' ttl=' + ttl + ' time=' + ms(s, base) + ' ms').join('\n') + stats(count);
  }
  if (path === 'nohost' || path === 'deadgw') return head + '\n' + seqs.map(s => 'From ' + cfg.addr + ' icmp_seq=' + s + ' Destination Host Unreachable').join('\n') + stats(0, '+' + count + ' errors, ');
  return head + stats(0);
}

function traceroute(cfg, args) {
  const host = args[0];
  if (!host) return 'Usage: traceroute host';
  const r = resolve(cfg, host);
  if (r.error) return host + ': Temporary failure in name resolution\nCannot handle "host" cmdline arg ' + host + ' on position 1 (argc 1)';
  const ip = r.ip, path = pathTo(cfg, ip);
  if (path === 'noroute') return 'connect: Network is unreachable';
  const head = 'traceroute to ' + host + ' (' + ip + '), 30 hops max, 60 byte packets';
  const hop = (n, addr, base) => ' ' + n + '  ' + addr + ' (' + addr + ')  ' + [0, 1, 2].map(k => ms(n + k, base) + ' ms').join('  ');
  if (path === 'self' || path === 'lan') return head + '\n' + hop(1, ip, 0.4);
  if (path === 'via') return head + '\n' + hop(1, cfg.gateway, 0.5) + '\n' + hop(2, NET.isp, 9.8) + (ip === NET.server ? '\n' + hop(3, NET.server, 18.1) : '');
  if (path === 'deadgw') return head + '\n 1  ' + cfg.addr + ' (' + cfg.addr + ')  3071.912 ms !H  3071.903 ms !H  3071.897 ms !H';
  return head + '\n' + hop(1, cfg.gateway, 0.5) + '\n 2  * * *\n 3  * * *\n(the simulator stops after three hops)';
}

function dig(cfg, args) {
  const name = args.find(a => !a.startsWith('+') && !a.startsWith('@'));
  if (!name) return 'Usage: dig name';
  const r = resolve(cfg, name);
  if (r.error === 'timeout') return '; <<>> DiG (simulated) <<>> ' + name + '\n;; global options: +cmd\n;; communications error to ' + cfg.dns + '#53: timed out\n;; communications error to ' + cfg.dns + '#53: timed out\n;; communications error to ' + cfg.dns + '#53: timed out\n\n; <<>> DiG (simulated) <<>> ' + name + '\n;; global options: +cmd\n;; no servers could be reached';
  const ok = !r.error;
  return '; <<>> DiG (simulated) <<>> ' + name + '\n;; global options: +cmd\n;; Got answer:\n;; ->>HEADER<<- opcode: QUERY, status: ' + (ok ? 'NOERROR' : 'NXDOMAIN') + ', id: 4242\n;; flags: qr rd ra; QUERY: 1, ANSWER: ' + (ok ? 1 : 0) + ', AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;' + name + '.\t\t\tIN\tA\n'
    + (ok ? '\n;; ANSWER SECTION:\n' + name + '.\t\t300\tIN\tA\t' + r.ip + '\n' : '') + '\n;; Query time: 12 msec\n;; SERVER: ' + cfg.dns + '#53(' + cfg.dns + ') (UDP)';
}

function nslookup(cfg, args) {
  const name = args[0];
  if (!name) return 'Usage: nslookup name';
  const r = resolve(cfg, name);
  if (r.error === 'timeout') return ';; communications error to ' + cfg.dns + '#53: timed out\n;; communications error to ' + cfg.dns + '#53: timed out\n;; no servers could be reached';
  return 'Server:\t\t' + cfg.dns + '\nAddress:\t' + cfg.dns + '#53\n\n' + (r.error ? '** server can\'t find ' + name + ': NXDOMAIN' : 'Non-authoritative answer:\nName:\t' + name + '\nAddress: ' + r.ip);
}

function ipAddr(cfg) {
  const n = subnet(cfg.addr + '/' + cfg.prefix);
  return '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n       valid_lft forever preferred_lft forever\n'
    + '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000\n    link/ether ' + NET.mac + ' brd ff:ff:ff:ff:ff:ff\n    inet ' + cfg.addr + '/' + cfg.prefix + ' brd ' + n.broadcast + ' scope global eth0\n       valid_lft forever preferred_lft forever';
}

function ipRoute(cfg) {
  const n = subnet(cfg.addr + '/' + cfg.prefix);
  return (cfg.gateway ? 'default via ' + cfg.gateway + ' dev eth0 proto static\n' : '') + n.network + ' dev eth0 proto kernel scope link src ' + cfg.addr;
}

function routeGet(cfg, ip) {
  if (!ip || !isIp(ip)) return 'Error: any valid prefix is expected rather than "' + (ip ?? '') + '".';
  const p = pathTo(cfg, ip);
  if (p === 'noroute') return 'RTNETLINK answers: Network is unreachable';
  if (p === 'self') return 'local ' + ip + ' dev lo src ' + cfg.addr + ' uid 1000\n    cache <local>';
  return ip + (inNet(cfg, ip) ? '' : ' via ' + cfg.gateway) + ' dev eth0 src ' + cfg.addr + ' uid 1000\n    cache';
}

const HELP = 'Simulated commands (a practice model, not a real shell):\n'
  + '  ip a | ip addr                 show this host\'s addresses\n'
  + '  ip route | ip r                show the routing table\n'
  + '  ip route get ADDRESS           show which route a packet would use\n'
  + '  ping [-c N] HOST               send N echo requests (default 4)\n'
  + '  traceroute HOST                list the routers on the path\n'
  + '  dig NAME | nslookup NAME       ask the DNS server for an address\n'
  + '  resolvectl status              show the DNS server in use\n'
  + '  resolvectl query NAME          resolve a name\n'
  + 'Repairs (need sudo):\n'
  + '  sudo ip addr del ADDRESS/PREFIX dev eth0\n'
  + '  sudo ip addr add ADDRESS/PREFIX dev eth0\n'
  + '  sudo ip route del default\n'
  + '  sudo ip route add default via GATEWAY\n'
  + '  sudo resolvectl dns eth0 SERVER\n'
  + '  clear                          clear the screen';

/** Run one command line. Returns { out, state, clear? }; never mutates the input state. */
export function run(state, line) {
  const cfg = { ...state.config };
  const next = out => ({ out, state: { ...state, config: cfg, history: [...state.history, line].slice(-50) } });
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return { out: '', state };
  let sudo = false;
  if (words[0] === 'sudo') { sudo = true; words.shift(); }
  const [cmd, ...args] = words;
  const needSudo = () => (sudo ? null : 'RTNETLINK answers: Operation not permitted (this change needs sudo)');
  if (cmd === 'help') return next(HELP);
  if (cmd === 'clear') return { ...next(''), clear: true };
  if (cmd === 'ping') return next(ping(cfg, args));
  if (cmd === 'traceroute') return next(traceroute(cfg, args));
  if (cmd === 'dig') return next(dig(cfg, args));
  if (cmd === 'nslookup') return next(nslookup(cfg, args));
  if (cmd === 'resolvectl') {
    if (args[0] === 'status') return next('Global\n       Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\nresolv.conf mode: stub\n\nLink 2 (eth0)\n    Current Scopes: DNS\n         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\nCurrent DNS Server: ' + cfg.dns + '\n       DNS Servers: ' + cfg.dns);
    if (args[0] === 'query' && args[1]) { const r = resolve(cfg, args[1]); return next(r.error === 'timeout' ? args[1] + ': resolve call failed: All attempts to contact name servers or networks failed' : r.error ? args[1] + ': resolve call failed: \'' + args[1] + '\' not found' : args[1] + ': ' + r.ip + '  -- link: eth0'); }
    if (args[0] === 'dns' && args[1] === 'eth0' && args[2]) {
      if (!sudo) return next('Failed to set DNS configuration: Access denied (this change needs sudo)');
      if (!isIp(args[2])) return next('Failed to parse DNS server address: ' + args[2]);
      cfg.dns = args[2]; return next('');
    }
    return next('Usage in this simulator: resolvectl status | resolvectl query NAME | sudo resolvectl dns eth0 SERVER');
  }
  if (cmd === 'ip') {
    const [obj, verb, ...rest] = args;
    if ((obj === 'a' || obj === 'addr' || obj === 'address') && (!verb || verb === 'show')) return next(ipAddr(cfg));
    if ((obj === 'r' || obj === 'route') && (!verb || verb === 'show')) return next(ipRoute(cfg));
    if ((obj === 'r' || obj === 'route') && verb === 'get') return next(routeGet(cfg, rest[0]));
    if ((obj === 'addr' || obj === 'a' || obj === 'address') && (verb === 'add' || verb === 'del')) {
      const deny = needSudo(); if (deny) return next(deny);
      const m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(rest[0] ?? '');
      if (!m || rest[1] !== 'dev' || rest[2] !== 'eth0' || !isIp(m[1]) || Number(m[2]) > 32) return next('Usage in this simulator: sudo ip addr ' + verb + ' ADDRESS/PREFIX dev eth0');
      if (verb === 'del') {
        if (cfg.addr !== m[1] || cfg.prefix !== Number(m[2])) return next('RTNETLINK answers: Cannot assign requested address');
        cfg.addr = null; cfg.prefix = null; cfg.gateway = null; return next('');
      }
      if (cfg.addr) return next('This simulator allows one address on eth0. Remove ' + cfg.addr + '/' + cfg.prefix + ' first with sudo ip addr del.');
      cfg.addr = m[1]; cfg.prefix = Number(m[2]); return next('');
    }
    if ((obj === 'r' || obj === 'route') && (verb === 'add' || verb === 'del') && rest[0] === 'default') {
      const deny = needSudo(); if (deny) return next(deny);
      if (verb === 'del') { if (!cfg.gateway) return next('RTNETLINK answers: No such process'); cfg.gateway = null; return next(''); }
      if (rest[1] !== 'via' || !isIp(rest[2] ?? '')) return next('Usage in this simulator: sudo ip route add default via GATEWAY');
      if (cfg.gateway) return next('RTNETLINK answers: File exists');
      if (!cfg.addr || !inNet(cfg, rest[2])) return next('Error: Nexthop has invalid gateway.');
      cfg.gateway = rest[2]; return next('');
    }
    return next('Unsupported ip command in this simulator. Type help.');
  }
  return next(cmd + ': command not found in this simulator. Type help for the supported commands.');
}

/** Safe wrapper: an address-less host (after "ip addr del") answers with errors instead of throwing. */
export function runSafe(state, line) {
  if (!state.config.addr) {
    const w = line.trim().split(/\s+/).filter(x => x !== 'sudo');
    if (['ping', 'traceroute', 'dig', 'nslookup'].includes(w[0]) || (w[0] === 'resolvectl' && w[1] === 'query') || (w[0] === 'ip' && ['r', 'route'].includes(w[1]) && (!w[2] || w[2] === 'show' || w[2] === 'get')) || (w[0] === 'ip' && ['a', 'addr', 'address'].includes(w[1]) && (!w[2] || w[2] === 'show'))) {
      const out = ['a', 'addr', 'address'].includes(w[1]) ? '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether ' + NET.mac + ' brd ff:ff:ff:ff:ff:ff' : w[0] === 'ip' && w[2] !== 'get' ? '' : 'connect: Network is unreachable';
      return { out, state: { ...state, history: [...state.history, line].slice(-50) } };
    }
  }
  return run(state, line);
}

/** Grade a scenario: fixed when the client config matches the working network and the ticket's test passes. */
export function grade(state) {
  const c = state.config;
  const fixed = c.addr === HEALTHY.addr && c.prefix === HEALTHY.prefix && c.gateway === HEALTHY.gateway && c.dns === HEALTHY.dns;
  const problems = [];
  if (c.addr !== HEALTHY.addr || c.prefix !== HEALTHY.prefix) problems.push('The address or prefix length is not right for the 192.0.2.0/24 network.');
  if (c.gateway !== HEALTHY.gateway) problems.push('Traffic for other networks still has no working default gateway.');
  if (c.dns !== HEALTHY.dns) problems.push('Names still do not resolve.');
  return { fixed, problems, commands: state.history.length };
}
