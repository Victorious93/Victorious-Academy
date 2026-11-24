---
{
  "id": 38,
  "title": "Threat models identity and segmentation",
  "level": 7,
  "visual": null,
  "references": [
    "S79",
    "S80"
  ],
  "quiz": [
    {
      "question": "What does authorization decide?",
      "options": [
        "What an authenticated identity may do",
        "Only whether bytes are encrypted",
        "Only which cable is used"
      ],
      "answer": 0,
      "explanation": "Identity, permission and transport protection are distinct controls."
    },
    {
      "question": "Why use per-device permissions for a sensor?",
      "options": [
        "To increase radio power",
        "To eliminate every route",
        "To limit its authority and blast radius"
      ],
      "answer": 2,
      "explanation": "A telemetry producer should not inherit unrelated administrative capability."
    },
    {
      "question": "Is private LAN location sufficient identity by itself?",
      "options": [
        "Only for addresses beginning with 10",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Network location does not establish device or user identity."
    }
  ]
}
---

## Learn

Identify assets and trust boundaries. Connect a threat to a specific control and test. Avoid treating network location as sufficient identity.

## Trust a request for a reason

A threat model identifies what matters, who or what can interact with it and which failures would cause harm. Start with assets such as service credentials, model files, personal data and device control. Draw where data crosses trust boundaries: phone to coordinator, sensor to broker and admin to management interface.

Authentication establishes an identity according to a mechanism. Authorization decides what that identity may do. Encryption protects a communication path under its assumptions. These controls complement each other. A device on a private LAN should not automatically gain every administrative capability.

Segmentation limits reachable paths and potential blast radius. Pair it with service-level identity and least privilege. A sensor can publish telemetry without receiving broad shell access. A worker can accept only supported tasks from the authenticated coordinator. Revocation should remove a retired or lost device's authority promptly.

"Zero trust" is a set of design principles, not a product that makes validation unnecessary. Consider identity, device posture, policy enforcement and continuing evaluation within a practical architecture. Do not put a complicated identity stack into a tiny offline lab unless the requirement justifies its maintenance and failure modes.

## Worked example

An ESP32 publishes a temperature reading to the Pi. Its credential grants only that topic or endpoint. Compromise of the sensor should not grant Pi administration or phone control. Network policy permits the sensor-to-service flow, and application policy limits its actions. A negative test attempts an unrelated endpoint and must be denied.

## Practice

For each asset in your capstone, list one threat, control, failure signal and verification. Include lost-device revocation, a stolen configuration backup and an unreachable identity dependency. Describe the recovery route without assuming all keys and dashboards remain available.

## Common mistake

A long password does not compensate for a service that accepts unauthenticated commands through another interface. Inventory all reachable administration paths.

## Evidence to keep

A threat-control-test table and a device revocation procedure. Reading: S79, S80.
