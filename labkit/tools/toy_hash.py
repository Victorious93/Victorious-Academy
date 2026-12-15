#!/usr/bin/env python3
"""An explicitly artificial three-candidate SHA-256 exercise. No real credentials."""
import argparse
import hashlib
from pathlib import Path

WORDS = ['lab-only-moonrise', 'lab-only-sunrise', 'lab-only-starlight']


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--compare', action='store_true')
    a = p.parse_args()
    digest = hashlib.sha256(b'lab-only-sunrise').hexdigest()
    if a.compare:
        for word in WORDS:
            if hashlib.sha256(word.encode()).hexdigest() == digest:
                print('Synthetic training match:', word)
        return
    for name in ['toy.sha256', 'toy-words.txt']:
        if Path(name).exists():
            p.error('Refusing to overwrite existing ' + name)
    Path('toy.sha256').write_text(digest + '\n')
    Path('toy-words.txt').write_text('\n'.join(WORDS) + '\n')
    print('Created artificial toy.sha256 and toy-words.txt in the current directory.')


if __name__ == '__main__':
    main()
