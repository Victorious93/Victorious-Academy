// Victorious Framework: randomized IPv4 practice drills (pure functions, no DOM).
//
// Each drill is generated from a seeded random source, so a session can be
// reproduced in tests. Answers come from the same `subnet`/`lookup` helpers the
// calculators use, and the test-suite cross-checks them with an independent
// bit-arithmetic implementation.

import { ipv4, ipText, subnet, lookup } from './core.mjs';

export const DRILL_TYPES = [
  { id: 'network', label: 'Network address' },
  { id: 'broadcast', label: 'Broadcast address' },
  { id: 'last-usable', label: 'Last usable host' },
  { id: 'hosts', label: 'Usable host count' },
  { id: 'mask', label: 'Prefix to mask' },
  { id: 'prefix', label: 'Mask to prefix' },
  { id: 'fit', label: 'Size a subnet' },
  { id: 'same-subnet', label: 'Same subnet?' },
  { id: 'route', label: 'Longest prefix match' },
];

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const between = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
// Prefixes that are not whole octets, so the arithmetic is never trivial.
const PREFIXES = [17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30];

export function randomHost(rng) {
  const family = pick(rng, [10, 172, 192]);
  if (family === 10) return [10, between(rng, 0, 255), between(rng, 0, 255), between(rng, 1, 254)].join('.');
  if (family === 172) return [172, between(rng, 16, 31), between(rng, 0, 255), between(rng, 1, 254)].join('.');
  return [192, 168, between(rng, 0, 255), between(rng, 1, 254)].join('.');
}

/** Smallest subnet size (largest prefix) with at least `hosts` usable addresses. */
export function prefixForHosts(hosts) {
  let prefix = 30;
  while (prefix > 0 && 2 ** (32 - prefix) - 2 < hosts) prefix--;
  return prefix;
}

function blockNote(prefix) {
  const octet = Math.floor((prefix - 1) / 8) + 1;
  const bits = prefix - (octet - 1) * 8;
  const block = 2 ** (8 - bits);
  return `Octet ${octet} is the interesting one: the block size is ${block}, so its network values step by ${block}.`;
}

const ROUTE_LABELS = ['A', 'B', 'C', 'D'];

