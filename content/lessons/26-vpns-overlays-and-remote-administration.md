---
{
  "id": 26,
  "title": "VPNs overlays and remote administration",
  "level": 5,
  "visual": null,
  "references": [
    "S51",
    "S52"
  ],
  "quiz": [
    {
      "question": "Does a VPN handshake prove the application subnet is reachable?",
      "options": [
        "Only for TCP",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Routing, receiving policy and service health still need tests."
    },
    {
      "question": "What distinguishes a split tunnel?",
      "options": [
        "All application data is automatically anonymous",
        "Selected destinations use the tunnel",
        "No routes are involved"
      ],
      "answer": 1,
      "explanation": "The actual selected routes determine which traffic enters the protected path."
    },
    {
      "question": "What is necessary when retiring a VPN peer?",
      "options": [
        "Only rename its icon",
        "Revoke its identity and verify loss of intended access",
        "Only clear the browser history"
      ],
      "answer": 1,
      "explanation": "Key and policy lifecycle is part of the access design."
    }
  ]
}
---

## Learn

Separate encryption, routing and access control. Explain split-tunnel and full-tunnel behavior. Plan key distribution and revocation.

## A protected path still needs a destination policy

A VPN creates a protected logical connection over another network. It can protect traffic in transit between its configured endpoints. It does not automatically authorize every peer to access every service, secure a compromised endpoint or anonymize all activity. Draw the tunnel endpoints and the traffic that enters it.

A split tunnel carries selected destinations through the VPN. A full tunnel normally directs broad or default traffic through it, subject to implementation and local exceptions. DNS behavior, IPv6 and overlapping routes can create differences between the intended and actual path. Verify both families and the selected resolver.

WireGuard associates peer public keys with allowed IP ranges. Those ranges take part in peer selection and source validation, but host routes still need to deliver traffic to the interface; helper tools may create routes. This distinction matters when configuring with raw `wg` and `ip` commands. Use unique keys, protect private material and remove a peer when it is retired.

An overlay coordinator can help peers find and authorize each other. A management service, relay and encrypted data path are different components. Self-hosting a coordination plane is an operational responsibility, not proof of stronger security by itself. Select it based on your trust and maintenance requirements.

## Worked example

A phone needs access to a Pi telemetry dashboard only. Route the service subnet through the overlay, restrict the Pi's firewall to the intended management or application flows and use application authentication. Test that an unapproved peer cannot reach it. A broad 0.0.0.0/0 route and an all-ports allow rule would grant more access than this requirement needs.

## Practice

Complete Lab 13's peer and route plan. Identify private-key storage, peer revocation, DNS path and a recovery method if the tunnel is down. Do not put example keys from a book into a real deployment. The lab generates fresh keys locally when WireGuard is available.

## Common mistake

A successful tunnel handshake does not establish that the application subnet is routed correctly or that the receiving firewall accepts it.

## Evidence to keep

A tunnel trust diagram and a route-and-policy verification matrix. Reading: S51, S52.
