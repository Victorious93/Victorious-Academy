---
{
  "id": 11,
  "title": "Static routing and longest prefix match",
  "level": 2,
  "visual": null,
  "format": "cards",
  "hook": "Choose among overlapping routes with longest prefix match, and check the return path.",
  "evidence": "desk-checked",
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

## Five routes match one packet. Which one wins?

**You'll learn** to choose among overlapping destination prefixes, tell route selection apart from preference and metrics, and verify the return path.

## Try it: pick the route

::: {.vblock data-type="predict" data-id="l11-c2"}
**Predict:** Installed routes: 0.0.0.0/0 via C, 10.0.0.0/8 via A, 10.20.0.0/16 via B, 10.20.4.0/24 via D, 10.20.4.128/25 via E. Which next hop carries traffic to 10.20.4.130?

- B
- D
- E

```json
{"answer":2,"why":"10.20.4.130 matches all five routes, and 10.20.4.128/25 is the most specific. Removing the /25 would send it via D, and removing D as well would send it via B."}
```
:::

## Longest prefix match

A routing table describes how to reach destination prefixes. A route may name an outgoing interface and a next hop. A directly connected route commonly appears when an interface gets an address and prefix.

A **default route**, 0.0.0.0/0 for IPv4 or ::/0 for IPv6, matches destinations with no more specific matching route.

Forwarding uses the **longest prefix match** among installed routes. A /24 is more specific than a /16, which is more specific than a default.

**Takeaway:** The longest matching prefix wins first.

## Walk the lookup

| Destination | Most specific match | Next hop |
|---|---|---|
| 10.20.4.9 | 10.20.4.0/24 | D |
| 10.20.4.130 | 10.20.4.128/25 | E |
| 10.20.9.9 | 10.20.0.0/16 | B |
| 10.30.1.1 | 10.0.0.0/8 | A |
| 198.51.100.7 | 0.0.0.0/0 | C |

::: {.vblock data-type="microcheck" data-id="l11-c4q"}
Using the table, which next hop carries traffic to 10.20.9.9?

- A
- B
- C

```json
{"answer":1,"explanation":"10.20.9.9 matches 10.20.0.0/16 via B, which is more specific than 10.0.0.0/8 and the default."}
```
:::

## Metrics and preference

When two routes name the **same prefix**, Linux uses the one with the lowest **metric**. Software running several routing protocols needs one more rule, usually called administrative distance or preference.

Neither a metric nor a preference can make a short prefix beat a longer one. Metrics only break ties among routes with the same prefix.

Policy routing can select a different table before the lookup, and equal-cost multipath can provide several next hops.

## Reading `ip route`

```text
default via 10.10.0.1 dev eth0
10.10.0.0/24 dev eth0 proto kernel scope link src 10.10.0.10
10.20.0.0/16 via 10.10.0.1 dev eth0 metric 100
```

The first line is the default route. The second was created by the kernel and has no `via`, because it is directly connected. The third is a static route to the same gateway.

The next hop named by `via` must itself be reachable through a connected route. `ip route get` asks how Linux would route one destination; it does not prove the destination or its return path works.

::: {.vblock data-type="steps" data-id="l11-c6"}
1. Add a route with `ip route add`.
2. Check it with `ip route` and `ip route get`.
3. Remove it with `ip route del`.
4. Keep it across reboots in the network configuration.

```json
{"steps":[{"title":"1. Add","detail":"ip route add 10.20.0.0/16 via 10.10.0.1 dev eth0 installs a route. Routes added this way disappear at reboot."},{"title":"2. Check","detail":"ip route shows the table; ip route get asks which route Linux would use for one destination from the current context."},{"title":"3. Remove","detail":"ip route del with the same prefix removes it. Write the exact restore command before you delete anything."},{"title":"4. Keep","detail":"To keep a route, put it in the network configuration, such as Netplan routes with to and via. Apply a remote change with netplan try so it reverts if it cuts you off."}]}
```
:::

## Return paths and special routes

Every conversation needs a route in both directions, and the reply uses the replier's table, not yours. Reverse-path filtering drops packets whose source would not be reached through the arrival interface, which also breaks genuinely asymmetric paths.

A host forwards between its interfaces only when forwarding is enabled (`sysctl net.ipv4.ip_forward`). A wrong subnet mask can make a host ARP for a destination that should go to a router.

::: {.vblock data-type="compare" data-id="l11-c7"}
- **Blackhole:** silently discards matching packets.
- **Unreachable:** discards them and returns an ICMP error.

```json
{"items":[{"name":"Blackhole route","summary":"Silently discards matching packets.","specs":{"Reply to sender":"None"},"bestFor":"A summary boundary, so traffic for an unbuilt part of the summary does not loop"},{"name":"Unreachable route","summary":"Discards matching packets and returns an ICMP error.","specs":{"Reply to sender":"ICMP error"},"bestFor":"A summary boundary where the sender should learn the destination is unreachable"}]}
```
:::

## Lab: predict, then check

In the lab, predict the output of `ip netns exec vn-client ip route get 10.20.0.10`, then read it. Inspect the server's route back to 10.10.0.10. In Lab 04, remove and restore the client default route inside its namespace with the exact rollback command.

## Common mistake → Quick fix

**Mistake:** Treating an outbound route and a request sent onto the wire as proof of a working conversation.

**Quick fix:** Check that the receiver has a viable response path and that policy allows it.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l11-c9"}
- **Longest prefix match:** the most specific installed match wins.
- **Default route:** 0.0.0.0/0 (IPv4), ::/0 (IPv6).
- **Metrics and preference:** only break ties between routes for the same prefix.
- **Next hop:** must be reachable through a connected route.
- **Return path:** the reply uses the replier's table.
:::
