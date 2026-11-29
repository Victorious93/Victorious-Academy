---
{
  "id": 3,
  "title": "Diagnose connectivity and plan an Android peer",
  "tier": "Advanced",
  "references": [
    "S51",
    "S158",
    "S159"
  ],
  "quiz": [
    {
      "question": "What is the first check for an intended tunnel destination?",
      "options": [
        "Rotate both keys",
        "Change every firewall rule",
        "Inspect the selected route"
      ],
      "answer": 2,
      "explanation": "A route lookup shows the chosen interface."
    },
    {
      "question": "What supports the peer-authentication stage?",
      "options": [
        "A recent handshake after generating test traffic",
        "The app icon alone",
        "A browser tab title"
      ],
      "answer": 0,
      "explanation": "The handshake is protocol-level evidence."
    },
    {
      "question": "What should the Android Endpoint identify?",
      "options": [
        "The phone's private key",
        "A Linux underlay address and port reachable from the phone",
        "An inaccessible host-only VM address"
      ],
      "answer": 1,
      "explanation": "Endpoint requires a usable transport path."
    },
    {
      "question": "Which address does the Linux peer assign to the phone's public key?",
      "options": [
        "The remote default route shared with all peers",
        "A public key from another device",
        "Its own distinct 10.203.0.3/32 in this design"
      ],
      "answer": 2,
      "explanation": "A separate peer needs a unique assigned prefix."
    },
    {
      "question": "When can a keepalive help?",
      "options": [
        "An existing NAT mapping needs to stay available during idle periods",
        "Underlay connectivity never existed",
        "Every device uses the same private key"
      ],
      "answer": 0,
      "explanation": "Keepalive maintains a working mapping."
    },
    {
      "question": "Which check follows a healthy handshake and failed HTTP request?",
      "options": [
        "Ignore the reported failure",
        "Verify the intended TCP listener and access rules",
        "Replace all VPN keys immediately"
      ],
      "answer": 1,
      "explanation": "Application access requires its own listener and firewall checks."
    },
    {
      "question": "What does a successful ping confirm?",
      "options": [
        "All applications can authenticate",
        "The default route must use the VPN",
        "The tested ICMP exchange worked for that path"
      ],
      "answer": 2,
      "explanation": "The observation is limited to ICMP and the measured path."
    }
  ]
}
---

## In plain words

An enabled tunnel, a handshake, and an application response answer different questions. Check them in order and write down what each result proves.

## Learn

Start with the intended destination and run a route lookup. For the Ubuntu lab, `ip route get 10.203.0.2` on A should name the WireGuard interface. Check the underlay endpoint route independently. Send a small authorized packet to the overlay address, then inspect `sudo wg show wg-academy latest-handshakes` and `sudo wg show wg-academy transfer`. An idle peer can have no recent handshake until there is traffic. A successful handshake supports the exchange of authenticated transport traffic.

After the handshake, test the actual application and protocol you need. A successful ping measures an ICMP exchange. An HTTP listener, file service, or administration interface has its own bind addresses and policy. Confirm that the chosen service is reachable through the tunnel interface. Keep the stages separate when debugging so you can tell which layer failed and which layer still provides independent evidence.

## Going deeper

For Android, get the WireGuard client from an official source. Give the phone a distinct key and separate overlay address, such as `10.203.0.3`. On a reachable Linux peer, associate the phone's public key with `10.203.0.3/32`. On Android, use the Linux peer's public key, a reachable underlay endpoint, and an allowed host route for the Linux peer's tunnel address. The phone needs a path to the underlay. A VM's host-only address usually uses a network that your phone cannot reach directly. Begin on an owned LAN with a reachable server before planning more complicated routing.

A peer behind NAT can sometimes keep an existing idle mapping reachable by configuring `PersistentKeepalive`. Use it when required for a verified design. Compare the endpoint route and current handshake after switching access networks. Record the exact time and expected IP address in your test notes so a change is distinguishable from an older connection that no longer represents the current path.

## Worked example

The Linux peer and Android phone report a recent handshake. The phone receives an echo reply from the intended tunnel address, but a request for an approved HTTP service times out. Check the service's bind address and the firewall policy on the Linux WireGuard interface for that port. Keep the handshake and ping observations alongside the application failure in the report.

## Practice

1. In the two-peer lab or on paper, list a healthy and failing outcome for each of route, handshake, and application.
2. For a synthetic failure where the overlay route selects Wi-Fi, write the first two prefix or route records you would inspect.
3. Create a phone peer plan with its own public key identifier, allowed destination, and reachable LAN endpoint. Protect configuration secrets on both devices.
4. Add a positive test for a known application and a control outside the expected tunnel route. Record which devices and trust boundaries need a firewall decision.

## Common mistake

Changing keys, routes, and firewall rules at once. Measure one stage, choose one evidence-based change, and repeat the same observation.

## References

- [WireGuard quick start and keepalive](https://www.wireguard.com/quickstart/)
- [Official WireGuard Android and Linux installation](https://www.wireguard.com/install/)
