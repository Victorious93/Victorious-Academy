#!/usr/bin/env python3
"""Write the synthetic DHCPv4 teaching capture labs/data/synthetic-dhcp.pcap and its JSON description.

Constructed packets, not recorded traffic: documentation addresses (RFC 5737, 192.0.2.0/24) and locally
administered MAC addresses (first octet 02). Standard library only. The output is byte-for-byte reproducible.
Option codes follow RFC 2132; the T1 and T2 values are the RFC 2131 defaults (0.5 and 0.875 of the lease).
"""
import json
from pathlib import Path
import struct

HERE = Path(__file__).resolve().parent
PCAP = HERE / 'data' / 'synthetic-dhcp.pcap'
META = HERE / 'data' / 'synthetic-dhcp.json'

CLIENT_MAC = bytes.fromhex('020000000710')
SERVER_MAC = bytes.fromhex('020000000701')
BROADCAST_MAC = b'\xff' * 6
SERVER_IP, OFFERED_IP, DNS_IP = '192.0.2.1', '192.0.2.100', '192.0.2.53'
ZERO_IP, BROADCAST_IP = '0.0.0.0', '255.255.255.255'
LEASE = 86400
T1, T2 = LEASE // 2, LEASE * 7 // 8          # 43200 and 75600 seconds
XID = 0x56A1C0DE                              # initial lease
RENEW_XID = 0x56A1C0DF                        # a new transaction for the renewal
START = 1767225600                            # 2026-01-01 00:00:00 UTC, a fixed teaching timestamp
NAMES = {1: 'DHCPDISCOVER', 2: 'DHCPOFFER', 3: 'DHCPREQUEST', 5: 'DHCPACK'}


def ip(text):
    return bytes(int(part) for part in text.split('.'))


def checksum(data):
    if len(data) % 2:
        data += b'\0'
    total = sum(struct.unpack('!%dH' % (len(data) // 2), data))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return (~total) & 0xFFFF


def option(code, value):
    return bytes([code, len(value)]) + value


def bootp(op, msg_type, ciaddr=ZERO_IP, yiaddr=ZERO_IP, broadcast=True, extra=(), xid=XID):
    body = struct.pack('!BBBBIHH', op, 1, 6, 0, xid, 0, 0x8000 if broadcast else 0)
    body += ip(ciaddr) + ip(yiaddr) + ip(ZERO_IP) + ip(ZERO_IP)
    body += CLIENT_MAC + b'\0' * 10 + b'\0' * 64 + b'\0' * 128
    body += bytes([99, 130, 83, 99])                     # magic cookie
    body += option(53, bytes([msg_type]))
    for code, value in extra:
        body += option(code, value)
    body += b'\xff'
    return body + b'\0' * max(0, 300 - len(body))       # BOOTP messages are padded to 300 octets


def frame(src_mac, dst_mac, src_ip, dst_ip, sport, dport, payload):
    udp_len = 8 + len(payload)
    pseudo = ip(src_ip) + ip(dst_ip) + struct.pack('!BBH', 0, 17, udp_len)
    udp = struct.pack('!HHHH', sport, dport, udp_len, 0) + payload
    udp = udp[:6] + struct.pack('!H', checksum(pseudo + udp) or 0xFFFF) + udp[8:]
    header = struct.pack('!BBHHHBBH4s4s', 0x45, 0, 20 + udp_len, 0, 0, 64, 17, 0, ip(src_ip), ip(dst_ip))
    header = header[:10] + struct.pack('!H', checksum(header)) + header[12:]
    return dst_mac + src_mac + b'\x08\x00' + header + udp


def server_options():
    return ((54, ip(SERVER_IP)), (51, struct.pack('!I', LEASE)), (58, struct.pack('!I', T1)),
            (59, struct.pack('!I', T2)), (1, ip('255.255.255.0')), (3, ip(SERVER_IP)), (6, ip(DNS_IP)))


def build():
    wanted = (55, bytes([1, 3, 6, 51, 58, 59]))
    return [
        (0.0, 'client to all', 1, frame(CLIENT_MAC, BROADCAST_MAC, ZERO_IP, BROADCAST_IP, 68, 67,
                                         bootp(1, 1, extra=(wanted,)))),
        (0.002, 'server to all', 2, frame(SERVER_MAC, BROADCAST_MAC, SERVER_IP, BROADCAST_IP, 67, 68,
                                           bootp(2, 2, yiaddr=OFFERED_IP, extra=server_options()))),
        (0.004, 'client to all', 3, frame(CLIENT_MAC, BROADCAST_MAC, ZERO_IP, BROADCAST_IP, 68, 67,
                                           bootp(1, 3, extra=((50, ip(OFFERED_IP)), (54, ip(SERVER_IP)), wanted)))),
        (0.006, 'server to all', 5, frame(SERVER_MAC, BROADCAST_MAC, SERVER_IP, BROADCAST_IP, 67, 68,
                                           bootp(2, 5, yiaddr=OFFERED_IP, extra=server_options()))),
        # Renewal at T1: unicast to the leasing server, ciaddr filled, no server identifier (RFC 2131 4.3.2).
        (T1 + 0.0, 'client to server', 3, frame(CLIENT_MAC, SERVER_MAC, OFFERED_IP, SERVER_IP, 68, 67,
                                                 bootp(1, 3, ciaddr=OFFERED_IP, broadcast=False, extra=(wanted,), xid=RENEW_XID))),
        (T1 + 0.002, 'server to client', 5, frame(SERVER_MAC, CLIENT_MAC, SERVER_IP, OFFERED_IP, 67, 68,
                                                   bootp(2, 5, ciaddr=OFFERED_IP, yiaddr=OFFERED_IP,
                                                         broadcast=False, extra=server_options(), xid=RENEW_XID))),
    ]


def main():
    frames = build()
    out = struct.pack('<IHHiIII', 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1)     # classic pcap, Ethernet
    for offset, _, _, data in frames:
        seconds = START + int(offset)
        micros = int(round((offset - int(offset)) * 1_000_000))
        out += struct.pack('<IIII', seconds, micros, len(data), len(data)) + data
    PCAP.parent.mkdir(exist_ok=True)
    PCAP.write_bytes(out)
    meta = {
        'synthetic': True,
        'note': 'Constructed DHCPv4 lease, not recorded traffic. Documentation IP addresses (RFC 5737) and '
                'locally administered MAC addresses. Regenerate with python3 labs/make_synthetic_dhcp.py.',
        'lease_seconds': LEASE, 't1_seconds': T1, 't2_seconds': T2,
        'frames': [{'frame': i + 1, 'seconds_after_start': offset, 'direction': direction,
                    'message': NAMES[kind]} for i, (offset, direction, kind, _) in enumerate(frames)],
    }
    META.write_text(json.dumps(meta, indent=2) + '\n')
    print('Wrote %s (%d frames) and %s' % (PCAP.name, len(frames), META.name))


if __name__ == '__main__':
    main()
