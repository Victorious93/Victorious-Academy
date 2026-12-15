#!/usr/bin/env python3
"""Owned, isolated namespace course labs. No host routing changes.

Scenarios (choose one with --scenario; only one runs at a time):
  routed  client, router and server namespaces (the original lab, the default)
  switch  one Linux bridge and three hosts: MAC learning and flooding (lesson 13)
  vlan    the switch scenario with VLAN filtering: A and B in VLAN 10, C in VLAN 20 (lesson 14)
  stp     three bridges in a triangle with spanning tree on, plus two hosts (lesson 15)
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys

STATE = Path('/run/victorious-academy-netlab')
OWNER = 'victorious-academy-v1'
NAMES = ('vn-client', 'vn-router', 'vn-server')
LINKS = ('vn-ca', 'vn-ra', 'vn-rb', 'vn-sa')
SWITCH_NAMES = ('vn-sw', 'vn-ha', 'vn-hb', 'vn-hc')
SWITCH_LINKS = ('vn-ea', 'vn-pa', 'vn-eb', 'vn-pb', 'vn-ec', 'vn-pc')
STP_NAMES = ('vn-s1', 'vn-s2', 'vn-s3', 'vn-h1', 'vn-h3')
STP_LINKS = ('vn-s12', 'vn-s21', 'vn-s23', 'vn-s32', 'vn-s13', 'vn-s31', 'vn-h1', 'vn-s1h', 'vn-h3', 'vn-s3h')
SCENARIOS = {
    'routed': (NAMES, LINKS),
    'switch': (SWITCH_NAMES, SWITCH_LINKS),
    'vlan': (SWITCH_NAMES, SWITCH_LINKS),
    'stp': (STP_NAMES, STP_LINKS),
}
HOSTS = (('a', 1), ('b', 2), ('c', 3))  # switch hosts: 02:00:00:00:09:0N and 10.9.0.N/24


def run(*args, check=True):
    return subprocess.run(list(args), check=check, text=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def inside(ns, *args, check=True):
    return run('ip', 'netns', 'exec', ns, *args, check=check)


def root():
    if os.geteuid() != 0:
        raise RuntimeError('Run this operation as root inside a disposable Linux VM. '
                           'Use plan for the unprivileged topology description.')
    if not shutil.which('ip'):
        raise RuntimeError('Install iproute2 first.')


def save(state):
    temp = STATE / 'state.tmp'
    temp.write_text(json.dumps(state))
    temp.replace(STATE / 'state.json')


def cleanup(state):
    # Only namespaces recorded after successful creation by this setup are owned.
    names, links = SCENARIOS.get(state.get('scenario', 'routed'), (NAMES, LINKS))
    for ns in reversed(state['namespaces']):
        if ns not in names:
            raise RuntimeError('Invalid namespace in ownership record.')
        pids = run('ip', 'netns', 'pids', ns, check=False).stdout.split()
        for value in pids:
            if value.isdigit():
                try:
                    os.kill(int(value), signal.SIGTERM)
                except ProcessLookupError:
                    pass
        run('ip', 'netns', 'del', ns, check=False)
    for link in state.get('links', []):
        if link in links:
            run('ip', 'link', 'del', link, check=False)
    shutil.rmtree(STATE)


def reserve(scenario):
    names, links = SCENARIOS[scenario]
    existing = {line.split()[0] for line in run('ip', 'netns', 'list').stdout.splitlines()}
    if existing.intersection(names):
        raise RuntimeError('A course namespace name already exists. Refusing to take ownership.')
    for link in links:
        if run('ip', 'link', 'show', link, check=False).returncode == 0:
            raise RuntimeError('A course temporary interface name already exists.')
    STATE.mkdir(mode=0o700)  # Exclusive reservation; an existing directory is an error.
    state = {'owner': OWNER, 'scenario': scenario, 'namespaces': [], 'links': []}
    save(state)
    return state


def add_namespaces(state, names):
    for ns in names:
        run('ip', 'netns', 'add', ns)
        state['namespaces'].append(ns)
        save(state)
        inside(ns, 'ip', 'link', 'set', 'lo', 'up')


def veth(state, left, right):
    run('ip', 'link', 'add', left, 'type', 'veth', 'peer', 'name', right)
    state['links'].extend([left, right])
    save(state)


def move(link, ns, new):
    run('ip', 'link', 'set', link, 'netns', ns)
    inside(ns, 'ip', 'link', 'set', link, 'name', new)


def build_routed(state):
    add_namespaces(state, NAMES)
    for left, right in (('vn-ca', 'vn-ra'), ('vn-rb', 'vn-sa')):
        veth(state, left, right)
    for link, ns, new in (
        ('vn-ca', 'vn-client', 'eth0'), ('vn-ra', 'vn-router', 'lan0'),
        ('vn-rb', 'vn-router', 'lan1'), ('vn-sa', 'vn-server', 'eth0')):
        move(link, ns, new)
    for ns, dev, v4, v6 in (
        ('vn-client', 'eth0', '10.10.0.10/24', '2001:db8:10::10/64'),
        ('vn-router', 'lan0', '10.10.0.1/24', '2001:db8:10::1/64'),
        ('vn-router', 'lan1', '10.20.0.1/24', '2001:db8:20::1/64'),
        ('vn-server', 'eth0', '10.20.0.10/24', '2001:db8:20::10/64')):
        inside(ns, 'ip', 'address', 'add', v4, 'dev', dev)
        inside(ns, 'ip', '-6', 'address', 'add', v6, 'dev', dev, 'nodad')
        inside(ns, 'ip', 'link', 'set', dev, 'up')
    inside('vn-router', 'sysctl', '-qw', 'net.ipv4.ip_forward=1')
    inside('vn-router', 'sysctl', '-qw', 'net.ipv6.conf.all.forwarding=1')
    for ns, gw4, gw6 in (
        ('vn-client', '10.10.0.1', '2001:db8:10::1'),
        ('vn-server', '10.20.0.1', '2001:db8:20::1')):
        inside(ns, 'ip', 'route', 'add', 'default', 'via', gw4)
        inside(ns, 'ip', '-6', 'route', 'add', 'default', 'via', gw6)
    print('Created isolated IPv4/IPv6 client-router-server lab. No internet uplink.')


def build_switch(state, vlans):
    add_namespaces(state, SWITCH_NAMES)
    inside('vn-sw', 'ip', 'link', 'add', 'br0', 'type', 'bridge')
    for host, n in HOSTS:
        veth(state, 'vn-e' + host, 'vn-p' + host)
        move('vn-e' + host, 'vn-h' + host, 'eth0')
        move('vn-p' + host, 'vn-sw', 'p' + host)
        inside('vn-h' + host, 'ip', 'link', 'set', 'eth0', 'address', '02:00:00:00:09:0%d' % n)
        inside('vn-h' + host, 'ip', 'address', 'add', '10.9.0.%d/24' % n, 'dev', 'eth0')
        inside('vn-h' + host, 'ip', 'link', 'set', 'eth0', 'up')
        inside('vn-sw', 'ip', 'link', 'set', 'p' + host, 'master', 'br0', 'up')
    if vlans:
        # Needs kernel support for bridge VLAN filtering; without it this step fails and the lab is removed.
        inside('vn-sw', 'ip', 'link', 'set', 'br0', 'type', 'bridge', 'vlan_filtering', '1')
        for host, vid in (('a', '10'), ('b', '10'), ('c', '20')):
            inside('vn-sw', 'bridge', 'vlan', 'del', 'vid', '1', 'dev', 'p' + host)
            inside('vn-sw', 'bridge', 'vlan', 'add', 'vid', vid, 'dev', 'p' + host, 'pvid', 'untagged')
    inside('vn-sw', 'ip', 'link', 'set', 'br0', 'up')
    print('Created an isolated bridge with hosts A, B and C (10.9.0.1-3/24)%s. No internet uplink.'
          % ('; A and B in VLAN 10, C in VLAN 20' if vlans else ''))


def build_stp(state):
    add_namespaces(state, STP_NAMES)
    for s in ('vn-s1', 'vn-s2', 'vn-s3'):
        inside(s, 'ip', 'link', 'add', 'br0', 'type', 'bridge', 'stp_state', '1')
        inside(s, 'ip', 'link', 'set', 'br0', 'up')
    for a, b in (('1', '2'), ('2', '3'), ('1', '3')):
        left, right = 'vn-s' + a + b, 'vn-s' + b + a
        veth(state, left, right)
        move(left, 'vn-s' + a, 's' + a + b)
        move(right, 'vn-s' + b, 's' + b + a)
        inside('vn-s' + a, 'ip', 'link', 'set', 's' + a + b, 'master', 'br0', 'up')
        inside('vn-s' + b, 'ip', 'link', 'set', 's' + b + a, 'master', 'br0', 'up')
    for n in ('1', '3'):
        veth(state, 'vn-h' + n, 'vn-s' + n + 'h')
        move('vn-h' + n, 'vn-h' + n, 'eth0')
        move('vn-s' + n + 'h', 'vn-s' + n, 's' + n + 'h')
        inside('vn-s' + n, 'ip', 'link', 'set', 's' + n + 'h', 'master', 'br0', 'up')
        inside('vn-h' + n, 'ip', 'address', 'add', '10.9.1.%s/24' % n, 'dev', 'eth0')
        inside('vn-h' + n, 'ip', 'link', 'set', 'eth0', 'up')
    print('Created three bridges in a triangle with spanning tree on, plus hosts 10.9.1.1 and 10.9.1.3. '
          'Ports need about 30 seconds (two forward delays) before they forward.')


def up(scenario):
    root()
    state = reserve(scenario)
    try:
        if scenario == 'routed':
            build_routed(state)
        elif scenario in ('switch', 'vlan'):
            build_switch(state, scenario == 'vlan')
        else:
            build_stp(state)
    except BaseException:
        cleanup(state)
        raise


def owned():
    root()
    if not STATE.exists() or STATE.stat().st_uid != 0:
        raise RuntimeError('No root-owned course ownership record. Refusing mutation.')
    state = json.loads((STATE / 'state.json').read_text())
    if state.get('owner') != OWNER:
        raise RuntimeError('Invalid ownership record.')
    scenario = state.setdefault('scenario', 'routed')
    if scenario not in SCENARIOS:
        raise RuntimeError('Invalid scenario in ownership record.')
    if any(ns not in SCENARIOS[scenario][0] for ns in state.get('namespaces', [])):
        raise RuntimeError('Invalid namespace names.')
    return state


def plan(scenario):
    if scenario == 'routed':
        return {'client': '10.10.0.10/24', 'router': ['10.10.0.1/24', '10.20.0.1/24'],
                'server': '10.20.0.10/24', 'IPv6': ['2001:db8:10::/64', '2001:db8:20::/64'],
                'namespaces': NAMES, 'host_route_changes': False}
    if scenario in ('switch', 'vlan'):
        hosts = {'vn-h%s' % h: {'mac': '02:00:00:00:09:0%d' % n, 'ipv4': '10.9.0.%d/24' % n,
                                'bridge_port': 'p' + h} for h, n in HOSTS}
        result = {'scenario': scenario, 'bridge': 'br0 in vn-sw', 'hosts': hosts,
                  'namespaces': SWITCH_NAMES, 'host_route_changes': False}
        if scenario == 'vlan':
            result['vlans'] = {'10': ['pa', 'pb'], '20': ['pc']}
            result['needs'] = 'kernel support for bridge VLAN filtering'
        return result
    return {'scenario': 'stp', 'bridges': {'vn-s1': ['s12', 's13', 's1h'], 'vn-s2': ['s21', 's23'],
                                           'vn-s3': ['s31', 's32', 's3h']},
            'hosts': {'vn-h1': '10.9.1.1/24', 'vn-h3': '10.9.1.3/24'}, 'stp_state': 1,
            'namespaces': STP_NAMES, 'host_route_changes': False}


def status(state):
    scenario = state['scenario']
    if scenario == 'routed':
        for ns in NAMES:
            print(ns)
            print(inside(ns, 'ip', '-br', 'address').stdout, end='')
            print(inside(ns, 'ip', 'route').stdout, end='')
    elif scenario in ('switch', 'vlan'):
        print(inside('vn-sw', 'bridge', 'fdb', 'show', 'br', 'br0').stdout, end='')
        if scenario == 'vlan':
            print(inside('vn-sw', 'bridge', 'vlan', 'show').stdout, end='')
    else:
        for s in ('vn-s1', 'vn-s2', 'vn-s3'):
            print(s)
            print(inside(s, 'bridge', 'link', 'show').stdout, end='')


def ping(ns, *args):
    result = inside(ns, 'ping', *args, check=False)
    print(result.stdout, end='')
    return result.returncode == 0


def test(state):
    scenario = state['scenario']
    if scenario == 'routed':
        for family, target in (('-4', '10.20.0.10'), ('-6', '2001:db8:20::10')):
            print(inside('vn-client', 'ping', family, '-c', '2', '-W', '2', target).stdout)
    elif scenario in ('switch', 'vlan'):
        same = ping('vn-ha', '-c', '2', '-W', '2', '10.9.0.2')
        other = ping('vn-ha', '-c', '2', '-W', '2', '10.9.0.3')
        print('A to B: %s. A to C: %s.' % ('replies' if same else 'no replies', 'replies' if other else 'no replies'))
        if scenario == 'vlan':
            print('Expected: A to B replies (VLAN 10); A to C no replies (C is in VLAN 20).')
    else:
        status(state)
        ping('vn-h1', '-c', '2', '-W', '2', '10.9.1.3')


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('action', choices=['plan', 'up', 'status', 'test', 'server', 'down'])
    parser.add_argument('--scenario', choices=sorted(SCENARIOS), default='routed',
                        help='topology for plan and up (default: routed)')
    args = parser.parse_args()
    if args.action == 'plan':
        print(json.dumps(plan(args.scenario), indent=2))
    elif args.action == 'up':
        up(args.scenario)
    elif args.action == 'down':
        state = owned()
        cleanup(state)
        print('Removed owned course namespaces and their processes.')
    elif args.action == 'status':
        status(owned())
    elif args.action == 'test':
        test(owned())
    elif args.action == 'server':
        state = owned()
        if state['scenario'] != 'routed':
            raise RuntimeError('The teaching service runs in the routed scenario only.')
        path = Path(__file__).with_name('local_service.py').resolve()
        os.execvp('ip', ['ip', 'netns', 'exec', 'vn-server', sys.executable,
                       str(path), '--host', '10.20.0.10', '--port', '8080'])


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, OSError, subprocess.CalledProcessError) as exc:
        print('Lab operation failed: ' + str(exc), file=sys.stderr)
        if isinstance(exc, subprocess.CalledProcessError):
            print(exc.stderr, file=sys.stderr)
        sys.exit(1)
