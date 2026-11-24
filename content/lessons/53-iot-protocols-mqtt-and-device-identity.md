---
{
  "id": 53,
  "title": "IoT protocols MQTT and device identity",
  "level": 9,
  "visual": null,
  "references": [
    "S79",
    "S106"
  ],
  "quiz": [
    {
      "question": "What does an MQTT topic name alone provide?",
      "options": [
        "Guaranteed publisher trust",
        "A routing label, not authorization",
        "End-to-end encryption"
      ],
      "answer": 1,
      "explanation": "Access policy must explicitly govern publish and subscribe authority."
    },
    {
      "question": "What application issue can QoS 1 require handling?",
      "options": [
        "No reconnects ever",
        "Duplicate delivery",
        "A universal exactly-once physical action"
      ],
      "answer": 1,
      "explanation": "At-least-once semantics require duplicate-aware application behavior where it matters."
    },
    {
      "question": "Why timestamp or sequence telemetry?",
      "options": [
        "To recognize stale or duplicate readings",
        "To increase antenna gain",
        "To replace identity"
      ],
      "answer": 0,
      "explanation": "Freshness and ordering are application properties beyond simple receipt."
    }
  ]
}
---

## Learn

Compare request-response with publish-subscribe. Explain MQTT quality-of-service limits. Assign each device a narrow application identity.

## Select semantics before a library

HTTP request-response works well for direct queries and simple device endpoints. MQTT uses a broker to distribute messages by topic between publishers and subscribers. The network path, broker availability and application semantics all affect delivery. A topic name alone does not create an authorization boundary.

MQTT quality-of-service levels specify delivery behavior on protocol links. QoS 0 is at most once, QoS 1 is at least once and QoS 2 uses a protocol exchange for exactly-once delivery within its defined scope. Do not convert that into a universal promise that a physical action happens exactly once across every crash or application retry. Use message IDs and application state where duplicates matter.

A retained message and a persistent session solve different problems. Retained data supplies a stored topic value to an appropriate new subscriber; session state concerns a client's ongoing protocol relationship under its configuration. Check your chosen broker and protocol version. Stale retained telemetry can be mistaken for a current reading unless timestamps and validity are explicit.

Assign per-device identities and restrict what they may publish and subscribe to. Encrypt and authenticate the service path when real credentials or data cross untrusted boundaries. Devices need a way to enroll, renew credentials and revoke lost units. A certificate check that ignores hostname or chain validation weakens the intended trust.

## Worked example

Sensor A publishes to `lab/sensor-a/temperature`, while a dashboard subscribes to the intended telemetry topics. Sensor A cannot publish a command to an actuator topic. A negative test verifies that policy. Each reading contains a device ID, timestamp or monotonic sequence and value, allowing the receiver to distinguish stale or duplicate information.

## Practice

Design the topic and permission table for two sensors and one dashboard. No broker installation is required for the paper exercise. If you deploy one, use the broker's current official authentication and TLS documentation; do not copy an unauthenticated internet-facing sample. Add disconnect, duplicate and stale-reading cases to the test plan.

## Common mistake

Transport delivery does not establish application meaning. An acknowledged temperature value may still be stale or from a misconfigured sensor.

## Evidence to keep

A topic policy and a message-state design with failure tests. Reading: S106, S79.
