---
{
  "id": 56,
  "title": "Sampling IQ data and spectrum displays",
  "level": 10,
  "visual": "15-iq-sampling",
  "references": [
    "S107",
    "S109",
    "S110",
    "S340",
    "S341",
    "S342"
  ],
  "quiz": [
    {
      "question": "At 8 Msps with 8-bit I and 8-bit Q, what is the raw rate?",
      "options": [
        "16 MB/s decimal",
        "128 GB/s",
        "8 bytes/s"
      ],
      "answer": 0,
      "explanation": "Two bytes per complex sample times eight million samples gives sixteen million bytes per second."
    },
    {
      "question": "What determines FFT-bin spacing?",
      "options": [
        "Sample rate divided by FFT length",
        "The DNS TTL",
        "Only the antenna's length"
      ],
      "answer": 0,
      "explanation": "Bin spacing is an arithmetic property, while practical resolution also depends on other factors."
    },
    {
      "question": "Should an uncalibrated spectrum be labeled accurate absolute dBm?",
      "options": [
        "Only if the color is red",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Relative magnitude does not establish calibrated antenna-port power."
    },
    {
      "question": "With complex sampling at 1 Msps, where does a tone 600 kHz above the center appear?",
      "options": [
        "600 kHz above the center",
        "400 kHz below the center",
        "Nowhere; it is filtered out by the math"
      ],
      "answer": 1,
      "explanation": "It aliases: 600,000 - 1,000,000 = -400,000 Hz. Only analog filtering before the converter prevents that."
    },
    {
      "question": "Why can complex samples tell +100 kHz from -100 kHz when real samples cannot?",
      "options": [
        "They use more bits per value",
        "They are always sampled faster",
        "They keep in-phase and quadrature parts, so the spectrum need not be symmetric"
      ],
      "answer": 2,
      "explanation": "A complex signal can have a non-symmetric spectrum; a real one cannot (reference S341)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many bytes does a 10-second raw HackRF capture at 20 Msps need?",
      "answer": [
        "400000000"
      ],
      "explanation": "20,000,000 samples/s × 2 bytes × 10 s = 400,000,000 bytes."
    },
    {
      "question": "Below what sample rate does the HackRF documentation not recommend operating?",
      "options": [
        "8 MHz",
        "20 MHz",
        "1 MHz"
      ],
      "answer": 0,
      "explanation": "The converter is not specified below 8 MHz and the narrowest filter cannot clean up a 2 MHz stream (reference S342)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many bytes hold the fixture's 1,024 complex samples?",
      "answer": [
        "2048"
      ],
      "explanation": "Two signed bytes, I then Q, per complex sample."
    },
    {
      "type": "multi",
      "question": "Which statements about the synthetic fixture are true?",
      "options": [
        "Its byte count is twice its sample count",
        "It shows that a HackRF antenna path works",
        "Its tones fall between FFT bins, so they read low",
        "Its metadata records no center frequency"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "It is a baseband simulation with center_frequency_hz set to null; it tests the analysis, not a radio."
    }
  ]
}
---

## Learn

Explain complex samples. Estimate raw data rate and file size. Distinguish FFT-bin spacing from a guarantee of resolving every signal.

## Turn a changing signal into data

A software-defined radio converts parts of radio processing into numerical operations. IQ samples represent in-phase and quadrature components. They preserve information useful for representing frequency offsets and modulation around a tuned center. They are not audio samples that every media player can interpret directly.

Sample rate constrains the captured bandwidth, together with analog filtering and device architecture. Complex sampling at 8 million samples per second can represent a nominal span of about 8 MHz around the center, with practical filtering and usable-bandwidth limits. Do not apply the real-signal Nyquist shorthand without stating whether the samples are real or complex.

HackRF's common raw transfer format uses signed 8-bit I and 8-bit Q values, two bytes per complex sample. At 8 Msps that is about 16 MB/s in decimal units before any additional container overhead. A one-minute raw capture is about 960 MB. Continuous captures can fill storage quickly, so use sample counts and planned space limits.

An FFT turns a time segment into frequency bins. Bin spacing is sample rate divided by FFT length. An 8 Msps stream with 4,096 points has about 1,953 Hz spacing. Window choice, observation duration, signal levels and leakage also affect what you can distinguish. A waterfall adds time to the display and can reveal intermittent signals.

## Worked example

Tune a hypothetical receiver to 915 MHz and sample complex data at 8 Msps. The nominal span is about 911 to 919 MHz, subject to the receiver's actual filtering. A tone at a +100 kHz baseband offset appears near 915.1 MHz. A spike at the exact center can be a receiver artifact rather than a real transmitter.

## What an IQ sample holds

An **IQ sample** is one complex number: I is its real part and Q its imaginary part (reference S340). The receiver multiplies the incoming signal by two copies of a local oscillator a quarter cycle apart, one in phase with the carrier and one in quadrature, which gives the two parts (reference S341). Because both parts are kept, a tone above the tuned center and one below it look different, since a complex signal's spectrum need not be symmetric (reference S341). A stream of real samples, such as audio, cannot tell +100 kHz from -100 kHz. It shows both at once, each at half strength.

Complex sampling at a rate Fs therefore shows the spectrum from -Fs/2 to +Fs/2 around the center, a span of Fs (reference S340). A tone outside that span does not vanish. It **aliases**: it folds back and appears at a wrong frequency inside the span. At 1 Msps, a tone 600 kHz above center appears 400 kHz below it, because 600,000 - 1,000,000 = -400,000. Only analog filtering before the converter prevents this, which is why a radio's sample rate and its filters are chosen together.

HackRF One's documented sample rates run from 2 to 20 Msps (reference S107), but its documentation does not recommend rates below 8 MHz. The converter chip is not specified below 8 MHz, and the narrowest baseband filter, 1.75 MHz, cannot remove enough of the neighboring spectrum at 2 MHz (reference S342). For a 2 MHz stream it suggests sampling at 8 MHz and then decimating by four in software behind a sharp low-pass filter (reference S342). **Decimation** keeps one sample in every few after filtering, which lowers the rate without letting the removed band fold back in.

## Worked example

The program below checks three claims from this lesson with Python's standard library. It builds a complex tone and a real tone at +100 kHz, measures each at +100 kHz and -100 kHz, shows where a 600 kHz tone lands at 1 Msps, and repeats the storage arithmetic.

```python
import cmath
import math

rate, n = 1_000_000, 1000          # 1 Msps, 1,000 points: bins 1 kHz apart

def tone(offset_hz, complex_samples=True):
    if complex_samples:
        return [cmath.exp(2j * math.pi * offset_hz * k / rate) for k in range(n)]
    return [complex(math.cos(2 * math.pi * offset_hz * k / rate)) for k in range(n)]

def level(samples, offset_hz):
    b = round(offset_hz * n / rate)
    s = sum(x * cmath.exp(-2j * math.pi * b * k / n) for k, x in enumerate(samples))
    return abs(s) / n

print(f"bin spacing: {rate / n:.0f} Hz")
for label, z in (("complex", tone(100_000)), ("real", tone(100_000, False))):
    print(f"{label:<7} +100 kHz tone: level at +100 kHz {level(z, 100_000):.2f}, "
          f"at -100 kHz {level(z, -100_000):.2f}")
z = tone(600_000)
print(f"complex +600 kHz tone at 1 Msps: level at -400 kHz {level(z, -400_000):.2f}")

for msps, seconds in ((8, 1), (8, 60), (2, 10), (20, 1)):
    size = msps * 1_000_000 * 2 * seconds
    print(f"{msps:>2} Msps for {seconds:>2} s: {size:>13,} bytes")
print(f"8 Msps / 4,096-point FFT: {8_000_000 / 4096:.3f} Hz per bin")
```

It printed:

```text
bin spacing: 1000 Hz
complex +100 kHz tone: level at +100 kHz 1.00, at -100 kHz 0.00
real    +100 kHz tone: level at +100 kHz 0.50, at -100 kHz 0.50
complex +600 kHz tone at 1 Msps: level at -400 kHz 1.00
 8 Msps for  1 s:    16,000,000 bytes
 8 Msps for 60 s:   960,000,000 bytes
 2 Msps for 10 s:    40,000,000 bytes
20 Msps for  1 s:    40,000,000 bytes
8 Msps / 4,096-point FFT: 1953.125 Hz per bin
```

The complex tone has all of its strength at +100 kHz and none at -100 kHz. The real tone splits evenly between the two, which is the symmetry that complex sampling removes. The 600 kHz tone shows up at full strength at -400 kHz, exactly where the arithmetic put it. The 20 Msps line is the documented maximum, and at 40 MB/s a one-minute capture needs 2.4 GB.

Next, read the course's synthetic fixture the way you would read a real capture. From the `labkit` directory, make an empty folder and generate the files there, because the generator refuses to overwrite earlier output:

```sh
mkdir rf-run
cd rf-run
python3 ../tools/rf_synthetic.py
```

It prints `Created three explicitly synthetic files; expected tone offsets +100 and -180 kHz.` Save this program as `read_iq.py` in the same folder and run `python3 read_iq.py`:

```python
import cmath
import hashlib
import json
import math
from pathlib import Path

meta = json.loads(Path("synthetic-iq.json").read_text())
raw = Path("synthetic-iq.iq").read_bytes()
rate, count = meta["sample_rate_hz"], meta["samples"]
assert len(raw) == 2 * count, "two bytes per complex sample"
signed = [b - 256 if b > 127 else b for b in raw]
iq = [complex(signed[i], signed[i + 1]) / 128 for i in range(0, len(signed), 2)]

def level_db(offset_hz):
    b = round(offset_hz * count / rate)
    s = sum(x * cmath.exp(-2j * math.pi * b * k / count) for k, x in enumerate(iq))
    return 20 * math.log10(abs(s) / count)

print(f"{len(raw)} bytes = {count} complex samples at {rate} samples/s")
print(f"bin spacing {rate / count:.1f} Hz; duration {count / rate * 1000:.3f} ms")
for hz in meta["tone_offsets_hz"] + [300_000]:
    print(f"{hz:+8d} Hz: {level_db(hz):6.1f} dB relative to full scale")
clipped = sum(1 for v in signed if v in (-128, 127))
print(f"clipped values: {clipped}; sha256 {hashlib.sha256(raw).hexdigest()[:16]}...")
```

It printed:

```text
2048 bytes = 1024 complex samples at 1000000 samples/s
bin spacing 976.6 Hz; duration 1.024 ms
 +100000 Hz:   -8.2 dB relative to full scale
 -180000 Hz:  -14.1 dB relative to full scale
 +300000 Hz:  -67.8 dB relative to full scale
clipped values: 0; sha256 34416e5c238f59ae...
```

The byte count is exactly twice the sample count, which confirms the two-bytes-per-sample format before any analysis. Both tones are present, and the control frequency at +300 kHz is more than 50 dB below either of them, so the analysis finds what the generator put in and nothing else. The levels are lower than the generator's amplitudes suggest, about -5.8 dB and -12.6 dB after its scaling, because 100 kHz and 180 kHz fall between bins of a 1,024-point transform, at 102.4 and 184.3 bins. A tone between bins reads low. The hash identifies the exact file you analyzed.

## Practice

Run `tools/rf_synthetic.py` to generate original synthetic IQ samples and an SVG spectrum. No radio is needed and no signal is transmitted. Change the tone offset and compare its calculated location. Compute the storage needed for 10 seconds at 2 Msps with two bytes per sample: 40 MB.

In the first program, change `tone(600_000)` to `tone(1_400_000)` and predict, before you run it, where the alias lands at 1 Msps. Check your answer with `level(z, 400_000)`.

## Common mistake

Raw IQ bytes need metadata: center frequency, sample rate, format, gain settings and time. A filename alone is not enough for reliable interpretation.

## Evidence to keep

A sample-format record, storage calculation and synthetic spectrum. Reading: S107, S109, S110. Further reading: S340, S341, S342.
