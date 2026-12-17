---
{
  "id": 60,
  "title": "RF analysis project and troubleshooting",
  "level": 10,
  "visual": null,
  "references": [
    "S107",
    "S109",
    "S111",
    "S113",
    "S340",
    "S343",
    "S344"
  ],
  "quiz": [
    {
      "question": "What can a center spike be?",
      "options": [
        "A TCP acknowledgment",
        "Certain proof of a transmitter at the center",
        "A receiver artifact"
      ],
      "answer": 2,
      "explanation": "Receiver architecture can introduce features that need controlled tests."
    },
    {
      "question": "What should accompany raw IQ data?",
      "options": [
        "Only a screenshot",
        "Only a filename",
        "Format, rate, center frequency, gain and duration"
      ],
      "answer": 2,
      "explanation": "These parameters are needed to interpret the sample stream."
    },
    {
      "question": "Does a correct synthetic analysis verify an antenna path?",
      "options": [
        "Only with enough samples",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "It verifies the software analysis under the synthetic assumptions."
    },
    {
      "question": "After retuning by 50 kHz, a peak is still at 0 Hz offset. What is it most likely to be?",
      "options": [
        "A transmitter exactly on the new center",
        "A DC offset in the receiver",
        "An alias from 20 MHz away"
      ],
      "answer": 1,
      "explanation": "A real source stays at its radio frequency; a feature that follows the receiver's center belongs to the receiver."
    },
    {
      "question": "What does the HackRF documentation recommend for handling a DC offset?",
      "options": [
        "More gain",
        "A shorter USB cable",
        "Offset tuning"
      ],
      "answer": 2,
      "explanation": "Tune nearby so the signal sits away from 0 Hz (reference S343)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the worked example, how many of the 2,000 values were clipped at four times the gain?",
      "answer": [
        "1400"
      ],
      "explanation": "The program counted 1,400 values at -128 or 127."
    },
    {
      "question": "Where did the clipping product appear for a tone at +100 kHz?",
      "options": [
        "At -300 kHz",
        "At +200 kHz",
        "At 0 Hz"
      ],
      "answer": 0,
      "explanation": "Clipping a complex tone at +f puts a product at -3f."
    },
    {
      "type": "multi",
      "question": "Which peaks in the worked example came from the receiver rather than the source?",
      "options": [
        "The peak that moved with the display center",
        "The product at -300 kHz",
        "The peak that stayed at 915.100 MHz"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "The DC offset and the clipping product were made by the receiver model; the source stayed at its frequency."
    },
    {
      "question": "What does a data hash in an RF report establish?",
      "options": [
        "Which exact bytes were analyzed",
        "That the antenna path works",
        "That the capture was lawful"
      ],
      "answer": 0,
      "explanation": "A hash identifies a file; it says nothing about the hardware or the rules."
    }
  ]
}
---

## Learn

Distinguish signal, artifact and interpretation. Compare synthetic and physical evidence. Produce a reproducible RF report without overclaiming.

## Ask a narrow RF question

Choose a question such as "Does the controlled test source appear near the expected frequency?" or "Does a change in gain produce clipping?" Do not begin with a vague claim that the radio can analyze every nearby wireless system. Limit the band, duration and data stored to what answers the question.

Center spikes, images, aliases, clipping and local interference can resemble meaningful signals. Move the center frequency or change a controlled setting and see whether the feature follows the external source or the receiver. Compare with a known synthetic tone. Record each change so the result can be reproduced.

If the device is not detected, check cable, USB mode, permissions and host tools. If data drops, reduce sample rate and inspect storage and USB load. If the spectrum is saturated, reduce gain and consider attenuation or filtering. If the file appears wrong, verify signed 8-bit interleaved IQ format, sample rate and center-frequency metadata before changing the radio.

## Worked project

Generate the included synthetic two-tone fixture, calculate the expected offsets and explain the spectrum. Optionally create a separate short receive-only capture from an appropriate lab source. Keep the two datasets labeled differently. A correct synthetic analysis verifies your analysis procedure; it does not verify the physical antenna or radio path.

## Prove a feature belongs to the receiver

A **DC spike** is a peak at exactly 0 Hz offset, the center of the display. It comes from a constant bias in the receiver rather than a received signal, and quadrature-sampling receivers commonly show one (reference S343). It is also called a DC offset or LO leakage, and it does not necessarily mean there is energy at the center frequency (reference S340). The fix the HackRF documentation recommends is **offset tuning**: tune near the frequency of interest rather than exactly on it, so that the signal sits away from 0 Hz, and shift it digitally afterwards if your analysis needs it centered (reference S343).

That gives a test you can run. Move the center and watch. A real external signal stays at the same radio frequency, so its place on the display moves by exactly the amount you retuned. A receiver artifact stays at the same place on the display. **Clipping** is the other common artifact. An 8-bit sample holds only -128 to 127, and a stronger signal is cut flat at those values. Cutting a sine wave creates frequencies that were never transmitted, which is the distortion the gain guide warns about when a setting is too high (reference S344).

## Worked example

The program below models both tests with a controlled source at 915.100 MHz and a receiver that adds a fixed offset at 0 Hz. It scans every bin for the two strongest peaks at two center frequencies, then compares a gain that fits with one four times too high. Last, it checks the report's metadata and hashes the samples it analyzed.

```python
import cmath
import hashlib
import json
import math

rate, n = 1_000_000, 1000
SOURCE_HZ = 915_100_000          # the controlled test source
DC = 0.2 + 0.1j                  # a receiver's own offset at 0 Hz

def capture(center_hz, gain):
    off = SOURCE_HZ - center_hz
    samples = [gain * 0.5 * cmath.exp(2j * math.pi * off * k / rate) + DC for k in range(n)]
    q = lambda v: max(-128, min(127, round(v * 127)))
    return [complex(q(z.real), q(z.imag)) / 128 for z in samples]

def peaks(iq, count=2):
    spectrum = []
    for b in range(-n // 2, n // 2):
        s = sum(x * cmath.exp(-2j * math.pi * b * k / n) for k, x in enumerate(iq))
        spectrum.append((abs(s) / n, b * rate // n))
    return sorted(spectrum, reverse=True)[:count]

for center in (915_000_000, 915_050_000):
    found = peaks(capture(center, 1.0))
    print(f"centre {center / 1e6:.2f} MHz: " + ", ".join(
        f"{off:+d} Hz -> {(center + off) / 1e6:.3f} MHz" for _, off in sorted(found, key=lambda p: p[1])))

for gain in (1.0, 4.0):
    iq = capture(915_000_000, gain)
    clipped = sum(1 for z in iq for v in (z.real, z.imag) if v * 128 in (-128, 127))
    image = abs(sum(x * cmath.exp(2j * math.pi * 300 * k / n) for k, x in enumerate(iq))) / n
    print(f"gain x{gain:.0f}: {clipped} clipped values, level at -300 kHz {20 * math.log10(max(image, 1e-6)):.1f} dB")

meta = {"model": "synthetic", "sample_rate_hz": rate, "center_frequency_hz": 915_000_000,
        "format": "complex, scaled from signed 8-bit", "samples": n, "gain": "x1 model"}
need = ["model", "firmware", "sample_rate_hz", "center_frequency_hz", "format", "samples", "gain"]
print("metadata missing:", [k for k in need if k not in meta])
raw = bytes((int(v * 128) & 0xFF) for z in capture(915_000_000, 1.0) for v in (z.real, z.imag))
print("sha256", hashlib.sha256(raw).hexdigest()[:16] + "...", len(raw), "bytes")
```

It printed:

```text
centre 915.00 MHz: +0 Hz -> 915.000 MHz, +100000 Hz -> 915.100 MHz
centre 915.05 MHz: +0 Hz -> 915.050 MHz, +50000 Hz -> 915.100 MHz
gain x1: 0 clipped values, level at -300 kHz -77.3 dB
gain x4: 1400 clipped values, level at -300 kHz -11.5 dB
metadata missing: ['firmware']
sha256 634d475c7dc841b3... 2000 bytes
```

At 915.00 MHz the two peaks sit at 0 and +100 kHz. After retuning by 50 kHz, the source still maps to 915.100 MHz, while the other peak moved with the center. It follows the receiver, so it is the DC offset and not a transmitter. With four times the gain, 1,400 of the 2,000 values are clipped, and a component appears at -300 kHz, three times the tone's offset on the other side, about 66 dB stronger than at normal gain. Nothing transmits there; the clipping made it. The metadata check catches a report with no firmware version, and the hash names exactly which 2,000 bytes were analyzed.

## Practice

Write an RF report with goal, model, firmware, host tools, connector chain, gain, sample rate, center frequency, duration, data format, calculations, observations and limits. Include a storage cleanup plan and the original data hash. A learner without radio hardware can complete the synthetic report and leave the physical section explicitly pending.

Repeat the center-move test on any physical capture you make: take two captures 50 kHz apart and mark each peak as moved or stayed. Put the result in your report next to the data hash.

## Common mistake

The first peak on the screen is not the answer. A peak at the exact center, a mirror image, an alias or a product that grows with gain can each look like a transmitter. Before you name a source, change one thing you control, such as the center frequency, the gain or the attenuation, and record whether the feature followed the source or the receiver.

## Level 10 gate

Calculate IQ storage, locate a synthetic tone, explain the One's half-duplex limitation and design a receiver-protection chain. Pass the physical extension only after actual hardware evidence exists. Reading: S107, S109, S111, S113. The model programs in lessons 55 to 60 are the synthetic half of the gate; none of them shows that a radio, cable or antenna works. Further reading: S340, S343, S344.
