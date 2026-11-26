---
{
  "id": 6,
  "title": "Securing and updating devices in the field",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why should every device have unique credentials?",
      "options": [
        "One stolen device does not expose the whole fleet",
        "It saves memory",
        "Wi-Fi requires it"
      ],
      "answer": 0,
      "explanation": "Shared secrets scale a single compromise."
    },
    {
      "question": "What does flash encryption protect against?",
      "options": [
        "Wi-Fi interference",
        "Reading firmware and secrets from a device with physical access",
        "Low battery"
      ],
      "answer": 1,
      "explanation": "Encrypted flash resists extraction."
    },
    {
      "question": "Why is an OTA rollback important?",
      "options": [
        "It speeds downloads",
        "It disables TLS",
        "A failed update can revert to the previous working image"
      ],
      "answer": 2,
      "explanation": "Without rollback a bad update can brick the device."
    },
    {
      "question": "What is wrong with turning off certificate verification?",
      "options": [
        "You lose protection against impersonation",
        "It uses more power",
        "Nothing"
      ],
      "answer": 0,
      "explanation": "Encryption without authentication of the peer is weak."
    },
    {
      "question": "What does secure boot do?",
      "options": [
        "Speeds up boot",
        "Allows only signed firmware to run",
        "Encrypts Wi-Fi"
      ],
      "answer": 1,
      "explanation": "It prevents unauthorised firmware from executing."
    },
    {
      "question": "Why practise secure boot settings on spare boards first?",
      "options": [
        "They are free",
        "They need a licence",
        "Some are one-way and mistakes can brick a device"
      ],
      "answer": 2,
      "explanation": "Irreversible settings deserve rehearsal."
    }
  ]
}
---

## In plain words

A connected device is a house with a doorbell that anyone in the street can press. Locks, unique keys and a safe way to deliver repairs keep it yours.

## Learn

An IoT device is a computer that people forget about, often on a network with valuable machines. Security therefore starts with design, not afterwards. Think in layers, as in the [Security+ track](#track/security-plus/5).

**Identity and secrets.** Give every device a **unique identity and credentials**; a shared password flashed into every unit means one stolen device compromises all. Do not hard-code secrets in firmware you publish; the flash can be read from a device in someone's hands. Store provisioning data in the **NVS** (non-volatile storage) partition or provision per device at manufacture.

**Transport security.** Use **TLS** for MQTT and HTTP, and **verify the server's certificate** instead of disabling checks to "make it work"; unverified TLS protects against eavesdropping but not against impersonation. Plan for certificate expiry.

**Protecting the firmware.** The ESP32 supports **secure boot** (only signed firmware runs) and **flash encryption** (the code in flash is encrypted), which protect against tampering and extraction by someone with physical access. Enabling them is a one-way decision on many parts, so practise on spare boards and read the current Espressif documentation carefully before enabling them on a product. Turn off debug interfaces you do not need in production.

**Updates.** A device you cannot update is a device you cannot fix. **OTA (over-the-air) updates** download new firmware over the network into a second partition and switch to it, with a **rollback** to the previous image if the new one fails to boot. Sign updates, serve them over TLS, and test the failure path (power loss mid-update).

**Reduce attack surface.** Do not run services you do not need, require authentication on every control endpoint, validate all input, and keep dependencies updated.

## Worked example

Threat-model a smart door sensor: an attacker on the Wi-Fi could spoof it, one with physical access could read the flash, and a bad update could brick it. Controls: per-device MQTT credentials with TLS, flash encryption and secure boot on production units, signed OTA with rollback. Writing the threats first makes every control justified.

## Going deeper: a simple threat model template

Before you ship, answer six questions in writing. **What does this device control or reveal?** **Who can reach it** (network, radio, physically)? **What is the worst case** if it is controlled by someone else? **What secrets does it hold**, and where? **How will it be updated**, and what happens when an update fails? **How will you know it has been tampered with or is offline?** Each answer should map to a control you have actually implemented. If an answer is "we will deal with that later", the device is not ready for anywhere you cannot easily reach it.

## Practice

1. Write a three-column table: threat, impact, control for a device you are building.
2. List the secrets a device holds and where each is stored.
3. Describe your OTA failure test (power cut at 50% download) and expected result.

## Common mistake

Disabling certificate verification to get TLS working. The connection is encrypted but you no longer know who you are talking to.
