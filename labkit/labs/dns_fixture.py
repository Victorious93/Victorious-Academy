#!/usr/bin/env python3
"""UDP-only loopback DNS teaching responder. Not a recursive or production DNS server."""
import socketserver
import struct


def response(data):
    if len(data) < 12 or len(data) > 512:
        return None
    ident, flags, qd, _, _, _ = struct.unpack('!6H', data[:12])
    if qd != 1 or flags & 0x8000:
        return None
    pos, labels = 12, []
    while True:
        if pos >= len(data):
            return None
        size = data[pos]
        pos += 1
        if size == 0:
            break
        if size > 63 or pos + size > len(data):
            return None
        labels.append(data[pos:pos + size].lower())
        pos += size
    if pos + 4 != len(data):
        return None
    qtype, qclass = struct.unpack('!HH', data[pos:pos + 4])
    question = data[12:pos + 4]
    name_ok = b'.'.join(labels) == b'course.test'
    answer_ok = name_ok and qtype == 1 and qclass == 1
    rcode = 0 if name_ok else 3
    # AA=1, preserve RD, RA=0 because this server does not recurse.
    header = struct.pack('!6H', ident, 0x8400 | (flags & 0x0100) | rcode,
                         1, int(answer_ok), 0, 0)
    answer = b'\xc0\x0c' + struct.pack('!HHIH', 1, 1, 60, 4) + bytes([10, 20, 0, 10])
    return header + question + (answer if answer_ok else b'')


class Handler(socketserver.BaseRequestHandler):
    def handle(self):
        data, sock = self.request
        result = response(data)
        if result:
            sock.sendto(result, self.client_address)


if __name__ == '__main__':
    print('Teaching DNS: 127.0.0.1 UDP 1053; course.test A = 10.20.0.10', flush=True)
    with socketserver.UDPServer(('127.0.0.1', 1053), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
