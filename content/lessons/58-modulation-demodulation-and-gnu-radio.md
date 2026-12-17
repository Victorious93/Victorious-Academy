---
{
  "id": 58,
  "title": "Modulation demodulation and GNU Radio",
  "level": 10,
  "visual": null,
  "references": [
    "S110",
    "S113"
  ],
  "quiz": [
    {
      "question": "Does seeing energy in a waterfall prove a decoded protocol?",
      "options": [
        "Yes",
        "Only near 915 MHz",
        "No"
      ],
      "answer": 2,
      "explanation": "Detection, demodulation and protocol interpretation are different stages."
    },
    {
      "question": "When is a Throttle appropriate in the introductory flowgraph?",
      "options": [
        "Instead of a power supply",
        "For an otherwise unclocked software source",
        "Automatically after every hardware source"
      ],
      "answer": 1,
      "explanation": "The software-only graph needs pacing; hardware sources already provide timing."
    },
    {
      "question": "What must stay consistent across signal-processing blocks?",
      "options": [
        "Only the theme colors",
        "The desktop hostname",
        "Sample-rate assumptions"
      ],
      "answer": 2,
      "explanation": "Inconsistent rates can distort timing and displayed frequency axes."
    },
    {
      "question": "In the GNU Radio Sample Rate Tutorial, where does an 18 kHz real signal appear when sampled at 32 kHz?",
      "options": [
        "At 14 kHz",
        "At 18 kHz",
        "At 32 kHz"
      ],
      "answer": 0,
      "explanation": "18 kHz is above half of 32 kHz, so it aliases to 32 - 18 = 14 kHz (reference S110)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "At 1 Msps and 10,000 baud, how many samples does each symbol last?",
      "answer": [
        "100"
      ],
      "explanation": "1,000,000 / 10,000 = 100."
    },
    {
      "question": "A quadrature demodulator is told the sample rate is twice the real one. What deviation does it report for a 50 kHz FSK signal?",
      "options": [
        "25 kHz",
        "50 kHz",
        "100 kHz"
      ],
      "answer": 2,
      "explanation": "Its scale factor contains the sample rate, so every frequency doubles."
    },
    {
      "question": "When does the Throttle documentation say the block should be used?",
      "options": [
        "After every hardware source",
        "Only when the flowgraph has no other rate-limiting block, such as hardware",
        "Whenever an exact sample clock is needed"
      ],
      "answer": 1,
      "explanation": "Throttle limits an average rate; it is not a precise clock (reference S113)."
    },
    {
      "type": "multi",
      "question": "What does a protocol add on top of a modulation scheme?",
      "options": [
        "Framing and synchronization",
        "Error detection",
        "The carrier's physical frequency",
        "Addressing"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "Modulation carries symbols; a protocol says where frames start, who they are for and whether they arrived intact."
    },
    {
      "question": "The bits came out right even with the wrong sample rate. What does that show?",
      "options": [
        "The rate setting does not matter",
        "The demodulator corrected the rate",
        "A sign-only decision can hide a wrong rate assumption"
      ],
      "answer": 2,
      "explanation": "Check the measured deviation and axes, not only whether bits look plausible."
    }
  ]
}
---

## Learn

Distinguish carrier modulation from a network protocol. Build a software-only signal chain. Explain what a successful demodulation does and does not establish.

## Follow the signal-processing chain

Amplitude, frequency and phase can vary to encode information. ASK, FSK, PSK and QAM are families of modulation approaches, each with tradeoffs in bandwidth, power and required signal quality. A real protocol adds framing, synchronization, error detection, access rules and often encryption on top of a modulation scheme.

A receiver chain commonly selects a band, adjusts sample rate, synchronizes and demodulates before interpreting frames. Failure at one stage can look like meaningless output later. A visible signal in a waterfall is evidence of energy near a frequency, not proof of a specific sender, protocol or decoded message.

GNU Radio lets you build signal-processing flowgraphs. A software-only flowgraph can use generated samples as its source and a visual sink as its output. Add a throttle when an unclocked software source would otherwise run as fast as the CPU permits. A hardware source already supplies timing, so blindly adding a throttle is not a general solution.

## Worked software experiment

Create a flowgraph with a complex Signal Source at sample rate 1,000,000 samples/s and tone offset 100,000 Hz, a matching Throttle and a QT GUI Frequency Sink. Run it entirely in software. Observe the offset, change the tone to 200,000 Hz and verify the movement. Then add noise and discuss the display's scaling. No RF hardware sink belongs in this exercise.

## Keep the sample rates straight

For real samples, the Nyquist-Shannon sampling theorem sets a minimum sampling rate of twice the signal frequency (reference S110). The GNU Radio Sample Rate Tutorial shows what happens below it: at a 32 kHz sample rate, an 18 kHz signal appears in the spectrum at 14 kHz, which is aliasing. Complex samples cover a span equal to their rate, as lesson 56 showed, but a tone outside the span still folds back in.

Flowgraphs change rates on purpose. The same tutorial's teleprinter receiver takes a 48 kHz microphone stream and decimates it by 50 to 960 samples per second, then uses a Rational Resampler that interpolates by 500 and decimates by 960 to reach the 500 samples per second its next stage needs (reference S110). Every block downstream of a change has to be told the new rate, or its time and frequency axes are wrong.

The Throttle block limits the average rate at which samples flow (reference S113). Its documentation is direct about its limits: it should be used only when the flowgraph has no other rate-limiting block, which is typically hardware, and it is neither intended nor effective at controlling the rate precisely; accuracy comes from a hardware sink or source tied to a real sample clock (reference S113). It only slows processing and does nothing to the samples themselves (reference S110).

## How a quadrature demodulator reads frequency

**FSK**, frequency-shift keying, sends each symbol as a short burst at one of a few frequencies. Two-level FSK, often written 2-FSK, uses one frequency for 1 and another for 0. The **baud rate** is symbols per second, so at 1 Msps and 10,000 baud each symbol lasts 100 samples. A **quadrature demodulator** finds the instantaneous frequency of a complex signal from how far its phase turns between one sample and the next. It multiplies each sample by the complex conjugate of the one before, takes the angle of the result in radians, and scales that to hertz. The scale factor contains the sample rate, so a demodulator given the wrong rate reports every frequency wrong by the same factor.

## Worked example

GNU Radio was not available where this lesson was revised, so the flowgraph exercise above was not run here. The program below uses Python's standard library instead. It sends eight bits as 2-FSK at ±50 kHz, demodulates them twice, once with the true sample rate and once with a rate twice too high, and reads each symbol at its middle sample.

```python
import cmath
import math

rate = 1_000_000           # samples per second
baud = 10_000              # symbols per second
sps = rate // baud         # samples per symbol
dev = 50_000               # 2-FSK: 1 is +50 kHz, 0 is -50 kHz
bits = [1, 0, 1, 1, 0, 0, 1, 0]

phase, iq = 0.0, []
for bit in bits:
    f = dev if bit else -dev
    for _ in range(sps):
        phase += 2 * math.pi * f / rate
        iq.append(cmath.exp(1j * phase))

def quadrature_demod(samples, assumed_rate):
    gain = assumed_rate / (2 * math.pi)   # radians per sample -> Hz
    return [gain * cmath.phase(b * a.conjugate()) for a, b in zip(samples, samples[1:])]

for assumed in (rate, 2 * rate):
    freq = quadrature_demod(iq, assumed)
    middles = [freq[i * sps + sps // 2] for i in range(len(bits))]
    got = [1 if f > 0 else 0 for f in middles]
    print(f"assumed {assumed:>9,} samples/s: symbol centres at "
          f"{sorted({round(abs(f)) for f in middles})} Hz, bits {got}")
print(f"sent bits {bits}; {sps} samples per symbol")
print("energy alone: mean power", round(sum(abs(x) ** 2 for x in iq) / len(iq), 3),
      "- no preamble, address or checksum was ever defined")
```

It printed:

```text
assumed 1,000,000 samples/s: symbol centres at [50000] Hz, bits [1, 0, 1, 1, 0, 0, 1, 0]
assumed 2,000,000 samples/s: symbol centres at [100000] Hz, bits [1, 0, 1, 1, 0, 0, 1, 0]
sent bits [1, 0, 1, 1, 0, 0, 1, 0]; 100 samples per symbol
energy alone: mean power 1.0 - no preamble, address or checksum was ever defined
```

With the true rate, the symbol centers measure 50 kHz, the deviation that was sent. With a rate twice too high, the demodulator reports 100 kHz, yet the bits still come out right, because the decision looks only at the sign. That is the trap in this lesson's common mistake: output that looks correct does not prove that the rate assumptions are. The last line is the other trap. The signal has steady power from first sample to last, but without a preamble to find the start, a frame format, an address and a checksum, eight bits are not a message. A protocol defines those things, and the waveform alone does not.

## Practice

Compare the flowgraph result with the included synthetic IQ generator. Label sample rate, tone offset and frequency axis. Explain why the graph does not identify a wireless protocol or demonstrate a successful radio link. Save the flowgraph and version information if you use GNU Radio.

Change `dev` to `5_000` and run the program again, then explain why the bits still come out right. Next, add a small random value to each sample with `random.gauss` and find roughly where bit errors begin. Label every figure with the rate it assumes.

## Common mistake

Changing a sample-rate variable in one block without updating dependent blocks can produce a misleading axis or broken timing. Document the signal-rate assumptions at each boundary.

## Evidence to keep

A software-only flowgraph and a spectrum with a correct interpretation. Reading: S110, S113. Further reading: S113.
