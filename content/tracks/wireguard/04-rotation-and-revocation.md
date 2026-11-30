---
{
  "id": 4,
  "title": "Verify peer rotation and revocation",
  "tier": "Pro",
  "references": [
    "S51",
    "S158",
    "S81"
  ],
  "quiz": [
    {
      "question": "Which access path should be available before changing the lab interface?",
      "options": [
        "An independent VM console",
        "Only the tunnel being changed",
        "A console requiring the retired peer"
      ],
      "answer": 0,
      "explanation": "An independent management path remains available if the tunnel drops."
    },
    {
      "question": "What identifies the retired peer in WireGuard configuration?",
      "options": [
        "Its display name alone",
        "Its exact public key",
        "Its ordinary notification channel"
      ],
      "answer": 1,
      "explanation": "Public keys identify peer records."
    },
    {
      "question": "Why use a distinct overlay address during staged testing?",
      "options": [
        "To make the test address private forever",
        "To disable existing service access automatically",
        "To avoid conflicting host assignments"
      ],
      "answer": 2,
      "explanation": "Unique addresses keep peer mapping clear during staging."
    },
    {
      "question": "Which check proves removal survives startup?",
      "options": [
        "Inspect persistent state and verify the live peer list after restart",
        "Look at an old transfer counter",
        "Check the device wallpaper"
      ],
      "answer": 0,
      "explanation": "Restart verifies configuration-derived peer state."
    },
    {
      "question": "What is useful proof for the replacement?",
      "options": [
        "A label in the register alone",
        "A valid handshake and a successful intended service request",
        "A file containing both private keys"
      ],
      "answer": 1,
      "explanation": "A handshake and service check cover separate layers."
    },
    {
      "question": "When can immediate revocation take priority over staged rotation?",
      "options": [
        "The client theme changed",
        "The owner renamed a lab worksheet",
        "An authorized peer device was lost"
      ],
      "answer": 2,
      "explanation": "A lost endpoint remains a useful identity until revoked."
    },
    {
      "question": "What belongs in the ordinary evidence record?",
      "options": [
        "Public peer identifier, old and new access decisions, and measured times",
        "A raw private-key export",
        "An arbitrary firewall rule copied from elsewhere"
      ],
      "answer": 0,
      "explanation": "Public evidence supports review without disclosing practical secrets."
    }
  ]
}
---

## In plain words

Access to a WireGuard tunnel belongs to a specific peer identity. When a device is replaced or lost, take action on its exact peer key. Verify the approved replacement or surviving peer separately.

## Learn

Maintain a peer register containing the approved device label, owner, public key, permitted prefixes, and purpose. Have an independent management path before changing a tunnel used for access. In this course you can use a local VM console. A key removal changes traffic for the selected running peer. The persistent interface configuration controls what happens after a restart. Verify both to keep an old identity from returning.

Scheduled rotation and immediate revocation have different operational needs. A scheduled replacement can be staged with a new public key and a distinct address, tested, and then made authoritative. Loss of a device can justify immediate removal under the owner's approved procedure. Document the situation, who authorized it, and what access should remain. Never expose a private key as proof of its removal.

## Going deeper

Use two verification cases. A positive check proves that a known-good retained or replacement peer still handshakes and reaches the approved application route. A removal check shows that the retired key is absent from live and persistent peer state. If your test requires restarting the dedicated lab tunnel, reconnect through the independent console. Repeat the two checks after the tunnel starts from its saved configuration.

Keep routes bound to the right identities. A temporary staged replacement should use a distinct address when both peer records are active. Duplicate allowed host prefixes make comparisons harder and can direct traffic to an unexpected peer. Write down the selection criteria, the expected new route, and your rollback conditions. Use the owner's change process for any production configuration and measure the result on the specific systems affected.

## Worked example

A lab phone at `10.203.0.3/32` is retired. A new phone uses its own key and an unused `10.203.0.4/32`. The operator tests the replacement, confirms the old public key against the register, and removes the old peer block from the persistent configuration. With the lab console open, `sudo wg set wg-academy peer OLD_PUBLIC_KEY remove` removes the live peer when the operator substitutes the exact old public key. Traffic for that selected identity is cut immediately. The operator checks the remaining live peers and verifies the desired configuration after a controlled restart.

## Practice

1. Write a two-peer register with one approved identity and one retired identity. Use fictional key labels if working offline.
2. Specify a local path that would still work if the tunnel disconnects and define a minimum positive service check.
3. Create a verification record for running peers and persistent peer blocks before and after the proposed change.
4. Add a controlled restart to the lab plan and write what you would do if the retired key returns or the approved peer loses access.
5. Record a report with the named owner, scope, deployed change, and verification times. Keep private keys out of the evidence.

## Common mistake

Assuming a live removal survives restart. Inspect both sources of peer state and verify the expected post-restart result in the controlled lab.

## References

- [WireGuard quick start](https://www.wireguard.com/quickstart/)
- [wg-quick manual](https://git.zx2c4.com/wireguard-tools/about/src/man/wg-quick.8)
