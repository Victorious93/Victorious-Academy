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

## Practice

Compare the flowgraph result with the included synthetic IQ generator. Label sample rate, tone offset and frequency axis. Explain why the graph does not identify a wireless protocol or demonstrate a successful radio link. Save the flowgraph and version information if you use GNU Radio.

## Common mistake

Changing a sample-rate variable in one block without updating dependent blocks can produce a misleading axis or broken timing. Document the signal-rate assumptions at each boundary.

## Evidence to keep

A software-only flowgraph and a spectrum with a correct interpretation. Reading: S110, S113.
