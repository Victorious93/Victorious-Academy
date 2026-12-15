#!/usr/bin/env python3
"""Generate clearly synthetic 8-bit IQ and a relative spectrum; no radio is used."""
import cmath
import json
import math
from pathlib import Path
import random
import struct


def main():
    paths = [Path('synthetic-iq.iq'), Path('synthetic-iq.json'), Path('synthetic-spectrum.svg')]
    if any(p.exists() for p in paths):
        raise SystemExit('Refusing to overwrite an existing synthetic output.')
    rate, count = 1_000_000, 1024
    rng = random.Random(20261120)
    signal = [0.55 * cmath.exp(2j * math.pi * 100_000 * n / rate)
              + 0.25 * cmath.exp(-2j * math.pi * 180_000 * n / rate)
              + complex(rng.gauss(0, .02), rng.gauss(0, .02)) for n in range(count)]
    raw = b''.join(struct.pack('bb', max(-128, min(127, round(z.real * 120))),
                              max(-128, min(127, round(z.imag * 120)))) for z in signal)
    paths[0].write_bytes(raw)
    paths[1].write_text(json.dumps({'synthetic': True, 'sample_rate_hz': rate,
        'samples': count, 'format': 'signed 8-bit interleaved I,Q',
        'tone_offsets_hz': [100000, -180000], 'center_frequency_hz': None,
        'note': 'Baseband simulation, not a capture or calibrated power measurement.'}, indent=2))
    windowed = [z * (.5 - .5 * math.cos(2 * math.pi * n / (count - 1)))
                for n, z in enumerate(signal)]
    bins = []
    for k in range(-count // 2, count // 2):
        value = sum(z * cmath.exp(-2j * math.pi * k * n / count)
                    for n, z in enumerate(windowed))
        bins.append(20 * math.log10(max(abs(value) / count, 1e-8)))
    peak = max(bins)
    # y=120 at 0 dB, y=520 at -80 dB.
    points = ' '.join(f'{80 + i * 1100 / (count - 1):.2f},{120 - max(-80, v - peak) * 5:.2f}'
                      for i, v in enumerate(bins))
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640">
<rect width="1280" height="640" fill="#101c2b"/>
<g fill="#eef5fc" font-family="sans-serif"><text x="80" y="55" font-size="30">Synthetic IQ spectrum</text>
<text x="80" y="88" font-size="19">Relative to peak; Hann window; no radio; not calibrated dBm</text>
<text x="80" y="565" font-size="20">-500 kHz</text><text x="605" y="565" font-size="20">0</text>
<text x="1080" y="565" font-size="20">+500 kHz</text>
<text x="390" y="608" font-size="22">Frequency offset from an unspecified center</text>
<text x="20" y="125" font-size="18">0 dB</text><text x="10" y="525" font-size="18">-80</text></g>
<path d="M80 120V520H1180" stroke="#7692aa" fill="none"/>
<polyline points="{points}" fill="none" stroke="#50ddbd" stroke-width="2"/>
</svg>'''
    paths[2].write_text(svg)
    print('Created three explicitly synthetic files; expected tone offsets +100 and -180 kHz.')


if __name__ == '__main__':
    main()
