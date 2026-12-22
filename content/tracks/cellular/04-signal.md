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
    },
    {
      "question": "What is the median of 12, 48 and 15 Mbps?",
      "options": [
        "48 Mbps",
        "15 Mbps",
        "12 Mbps"
      ],
      "answer": 1,
      "explanation": "After sorting, the middle result is 15."
    },
    {
      "question": "A test switches to Wi-Fi. How should you handle the sample?",
      "options": [
        "Treat it as NR",
        "Record a zero cellular speed",
        "Label it separately"
      ],
      "answer": 2,
      "explanation": "The transport changed during the comparison."
    }
  ]
}
---

## In plain words

When data feels slow, start by separating three ideas. How much signal reaches the phone? How clearly can the phone hear it? How much data gets through? The first two describe the radio link. Only the last one directly measures what you experience while using an app.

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

## Going deeper

### Make a fair comparison

Suppose you record three downloads at the desk. The results in megabits per second are 12, 48 and 15. Sort them into 12, 15 and 48. The middle value, or median, is 15. At the window the results are 22, 18 and 20. The median there is 20. A person who remembered only the fastest single result would have picked the desk.

This small sample suggests a better typical result at the window during the test. It cannot tell you whether the same pattern holds during the evening rush. Repeat the comparison later if the decision matters. Use the sample numbers here to avoid spending mobile data.

Keep a short log of the time, position, serving band and measurement type. If one test switched to Wi-Fi or changed from n71 to n41, label that trial separately. You can still compare the overall experience in each room, but you have lost the ability to isolate how position affected a single cellular band.

## Common mistake

Avoid diagnosing congestion from one low SINR sample. Interference, reflections and a weak desired signal can all affect what you see. Even an excellent reading cannot measure how busy the remote server is. Report the observation separately from any proposed cause.

**Reference** — Android CellSignalStrengthNr methods getSsRsrp, getSsRsrq and getSsSinr.
