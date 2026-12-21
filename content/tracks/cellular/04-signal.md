---
{
  "id": 4,
  "title": "Diagnose slow data with strong signal bars",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which reference power is stronger?",
      "options": [
        "−92 dBm",
        "−80 dBm",
        "They are equal"
      ],
      "answer": 1,
      "explanation": "The less negative power reading is stronger."
    },
    {
      "question": "Which metric compares the signal with interference plus noise?",
      "options": [
        "SINR",
        "RSRP",
        "Band number"
      ],
      "answer": 0,
      "explanation": "SINR measures a power ratio."
    },
    {
      "question": "What does 0 dB SINR mean?",
      "options": [
        "Unavailable reading",
        "No interference",
        "Equal desired and unwanted power"
      ],
      "answer": 2,
      "explanation": "Equal powers give a ratio of one."
    },
    {
      "question": "Which position has better SS-RSRQ?",
      "options": [
        "Desk",
        "Neither has a reading",
        "Window"
      ],
      "answer": 2,
      "explanation": "−10 dB is higher than −17 dB."
    },
    {
      "question": "How should an unavailable measurement appear?",
      "options": [
        "0 dB",
        "Unknown",
        "Excellent"
      ],
      "answer": 1,
      "explanation": "Zero has a physical meaning and would distort comparisons."
    }
  ]
}
---

## Learn

A strong signal can be hard to decode. Imagine listening to someone speak in a crowded room. You can measure how loudly they speak and how clearly their voice stands out from the crowd. Those are different measurements.

- **RSRP** measures reference signal received power. It uses dBm, an absolute power scale. A reading of −80 dBm is stronger than −95 dBm because it is closer to zero.
- **RSRQ** measures reference signal received quality. It compares reference power with total received power over a measurement bandwidth, with a scaling factor. A less negative value generally indicates better quality under comparable conditions.
- **SINR** compares the desired signal with interference plus noise. Higher is better. At 0 dB the desired power equals the combined interference and noise. At 10 dB it is ten times as large.

Android may show the prefix **SS** on NR readings. This means the measurements use synchronization signals. Keep the technology and measurement type consistent when comparing samples. A missing reading means unknown. Entering zero would give it a specific physical meaning.

## Practice

Compare two simulated NR samples from the same phone and band.

| Reading | Window | Desk |
|---|---|---|
| SS-RSRP | −92 dBm | −80 dBm |
| SS-RSRQ | −10 dB | −17 dB |
| SS-SINR | 19 dB | 2 dB |

The desk has stronger reference power. The window has a clearer signal relative to interference and noise. If you wanted to try a download, the window would be a reasonable first choice. To test that prediction, alternate positions several times using the same server and compare the middle result at each position.

## Common mistake

Avoid diagnosing congestion from one low SINR sample. Interference, reflections and a weak desired signal can all affect what you see. Even an excellent reading cannot measure how busy the remote server is. Report the observation separately from any proposed cause.

**Reference** — Android CellSignalStrengthNr methods getSsRsrp, getSsRsrq and getSsSinr.
