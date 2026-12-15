#!/usr/bin/env python3
"""Bounded HTTP practice collector for literal private/loopback lab addresses."""
import argparse
from datetime import datetime, timezone
import ipaddress
import json
import sys
import time
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler, ProxyHandler


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def check_url(url):
    parts = urlsplit(url)
    if parts.scheme != 'http' or parts.username or parts.password or parts.fragment:
        raise ValueError('Use a plain HTTP lab URL without credentials or fragment.')
    ip = ipaddress.ip_address(parts.hostname or '')
    allowed = (ip.is_loopback or (ip.version == 4 and any(ip in net for net in (
        ipaddress.ip_network('10.0.0.0/8'), ipaddress.ip_network('172.16.0.0/12'),
        ipaddress.ip_network('192.168.0.0/16')))))
    if not allowed:
        raise ValueError('Use a literal loopback or RFC 1918 address belonging to your lab.')
    return url


def check(url):
    start = time.monotonic()
    result = {'time_utc': datetime.now(timezone.utc).isoformat(), 'url': url}
    try:
        opener = build_opener(ProxyHandler({}), NoRedirect())
        with opener.open(Request(url, headers={'User-Agent': 'VictoriousCourse/1.0'}), timeout=3) as reply:
            raw = reply.read(65537)
            if len(raw) > 65536:
                raise ValueError('Response exceeds teaching size limit.')
            body = json.loads(raw)
            result['http_status'] = reply.status
            result['ok'] = reply.status == 200 and body.get('status') == 'victorious-course-ok'
    except Exception as exc:
        result.update(ok=False, error=type(exc).__name__ + ': ' + str(exc))
    result['elapsed_ms'] = round((time.monotonic() - start) * 1000, 2)
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('url')
    p.add_argument('--count', type=int, default=5)
    p.add_argument('--interval', type=float, default=1)
    a = p.parse_args()
    try:
        check_url(a.url)
    except ValueError as exc:
        p.error(str(exc))
    if not 1 <= a.count <= 60 or not 0.25 <= a.interval <= 60:
        p.error('Count must be 1..60 and interval 0.25..60 seconds.')
    success = True
    for i in range(a.count):
        result = check(a.url)
        success = success and result['ok']
        print(json.dumps(result), flush=True)
        if i + 1 < a.count:
            time.sleep(a.interval)
    sys.exit(0 if success else 1)


if __name__ == '__main__':
    main()
