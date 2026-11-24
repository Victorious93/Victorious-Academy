---
{
  "id": 56,
  "title": "Sampling IQ data and spectrum displays",
  "level": 10,
  "visual": "15-iq-sampling",
  "references": [
    "S107",
    "S109",
    "S110"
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

## Practice

Run `tools/rf_synthetic.py` to generate original synthetic IQ samples and an SVG spectrum. No radio is needed and no signal is transmitted. Change the tone offset and compare its calculated location. Compute the storage needed for 10 seconds at 2 Msps with two bytes per sample: 40 MB.

## Common mistake

Raw IQ bytes need metadata: center frequency, sample rate, format, gain settings and time. A filename alone is not enough for reliable interpretation.

## Evidence to keep

A sample-format record, storage calculation and synthetic spectrum. Reading: S107, S109, S110.
