#!/usr/bin/env python3
"""Read-only, deliberately unauthenticated teaching endpoint. Loopback by default."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import time

START = time.monotonic()


class Handler(BaseHTTPRequestHandler):
    server_version = 'VictoriousCourse/1.0'

    def do_GET(self):
        if self.path == '/health':
            status = 200
            body = {'status': 'victorious-course-ok',
                    'uptime_seconds': round(time.monotonic() - START, 2)}
        else:
            status = 404
            body = {'error': 'practice-route-not-found'}
        raw = (json.dumps(body) + '\n').encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(raw)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--host', choices=['127.0.0.1', '10.20.0.10'], default='127.0.0.1')
    p.add_argument('--port', type=int, default=8765)
    a = p.parse_args()
    if not 1 <= a.port <= 65535:
        p.error('Port must be 1 through 65535.')
    server = ThreadingHTTPServer((a.host, a.port), Handler)
    print(f'Practice service at http://{a.host}:{a.port}/health', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
