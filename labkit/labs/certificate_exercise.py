#!/usr/bin/env python3
"""Create and inspect a fresh public teaching certificate, then delete its private key."""
from pathlib import Path
import shutil
import subprocess
import tempfile


def main():
    if not shutil.which('openssl'):
        raise SystemExit('Install OpenSSL in the practice environment first.')
    destination=Path('practice-course-test.crt')
    if destination.exists():
        raise SystemExit('Refusing to overwrite practice-course-test.crt.')
    with tempfile.TemporaryDirectory(prefix='vn-certificate-') as temporary:
        folder=Path(temporary);key=folder/'temporary.key';certificate=folder/'public.crt'
        subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-noenc',
            '-keyout',str(key),'-out',str(certificate),'-sha256','-days','1',
            '-subj','/CN=course.test','-addext','subjectAltName=DNS:course.test'],
            check=True,capture_output=True,text=True)
        result=subprocess.run(['openssl','x509','-in',str(certificate),'-noout',
            '-subject','-issuer','-dates','-ext','subjectAltName'],check=True,capture_output=True,text=True)
        with destination.open('xb') as output:output.write(certificate.read_bytes())
        print(result.stdout,end='')
    print('Saved the public certificate only. Its temporary private key was deleted.')
    print('Self-signed teaching data; no trust store was modified and no server was started.')


if __name__=='__main__':main()
