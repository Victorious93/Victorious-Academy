---
{
  "id": 13,
  "title": "Plan VPN keys routes and revocation",
  "optionalPhysical": false
}
---

Prerequisites: Lesson 26. Design exercise with optional local key generation.

Choose an admin peer and a service peer. Define tunnel addresses, allowed destinations, firewall scope, DNS behavior and a recovery path. Draw what remains outside the tunnel. Explain the difference between the peer-selection range and the system route directing packets into an interface.

If WireGuard tools are installed, generate fresh local practice keys in a new private directory using the vendor's documented `wg genkey` and `wg pubkey` workflow. Do not publish the private output. No tunnel or firewall mutation is required for this gate.

Pass: a lost peer can be revoked without replacing every identity, and both successful and denied service tests are specified. Cleanup: remove disposable practice keys after the exercise if not used in a protected test deployment. Evidence: public identity map, route/policy matrix and revocation plan, with no private keys.
