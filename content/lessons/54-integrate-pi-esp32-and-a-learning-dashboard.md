---
{
  "id": 54,
  "title": "Integrate Pi ESP32 and a learning dashboard",
  "level": 9,
  "visual": null,
  "references": [
    "S97",
    "S103",
    "S106"
  ],
  "quiz": [
    {
      "question": "What should a dashboard show after a device disconnects?",
      "options": [
        "A clear failed or stale state",
        "A fabricated healthy reading",
        "An unchanged value labeled current forever"
      ],
      "answer": 0,
      "explanation": "The last known value needs freshness context and actual failure evidence."
    },
    {
      "question": "Should a read-only telemetry collector automatically gain shell control?",
      "options": [
        "Only when on a private LAN",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Observation and control require separate authority."
    },
    {
      "question": "Does a simulated endpoint verify electrical compatibility?",
      "options": [
        "Yes",
        "Only if the UI looks realistic",
        "No"
      ],
      "answer": 2,
      "explanation": "Simulation can test software behavior while leaving physical properties unverified."
    }
  ]
}
---

## Learn

Trace an embedded system end to end. Keep control paths separate from telemetry. Demonstrate recovery after a device disconnects.

## Build a small observable system

An integrated project can use an ESP32 as a simple telemetry endpoint and a Pi or PC as collector and dashboard host. Begin with the non-sensitive `/health` endpoint before adding sensors or commands. Record device identity, address, service path and expected response. Stable naming or a reservation prevents an address change from looking like a firmware failure.

The included collector reads a user-specified local lab HTTP URL with a timeout and a bounded response size, then records timestamp, outcome and latency. It is a practice polling tool, not a production identity system. For deployment beyond the isolated lab, add authenticated TLS, per-device permissions, integrity checks and a maintained update path.

Separate observation from control. A dashboard that displays uptime should not need authority to reboot the device or run shell commands. If you later add control, define allowed operations, authentication, replay handling, rate limits and audit records. A compromised sensor should not become unrestricted access to the collector.

## Worked system

ESP32 joins the test AP and exposes the health marker. The collector reaches it from an allowed segment and records successful reads. Disconnecting the board produces a clear timeout record rather than a fabricated healthy value. Reconnection creates fresh evidence. The dashboard should label old data as old instead of silently presenting the last result as current.

## Practice

Use Lab 23 to connect one physical board if available. Submit a sequence showing normal operation, a disconnect, a failed check and recovery. If using a simulated endpoint, label it simulated and explain what electrical, wireless and firmware behavior remains untested. Do not claim a physical integration from a browser mock-up.

## Level 9 gate

Explain your board's electrical and network capabilities, show one service request and describe recovery and identity. A software-only learner can pass the conceptual gate, but the physical-hardware evidence remains pending until tested on actual equipment. Reading: S97, S103, S106.