/** Create one drill. `type` is a DRILL_TYPES id. */
export function makeDrill(type, rng = Math.random) {
  const prefix = pick(rng, PREFIXES);
  const host = randomHost(rng);
  const net = subnet(`${host}/${prefix}`);

  switch (type) {
    case 'network':
      return text(type, `What is the network address of ${host}/${prefix}?`, net.network.split('/')[0],
        `Mask ${net.mask}. ${blockNote(prefix)} Clear the host bits and you get ${net.network}.`, 'ip');
    case 'broadcast':
      return text(type, `What is the broadcast address of ${host}/${prefix}?`, net.broadcast,
        `The network is ${net.network}. The broadcast address sets every host bit to 1, which is the last address of the block.`, 'ip');
    case 'last-usable':
      return text(type, `What is the last usable host address in ${host}/${prefix}?`, net.last,
        `The broadcast address is ${net.broadcast}; the last usable host is the address just before it.`, 'ip');
    case 'hosts': {
      const p = between(rng, 20, 30);
      const usable = 2 ** (32 - p) - 2;
      return text(type, `How many usable host addresses are in a /${p} IPv4 subnet?`, String(usable),
        `2^(32−${p}) = ${2 ** (32 - p)} addresses, minus the network and broadcast addresses, leaves ${usable}.`, 'number');
    }
    case 'mask':
      return text(type, `Write /${prefix} as a dotted-decimal mask.`, net.mask,
        `${prefix} one-bits followed by ${32 - prefix} zero-bits gives ${net.mask}.`, 'ip');
    case 'prefix':
      return text(type, `The mask is ${net.mask}. What prefix length is that? (Answer like /${prefix} or ${prefix}.)`, String(prefix),
        `Count the one-bits in ${net.mask}: there are ${prefix}.`, 'number');
    case 'fit': {
      const hosts = pick(rng, [6, 12, 25, 30, 50, 60, 100, 120, 200, 250, 500, 1000]);
      const p = prefixForHosts(hosts);
      return text(type, `Which is the longest prefix (smallest subnet) that still gives ${hosts} usable hosts? (Answer like /${p}.)`, String(p),
        `A /${p} has ${2 ** (32 - p) - 2} usable addresses; a /${p + 1} has only ${2 ** (31 - p) - 2}, which is too few.`, 'number');
    }
    case 'same-subnet': {
      const inside = rng() < 0.5;
      const first = ipv4(net.first), last = ipv4(net.last);
      let other;
      if (inside) other = between(rng, first, last);
      else other = rng() < 0.5 ? net.start - between(rng, 1, 5) : net.end + between(rng, 1, 5);
      const b = ipText(other >>> 0);
      const same = subnet(`${b}/${prefix}`).start === net.start;
      return choice(type, `Are ${host} and ${b} in the same subnet when the prefix is /${prefix}?`, ['Yes', 'No'], same ? 0 : 1,
        `${host}/${prefix} is in ${net.network} (${net.first} to ${net.last}). ${b} is ${same ? 'inside' : 'outside'} that range.`);
    }
    case 'route': {
      const base = [10, between(rng, 0, 200), between(rng, 0, 200), 0];
      const routes = [
        { cidr: '0.0.0.0/0', label: 'A' },
        { cidr: `${base[0]}.0.0.0/8`, label: 'B' },
        { cidr: `${base[0]}.${base[1]}.0.0/16`, label: 'C' },
        { cidr: `${base[0]}.${base[1]}.${base[2]}.0/24`, label: 'D' },
      ];
      const other = value => (value + between(rng, 1, 254)) % 256; // never equals `value`
      const tiers = [
        `${between(rng, 11, 99)}.${between(rng, 0, 255)}.${between(rng, 0, 255)}.${between(rng, 1, 254)}`, // only the default route
        `10.${other(base[1])}.${between(rng, 0, 255)}.${between(rng, 1, 254)}`, // inside the /8 only
        `10.${base[1]}.${other(base[2])}.${between(rng, 1, 254)}`, // inside the /16 only
        `10.${base[1]}.${base[2]}.${between(rng, 1, 254)}`, // inside the /24
      ];
      const dest = pick(rng, tiers);
      const match = lookup(dest, routes.map(r => `${r.cidr}=${r.label}`).join('\n'));
      const answerIndex = ROUTE_LABELS.indexOf(match.hop);
      return choice(type, `Routes: ${routes.map(r => `${r.label} = ${r.cidr}`).join(', ')}. Which route carries a packet to ${dest}?`,
        ROUTE_LABELS.map((l, i) => `${l} (${routes[i].cidr})`), answerIndex,
        `All routes whose range contains ${dest} match; the longest prefix wins. That is ${match.hop} (${routes[answerIndex].cidr}).`);
    }
    default:
      throw new Error(`Unknown drill type: ${type}`);
  }
}

function text(type, prompt, expected, explanation, format) {
  return { type, kind: 'text', format, prompt, expected, explanation };
}

function choice(type, prompt, options, answer, explanation) {
  return { type, kind: 'choice', prompt, options, answer, expected: options[answer], explanation };
}

/** Normalize and compare a typed or chosen answer. */
export function checkAnswer(drill, input) {
  if (drill.kind === 'choice') {
    const index = Number(input);
    return { correct: Number.isInteger(index) && index === drill.answer, expected: drill.expected };
  }
  const raw = String(input ?? '').trim();
  let correct = false;
  try {
    if (drill.format === 'ip') {
      correct = ipv4(raw) === ipv4(drill.expected);
    } else {
      const cleaned = raw.replace(/^\//, '').replace(/[,\s_]/g, '');
      correct = /^\d+$/.test(cleaned) && Number(cleaned) === Number(drill.expected);
    }
  } catch {
    correct = false;
  }
  return { correct, expected: drill.format === 'number' && drill.type !== 'hosts' ? `/${drill.expected}` : drill.expected };
}

/** Choose the next drill type, favouring types the learner finds hard. */
export function pickType(byType, rng = Math.random) {
  const weights = DRILL_TYPES.map(({ id }) => {
    const t = byType[id];
    if (!t || t.a < 3) return 1.2;
    return Math.max(0.3, 1.5 - t.c / t.a);
  });
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return DRILL_TYPES[i].id;
  }
  return DRILL_TYPES[0].id;
}

/** Return a new drill record with one attempt added. */
export function recordDrill(drills, type, correct) {
  const prev = drills.byType[type] ?? { a: 0, c: 0 };
  return {
    attempted: drills.attempted + 1,
    correct: drills.correct + (correct ? 1 : 0),
    byType: { ...drills.byType, [type]: { a: prev.a + 1, c: prev.c + (correct ? 1 : 0) } },
  };
}
