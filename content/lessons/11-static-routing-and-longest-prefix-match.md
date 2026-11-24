---
{
  "id": 11,
  "title": "Static routing and longest prefix match",
  "level": 2,
  "visual": null,
  "references": [
    "S20",
    "S21"
  ],
  "quiz": [
    {
      "question": "Which installed route wins for 10.20.4.9: /8, matching /16 or default?",
      "options": [
        "The default",
        "Whichever name is shortest",
        "The matching /16"
      ],
      "answer": 2,
      "explanation": "Longest-prefix match selects the most specific relevant destination prefix."
    },
    {
      "question": "What does ip route get show?",
      "options": [
        "The local route decision for a destination",
        "The remote host's password policy",
        "Proof that the remote service answered"
      ],
      "answer": 0,
      "explanation": "The query describes local selection and does not test the complete conversation."
    },
    {
      "question": "Why verify the response route?",
      "options": [
        "Replies need a viable return path",
        "TCP creates every missing route",
        "ARP crosses every network"
      ],
      "answer": 0,
      "explanation": "Successful delivery in one direction does not establish delivery in the other."
    }
  ]
}
---

## Learn

Choose among overlapping destination prefixes. Distinguish route selection from administrative preference and metrics. Verify the return path.

## Follow the most specific installed route

A routing table describes how to reach destination prefixes. A route may identify an outgoing interface and a next hop. A directly connected route commonly appears when an interface receives an address and prefix. A default route, 0.0.0.0/0 for IPv4 or ::/0 for IPv6, matches destinations without a more specific matching route.

Forwarding ordinarily uses longest prefix match among relevant installed routes. A /24 match is more specific than a /16 match, which is more specific than a default. Preferences and metrics help decide which candidate route for the same prefix gets installed or used; they do not make a broad route defeat a more specific destination match. Policy routing can select a different routing table before the lookup, and equal-cost multipath can provide several next hops.

A route's next hop must itself be reachable through the appropriate link or recursive resolution. A wrong subnet mask can make a host ARP for a destination that should be sent to a router. An asymmetric path can work, but stateful devices and reverse-path checks can make asymmetry operationally significant.

Use `ip route` to inspect IPv4 routes, `ip -6 route` for IPv6, and `ip route get` to ask how Linux would route a specific destination from the current context. This is a local decision query, not proof that the destination or its return path works.

## Worked example

Installed routes include 10.0.0.0/8 via A, 10.20.0.0/16 via B and default via C. Traffic for 10.20.4.9 uses B. Traffic for 10.30.4.9 uses A. Traffic for 198.51.100.7 uses C. If 10.20.4.0/24 appears via D, that route becomes the most specific match for the first destination.

## Practice

In the lab, run `ip netns exec vn-client ip route get 10.20.0.10`. Predict the output before reading it. Then inspect the server's route back to 10.10.0.10. In Lab 04, deliberately remove and restore the client default route inside its namespace, using the exact rollback command provided.

## Common mistake

An outbound route and a successful request sent onto the wire do not establish a working conversation. The receiver needs a viable response path and applicable policy.

## Evidence to keep

Forward and return route decisions with matching prefixes highlighted. Reading: S20, S21.
