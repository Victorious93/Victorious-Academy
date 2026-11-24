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
    },
    {
      "question": "Routes: 10.0.0.0/8 via A, 10.20.0.0/16 via B, 10.20.4.0/24 via D, 10.20.4.128/25 via E, default via C. Where does a packet for 10.20.4.130 go?",
      "options": [
        "D",
        "C",
        "E"
      ],
      "answer": 2,
      "explanation": "All four non-default routes match, and the /25 is the most specific, so the packet goes via E."
    },
    {
      "question": "Two routes name the same prefix: one with metric 100 via A and one with metric 200 via B. Which does Linux prefer?",
      "options": [
        "The route via A, because it has the lower metric",
        "The route via B, because it has the higher metric",
        "Both are used alternately"
      ],
      "answer": 0,
      "explanation": "For the same prefix the lowest metric wins. Equal-cost multipath is a separate configuration."
    },
    {
      "question": "What does a blackhole route do?",
      "options": [
        "Forwards matching packets to the default gateway",
        "Silently discards matching packets",
        "Returns an ARP reply"
      ],
      "answer": 1,
      "explanation": "A blackhole route discards traffic without notifying the sender. An unreachable route also discards but returns an ICMP error."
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

## Reading `ip route`

On a Linux host the table might look like this:

```text
default via 10.10.0.1 dev eth0
10.10.0.0/24 dev eth0 proto kernel scope link src 10.10.0.10
10.20.0.0/16 via 10.10.0.1 dev eth0 metric 100
```

The first line is the default route. The second was created by the kernel when the interface received its address, and it has no `via` because the destination is directly connected. The third is a static route that sends a more specific prefix to the same gateway. The next hop named by `via` must itself be reachable through a connected route; a gateway outside every connected prefix is a common configuration error.

## Metrics and preference

When two routes name the same prefix, Linux uses the one with the lowest metric. Software that runs several routing protocols at once needs one more rule for choosing between protocols, usually called administrative distance or preference. Neither a metric nor a preference can make a short prefix beat a longer one: the longest matching prefix wins first, and metrics only break ties among routes with the same prefix.

## Walking the lookup

Take five installed routes: 0.0.0.0/0 via C, 10.0.0.0/8 via A, 10.20.0.0/16 via B, 10.20.4.0/24 via D, 10.20.4.128/25 via E. Here is the result for several destinations.

| Destination | Most specific match | Next hop |
|---|---|---|
| 10.20.4.9 | 10.20.4.0/24 | D |
| 10.20.4.130 | 10.20.4.128/25 | E |
| 10.20.9.9 | 10.20.0.0/16 | B |
| 10.30.1.1 | 10.0.0.0/8 | A |
| 198.51.100.7 | 0.0.0.0/0 | C |

Notice that 10.20.4.130 matches all five routes, since the default route matches everything, and the /25 is the most specific of them. Removing the /25 would send the same packet via D, and removing D as well would send it via B.

## Adding, removing and keeping routes

`ip route add 10.20.0.0/16 via 10.10.0.1 dev eth0` installs a route and `ip route del` with the same prefix removes it. Routes added this way disappear at reboot. To keep one, put it in the network configuration. On systems that use Netplan (reference S09) it looks like this:

```yaml
network:
  version: 2
  ethernets:
    eth0:
      addresses: [10.10.0.10/24]
      routes:
        - to: 10.20.0.0/16
          via: 10.10.0.1
```

Apply a remote change with `netplan try` so that it reverts on its own if it cuts you off. A host forwards packets between its interfaces only when forwarding is enabled: `sysctl net.ipv4.ip_forward` shows the current value, and `sysctl -w net.ipv4.ip_forward=1` enables it until reboot. A namespace that plays the router needs this, or traffic reaches it and stops.

## Return paths and special routes

Every conversation needs a route in both directions, and the reply uses the replier's table, not yours. Some systems also check that a packet's source address would be reached through the interface it arrived on and drop it if not; this reverse-path filtering protects against spoofing and also breaks genuinely asymmetric paths. Linux supports special route types as well (reference S20). A blackhole route silently discards matching packets, while an unreachable route discards them and returns an ICMP error. Both are useful at a summary boundary, so that traffic for a part of the summary that you have not built does not loop.

## Worked example

Installed routes include 10.0.0.0/8 via A, 10.20.0.0/16 via B and default via C. Traffic for 10.20.4.9 uses B. Traffic for 10.30.4.9 uses A. Traffic for 198.51.100.7 uses C. If 10.20.4.0/24 appears via D, that route becomes the most specific match for the first destination.

## Practice

In the lab, run `ip netns exec vn-client ip route get 10.20.0.10`. Predict the output before reading it. Then inspect the server's route back to 10.10.0.10. In Lab 04, deliberately remove and restore the client default route inside its namespace, using the exact rollback command provided.

Predict, then check with `ip route get`, which route would carry traffic to 10.20.4.130 in the five-route table above, and what changes when you delete the /25 route inside a namespace. Write the exact restore command before you delete anything. Then open the packet simulator, remove the client's default gateway and note which of the two scenarios still works.

## Common mistake

An outbound route and a successful request sent onto the wire do not establish a working conversation. The receiver needs a viable response path and applicable policy.

## Evidence to keep

Forward and return route decisions with matching prefixes highlighted. Reading: S20, S21, S09.
