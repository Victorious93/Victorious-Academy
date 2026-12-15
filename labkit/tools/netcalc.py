#!/usr/bin/env python3
"""Offline networking arithmetic using Python standard-library address semantics."""
import argparse
import ipaddress
import json


def subnet(value):
    interface = ipaddress.ip_interface(value)
    network = interface.network
    out = {'address': str(interface.ip), 'network': str(network),
           'prefix': network.prefixlen, 'total_addresses': network.num_addresses,
           'mask': str(network.netmask)}
    if network.version == 4:
        out['broadcast'] = str(network.broadcast_address)
        out['usable_addresses'] = (network.num_addresses if network.prefixlen >= 31
                                   else network.num_addresses - 2)
        hosts = network.hosts()
        out['first_usable'] = str(next(iter(hosts)))
        out['last_usable'] = str(network[-1] if network.prefixlen >= 31 else network[-2])
        out['note'] = '/31 usability assumes a supported point-to-point use.'
    else:
        out['note'] = 'IPv6 has no broadcast; address reservation rules differ from IPv4.'
    return out


def lookup(address, routes):
    target = ipaddress.ip_address(address)
    matches = []
    for value in routes:
        prefix, hop = value.split('=', 1)
        network = ipaddress.ip_network(prefix, strict=True)
        if target.version == network.version and target in network:
            matches.append((network.prefixlen, str(network), hop))
    matches.sort(key=lambda item: item[0], reverse=True)
    return {'destination': str(target), 'match': matches[0] if matches else None,
            'note': 'Educational longest-prefix lookup; no policy routing or metrics modeled.'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    s = p.add_subparsers(dest='action', required=True)
    a = s.add_parser('subnet'); a.add_argument('cidr')
    a = s.add_parser('overlap'); a.add_argument('networks', nargs='+')
    a = s.add_parser('lookup'); a.add_argument('address'); a.add_argument('routes', nargs='+')
    a = s.add_parser('transfer'); a.add_argument('megabytes', type=float); a.add_argument('megabits_per_second', type=float)
    a = s.add_parser('bdp'); a.add_argument('megabits_per_second', type=float); a.add_argument('rtt_ms', type=float)
    a = s.add_parser('iq'); a.add_argument('msps', type=float); a.add_argument('seconds', type=float)
    a = p.parse_args()
    try:
        if a.action == 'subnet':
            result = subnet(a.cidr)
        elif a.action == 'lookup':
            result = lookup(a.address, a.routes)
        elif a.action == 'overlap':
            nets = [ipaddress.ip_network(v, strict=True) for v in a.networks]
            result = {'overlaps': [[str(x), str(y)] for i, x in enumerate(nets)
                                   for y in nets[i + 1:]
                                   if x.version == y.version and x.overlaps(y)]}
        elif a.action == 'transfer':
            if a.megabytes < 0 or a.megabits_per_second <= 0:
                raise ValueError('Use nonnegative decimal MB and positive Mb/s.')
            result = {'ideal_seconds': a.megabytes * 8 / a.megabits_per_second,
                      'assumption': 'decimal units, constant useful rate, no setup time'}
        elif a.action == 'bdp':
            if a.megabits_per_second < 0 or a.rtt_ms < 0:
                raise ValueError('Rate and RTT must be nonnegative.')
            result = {'bytes_in_flight': a.megabits_per_second * 1e6 * a.rtt_ms / 1000 / 8}
        else:
            if a.msps <= 0 or a.seconds < 0:
                raise ValueError('Use positive sample rate and nonnegative duration.')
            result = {'raw_bytes': a.msps * 1e6 * a.seconds * 2,
                      'format': 'signed 8-bit I plus signed 8-bit Q'}
        print(json.dumps(result, indent=2))
    except (ValueError, TypeError) as exc:
        p.error(str(exc))


if __name__ == '__main__':
    main()
