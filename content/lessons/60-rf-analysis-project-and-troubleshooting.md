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
    "S113"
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

## Practice

Write an RF report with goal, model, firmware, host tools, connector chain, gain, sample rate, center frequency, duration, data format, calculations, observations and limits. Include a storage cleanup plan and the original data hash. A learner without radio hardware can complete the synthetic report and leave the physical section explicitly pending.

## Level 10 gate

Calculate IQ storage, locate a synthetic tone, explain the One's half-duplex limitation and design a receiver-protection chain. Pass the physical extension only after actual hardware evidence exists. Reading: S107, S109, S111, S113.
