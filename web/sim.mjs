// Victorious Framework: packet-journey model (pure functions, no DOM).
//
// Produces an ordered list of steps describing one HTTP request leaving a
// client, so a learner can watch which header fields change at each hop:
//   - Ethernet MAC addresses are rewritten at every router (local delivery only).
//   - The IP TTL drops by one at every router.
//   - Source IP changes only where NAT is configured.
// All addresses use documentation ranges (RFC 5737) and locally administered
// MAC addresses, so nothing here refers to a real network.

import { subnet, ipv4 } from './core.mjs';

export const SCENARIOS = {
  local: 'Printer on the same subnet',
  remote: 'Web server on another network',
};

const MAC = {
  client: '02:00:00:00:00:10',
  printer: '02:00:00:00:00:50',
  homeLan: '02:00:00:00:01:01',
  homeWan: '02:00:00:00:01:02',
  isp: '02:00:00:00:02:01',
  ispOut: '02:00:00:00:02:02',
  server: '02:00:00:00:03:20',
};

const NET = {
  client: '192.0.2.10',
  clientPrefix: 24,
  printer: '192.0.2.50',
  gateway: '192.0.2.1',
  homePublic: '203.0.113.2',
  isp: '203.0.113.1',
  server: '198.51.100.20',
};

export const FIELDS = ['srcMac', 'dstMac', 'srcIp', 'dstIp', 'ttl', 'srcPort', 'dstPort'];

function frame(base, patch = {}) {
  return { ...base, ...patch };
}

function changed(prev, next) {
  return prev ? FIELDS.filter(f => prev[f] !== next[f]) : [];
}

/**
 * Build the journey.
 * @param {{scenario:'local'|'remote', nat:boolean, ttl:number, gateway:boolean}} options
 *   ttl: initial IP TTL (1-255). gateway: whether the client has a default gateway configured.
 */
export function journey({ scenario = 'remote', nat = true, ttl = 64, gateway = true } = {}) {
  if (!Object.hasOwn(SCENARIOS, scenario)) throw new Error('Unknown scenario.');
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > 255) throw new Error('TTL must be a whole number from 1 to 255.');

  const steps = [];
  let previous = null;
  const add = (step) => {
    const f = step.frame ?? null;
    steps.push({ ...step, changed: f ? changed(previous, f) : [] });
    if (f) previous = f;
  };

  const local = scenario === 'local';
  const dest = local ? NET.printer : NET.server;
  const onLink = subnet(`${NET.client}/${NET.clientPrefix}`);
  const destOnLink = ipv4(dest) >= onLink.start && ipv4(dest) <= onLink.end;

  add({
    where: 'Client',
    title: 'Decide: local or remote?',
    text: `The client (${NET.client}/${NET.clientPrefix}) compares ${dest} with its own subnet ${onLink.network}. ` +
      (destOnLink
        ? `${dest} is inside that range, so it can be delivered directly on the local link.`
        : `${dest} is outside that range, so the client must hand the packet to its default gateway.`),
    frame: null,
  });

  const mac = local ? 'printer' : 'homeLan';
  if (!destOnLink && !gateway) {
    add({
      where: 'Client',
      title: 'No route to host',
      text: 'The destination is off-subnet and no default gateway is configured, so the client has nowhere to send the packet. It stops here. Local devices still work; everything beyond the subnet fails.',
      frame: null,
      failed: true,
    });
    return steps;
  }

  const nextHopIp = destOnLink ? dest : NET.gateway;
  add({
    where: 'Client',
    title: `ARP: who has ${nextHopIp}?`,
    text: `To build an Ethernet frame the client needs the MAC address of the next hop, ${nextHopIp}. ` +
      `It broadcasts an ARP request on the local link; ${destOnLink ? 'the printer' : 'the gateway'} answers with ${MAC[mac]}. ` +
      (destOnLink ? '' : 'Note the client asks for the gateway’s MAC, not the web server’s: MAC addresses never leave the local link.'),
    frame: null,
  });

  const sent = frame({
    srcMac: MAC.client, dstMac: MAC[mac], srcIp: NET.client, dstIp: dest,
    ttl, srcPort: 49152, dstPort: local ? 9100 : 443,
  });
  add({
    where: 'Client',
    title: 'Send the frame',
    text: `The client sends the packet. The destination IP is the final target (${dest}); the destination MAC is the next hop (${MAC[mac]}).`,
    frame: sent,
  });

  if (local) {
    add({
      where: 'Printer',
      title: 'Delivered, no router involved',
      text: `A switch forwarded the frame by MAC address. Nothing was rewritten and the TTL is still ${ttl}: no router touched this packet.`,
      frame: frame(sent),
      delivered: true,
    });
    return steps;
  }

  // Router 1: home gateway (optional NAT).
  if (ttl - 1 === 0) {
    add({ where: 'Home router', title: 'TTL expired', text: ttlExpired('the home router', NET.client), frame: frame(sent, { ttl: 0 }), failed: true });
    return steps;
  }
  const afterHome = frame(sent, {
    srcMac: MAC.homeWan, dstMac: MAC.isp, ttl: ttl - 1,
    ...(nat ? { srcIp: NET.homePublic, srcPort: 40001 } : {}),
  });
  add({
    where: 'Home router',
    title: nat ? 'Route and translate (NAT)' : 'Route',
    text: `The router removes the old Ethernet header, decrements the TTL to ${ttl - 1}, looks up ${dest} in its routing table (default route via ${NET.isp}) and builds a new frame with new MAC addresses.` +
      (nat ? ` NAT also rewrites the private source ${NET.client} to the public ${NET.homePublic} and remembers the mapping so replies can find their way back.` : ' Without NAT the private source address would leak onto the internet and replies could not return.'),
    frame: afterHome,
  });

  // Router 2: ISP edge.
  if (afterHome.ttl - 1 === 0) {
    add({ where: 'ISP router', title: 'TTL expired', text: ttlExpired('the ISP router', afterHome.srcIp), frame: frame(afterHome, { ttl: 0 }), failed: true });
    return steps;
  }
  const afterIsp = frame(afterHome, { srcMac: MAC.ispOut, dstMac: MAC.server, ttl: afterHome.ttl - 1 });
  add({
    where: 'ISP router',
    title: 'Route',
    text: `Another router, another new Ethernet header and one less TTL (${afterIsp.ttl}). The IP addresses ${nat ? 'and port ' : ''}stay the same end to end.`,
    frame: afterIsp,
  });

  add({
    where: 'Web server',
    title: 'Delivered',
    text: `The server receives the packet with TTL ${afterIsp.ttl}, and sees the request coming from ${afterIsp.srcIp}${nat ? ', the router’s public address, not your private one' : ''}. The reply follows the return path in reverse, using the NAT mapping where there is one.`,
    frame: frame(afterIsp),
    delivered: true,
  });
  return steps;
}

function ttlExpired(who, source) {
  return `The TTL reached 0 at ${who}, so the packet is discarded and an ICMP "Time Exceeded" message goes back to ${source}. This is exactly how traceroute discovers each hop: it sends probes with TTL 1, 2, 3 and so on.`;
}
