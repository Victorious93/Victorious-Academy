import { ipText, ipv4 } from './core.mjs';

export const MAX_REPORT_BYTES = 2 * 1024 * 1024;
const MAX_PORT_ROWS = 10_000;
const PORT_STATES = new Set(['open', 'closed', 'filtered', 'unfiltered', 'open|filtered', 'closed|filtered']);
const TRANSPORTS = new Set(['tcp', 'udp', 'sctp']);

function children(node, name) {
  return Array.from(node.children).filter(child => child.localName === name && !child.namespaceURI);
}

function portAddress(host) {
  const addresses = new Set();
  for (const address of children(host, 'address')) {
    const value = address.getAttribute('addr') ?? '';
    const family = address.getAttribute('addrtype');
    if (family === 'ipv4') {
      addresses.add(ipText(ipv4(value)));
    } else if (family === 'ipv6') {
      const [ip, zone, extra] = value.split('%');
      if (!/^[\da-f:.]+$/i.test(ip) || !ip.includes(':') || extra !== undefined ||
          (zone !== undefined && !/^[\w.-]{1,32}$/.test(zone))) {
        throw new Error('A host has an invalid IPv6 address.');
      }
      let canonical;
      try {
        canonical = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
      } catch {
        throw new Error('A host has an invalid IPv6 address.');
      }
      addresses.add(zone === undefined ? canonical : `${canonical}%${zone}`);
    }
  }
  if (addresses.size !== 1) throw new Error('Each host with port results must have one distinct IP address.');
  return addresses.values().next().value;
}

function wholeNumber(value, max) {
  if (value === null || !/^\d{1,5}$/.test(value) || Number(value) > max) {
    throw new Error('A port number or grouped count is out of range.');
  }
  return Number(value);
}

export function readNmapReport(text) {
  if (text.length > MAX_REPORT_BYTES || new TextEncoder().encode(text).length > MAX_REPORT_BYTES) {
    throw new Error('Use an XML report of 2 MiB or less.');
  }
  if (!text.trim()) throw new Error('Choose a file or paste its XML.');

  // Drop Nmap's optional stylesheet reference and plain prolog marker before parsing.
  const xml = text.trim()
    .replace(/<\?xml-stylesheet[ \t\r\n]+[^<>]*\?>/g, '')
    .replace(/^((?:<\?xml[ \t\r\n]+[^<>]*\?>[ \t\r\n]*)?)<!DOCTYPE[ \t\r\n]+nmaprun[ \t\r\n]*>/, '$1');
  if (/<![ \t\r\n]*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b/i.test(xml)) {
    throw new Error('Use a plain Nmap XML report with no custom declarations.');
  }
  const root = new DOMParser().parseFromString(xml, 'application/xml').documentElement;
  if (root.localName === 'parsererror' || root.getElementsByTagName('parsererror').length) {
    throw new Error('The XML is incomplete or malformed.');
  }
  if (root.localName !== 'nmaprun' || root.namespaceURI || root.getAttribute('scanner') !== 'nmap') {
    throw new Error('Choose an Nmap XML report.');
  }

  const scanInfo = children(root, 'scaninfo');
  if (scanInfo.some(scan => scan.getAttribute('protocol') === 'ip')) {
    throw new Error('Use a TCP, UDP, or SCTP port report.');
  }
  const ports = new Map();
  const grouped = new Map();
  let rowCount = 0;
  for (const host of children(root, 'host')) {
    for (const portList of children(host, 'ports')) {
      const explicit = children(portList, 'port');
      const summaries = children(portList, 'extraports');
      if (!explicit.length && !summaries.length) continue;
      rowCount += explicit.length;
      if (rowCount > MAX_PORT_ROWS) throw new Error('Use an XML report with at most 10,000 explicit port rows.');
      const address = portAddress(host);
      for (const row of explicit) {
        const protocol = row.getAttribute('protocol');
        const port = wholeNumber(row.getAttribute('portid'), 65535);
        const state = children(row, 'state')[0]?.getAttribute('state');
        if (!TRANSPORTS.has(protocol) || !PORT_STATES.has(state)) {
          throw new Error('A port row has an invalid transport or state.');
        }
        const key = `${address}/${protocol}/${port}`;
        const existing = ports.get(key);
        if (existing && existing.state !== state) throw new Error('The same endpoint has conflicting states.');
        ports.set(key, { address, protocol, port, state });
      }
      for (const summary of summaries) {
        const state = summary.getAttribute('state');
        if (!PORT_STATES.has(state)) throw new Error('A grouped port summary has an invalid state.');
        const count = wholeNumber(summary.getAttribute('count'), 65536);
        grouped.set(state, (grouped.get(state) ?? 0) + count);
      }
    }
  }
  const declaredScope = scanInfo.map(scan => ['type', 'protocol', 'services'].map(attribute => scan.getAttribute(attribute)));
  const scope = declaredScope.length && declaredScope.every(scan => scan.every(Boolean))
    ? declaredScope.map(scan => JSON.stringify(scan)).sort().join('\n')
    : null;
  return { ports, grouped, scope };
}

export const CHANGE_LABELS = {
  changed: 'Changed',
  'baseline-only': 'Baseline only',
  'follow-up-only': 'Follow-up only',
  unchanged: 'Unchanged',
};

export function compareNmapReports(baseline, followUp) {
  const keys = new Set([...baseline.ports.keys(), ...followUp.ports.keys()]);
  const counts = { changed: 0, 'baseline-only': 0, 'follow-up-only': 0, unchanged: 0 };
  const rows = [];
  for (const key of keys) {
    const before = baseline.ports.get(key);
    const after = followUp.ports.get(key);
    let change;
    if (!after) change = 'baseline-only';
    else if (!before) change = 'follow-up-only';
    else change = before.state === after.state ? 'unchanged' : 'changed';
    counts[change]++;
    const { address, protocol, port } = before ?? after;
    rows.push({ address, protocol, port, before: before?.state, after: after?.state, change });
  }
  rows.sort((a, b) => a.address.localeCompare(b.address) || a.protocol.localeCompare(b.protocol) || a.port - b.port);
  return { rows, counts };
}
