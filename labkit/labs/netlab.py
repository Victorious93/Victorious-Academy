#!/usr/bin/env python3
"""Owned, isolated namespace course labs. No host routing changes.

Scenarios (choose one with --scenario; only one runs at a time):
  routed  client, router and server namespaces (the original lab, the default)
  switch  one Linux bridge and three hosts: MAC learning and flooding (lesson 13)
  vlan    the switch scenario with VLAN filtering: A and B in VLAN 10, C in VLAN 20 (lesson 14)
  stp     three bridges in a triangle with spanning tree on, plus two hosts (lesson 15)
  nat     two inside clients behind a masquerading nftables router, plus an outside host (lesson 22)
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
import time

STATE = Path('/run/victorious-academy-netlab')
OWNER = 'victorious-academy-v1'
NAMES = ('vn-client', 'vn-router', 'vn-server')
LINKS = ('vn-ca', 'vn-ra', 'vn-rb', 'vn-sa')
SWITCH_NAMES = ('vn-sw', 'vn-ha', 'vn-hb', 'vn-hc')
SWITCH_LINKS = ('vn-ea', 'vn-pa', 'vn-eb', 'vn-pb', 'vn-ec', 'vn-pc')
STP_NAMES = ('vn-s1', 'vn-s2', 'vn-s3', 'vn-h1', 'vn-h3')
STP_LINKS = ('vn-s12', 'vn-s21', 'vn-s23', 'vn-s32', 'vn-s13', 'vn-s31', 'vn-h1', 'vn-s1h', 'vn-h3', 'vn-s3h')
NAT_NAMES = ('vn-c1', 'vn-c2', 'vn-nat', 'vn-out')
NAT_LINKS = ('vn-c1e', 'vn-l1', 'vn-c2e', 'vn-l2', 'vn-wan', 'vn-oe')
# Inside 10.30.0.0/24 (private, RFC 1918); outside 198.51.100.0/24 (TEST-NET-2, documentation only).
NAT_RULES = '''table ip vnlab {
  chain prerouting { type nat hook prerouting priority dstnat; }
  chain postrouting { type nat hook postrouting priority srcnat; oifname "wan0" masquerade; }
  chain forward { type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "br-lan" oifname "wan0" accept
  }
}
'''
SCENARIOS = {
    'routed': (NAMES, LINKS),
    'switch': (SWITCH_NAMES, SWITCH_LINKS),
    'vlan': (SWITCH_NAMES, SWITCH_LINKS),
    'stp': (STP_NAMES, STP_LINKS),
    'nat': (NAT_NAMES, NAT_LINKS),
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


def nft_path():
    for path in (shutil.which('nft'), '/usr/sbin/nft', '/sbin/nft'):
        if path and os.path.exists(path):
            return path
    raise RuntimeError('The nat scenario needs nftables (the nft command). Install it first.')


def build_nat(state):
    nft = nft_path()
    add_namespaces(state, NAT_NAMES)
    inside('vn-nat', 'ip', 'link', 'add', 'br-lan', 'type', 'bridge')
    inside('vn-nat', 'ip', 'address', 'add', '10.30.0.1/24', 'dev', 'br-lan')
    inside('vn-nat', 'ip', 'link', 'set', 'br-lan', 'up')
    for n in ('1', '2'):
        veth(state, 'vn-c%se' % n, 'vn-l' + n)
        move('vn-c%se' % n, 'vn-c' + n, 'eth0')
        move('vn-l' + n, 'vn-nat', 'lan' + n)
        inside('vn-nat', 'ip', 'link', 'set', 'lan' + n, 'master', 'br-lan', 'up')
        inside('vn-c' + n, 'ip', 'address', 'add', '10.30.0.1%s/24' % n, 'dev', 'eth0')
        inside('vn-c' + n, 'ip', 'link', 'set', 'eth0', 'up')
        inside('vn-c' + n, 'ip', 'route', 'add', 'default', 'via', '10.30.0.1')
    veth(state, 'vn-wan', 'vn-oe')
    move('vn-wan', 'vn-nat', 'wan0')
    move('vn-oe', 'vn-out', 'eth0')
    inside('vn-nat', 'ip', 'address', 'add', '198.51.100.1/24', 'dev', 'wan0')
    inside('vn-nat', 'ip', 'link', 'set', 'wan0', 'up')
    inside('vn-out', 'ip', 'address', 'add', '198.51.100.20/24', 'dev', 'eth0')
    inside('vn-out', 'ip', 'link', 'set', 'eth0', 'up')
    inside('vn-nat', 'sysctl', '-qw', 'net.ipv4.ip_forward=1')
    rules = subprocess.run(['ip', 'netns', 'exec', 'vn-nat', nft, '-f', '-'], input=NAT_RULES, text=True,
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if rules.returncode != 0:
        raise RuntimeError('nft could not load the lab ruleset: ' + rules.stderr.strip())
    print('Created clients 10.30.0.11 and 10.30.0.12 behind router vn-nat (inside 10.30.0.1, outside 198.51.100.1) '
          'and outside host 198.51.100.20. The router masquerades inside traffic and drops unsolicited inbound '
          'connections. No internet uplink.')


def up(scenario):
    root()
    state = reserve(scenario)
    try:
        if scenario == 'routed':
            build_routed(state)
        elif scenario in ('switch', 'vlan'):
            build_switch(state, scenario == 'vlan')
        elif scenario == 'nat':
            build_nat(state)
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
    if scenario == 'nat':
        return {'scenario': 'nat', 'inside': {'vn-c1': '10.30.0.11/24', 'vn-c2': '10.30.0.12/24'},
                'router': {'vn-nat': ['br-lan 10.30.0.1/24', 'wan0 198.51.100.1/24']},
                'outside': {'vn-out': '198.51.100.20/24'}, 'nftables': 'masquerade on wan0; forward policy drop',
                'namespaces': NAT_NAMES, 'host_route_changes': False}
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
    elif scenario == 'nat':
        print(inside('vn-nat', nft_path(), 'list', 'ruleset').stdout, end='')
        print('Connection tracking (original tuple, then the reply tuple after translation):')
        print(inside('vn-nat', 'cat', '/proc/net/nf_conntrack', check=False).stdout, end='')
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
    elif scenario == 'nat':
        nat_test()
    else:
        status(state)
        ping('vn-h1', '-c', '2', '-W', '2', '10.9.1.3')


CONNECT = '''import socket, sys
s = socket.socket()
s.settimeout(5)
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(('', int(sys.argv[2])))
try:
    s.connect((sys.argv[1], 8080))
    s.sendall(b'HEAD / HTTP/1.0\\r\\n\\r\\n')
    print(s.recv(64).split(b'\\r\\n')[0].decode())
except OSError as exc:
    print('failed: %s' % exc)
'''


def connect(ns, target, port):
    return inside(ns, sys.executable, '-c', CONNECT, target, str(port), check=False).stdout.strip()


def nat_test():
    # An empty directory, so the outside web server has nothing to serve but a listing of nothing.
    with tempfile.TemporaryDirectory() as empty:
        server = subprocess.Popen(['ip', 'netns', 'exec', 'vn-out', sys.executable, '-m', 'http.server', '8080',
                                   '--bind', '198.51.100.20', '--directory', empty],
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            time.sleep(1.5)
            port = 45000 + int(time.time()) % 1000  # both clients use the same source port
            for ns, addr in (('vn-c1', '10.30.0.11'), ('vn-c2', '10.30.0.12')):
                print('%s:%d to 198.51.100.20:8080: %s' % (addr, port, connect(ns, '198.51.100.20', port)))
            table = inside('vn-nat', 'cat', '/proc/net/nf_conntrack', check=False).stdout
            for line in table.splitlines():
                f = line.split()
                if 'dport=8080' not in f or 'sport=%d' % port not in f:
                    continue
                src = [x[4:] for x in f if x.startswith('src=')]
                dport = [x[6:] for x in f if x.startswith('dport=')]
                print('NAT: inside %s:%d is seen outside as %s:%s' % (src[0], port, '198.51.100.1', dport[1]))
            print('Unsolicited inbound from the outside host to 198.51.100.1:8080: %s'
                  % connect('vn-out', '198.51.100.1', 46000 + int(time.time()) % 1000))
        finally:
            server.terminate()
            server.wait()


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
