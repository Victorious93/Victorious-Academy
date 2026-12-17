---
{
  "id": 25,
  "title": "Firewalls state and policy",
  "level": 5,
  "visual": "11-firewall-paths",
  "references": [
    "S48",
    "S49",
    "S50",
    "S275",
    "S279",
    "S274",
    "S277",
    "S276",
    "S278"
  ],
  "quiz": [
    {
      "question": "Which Linux firewall path handles traffic through the router?",
      "options": [
        "Input only",
        "DNS answer",
        "Forward"
      ],
      "answer": 2,
      "explanation": "Transit filtering differs from filtering traffic delivered to the router itself."
    },
    {
      "question": "What makes a policy test complete?",
      "options": [
        "Allowed and denied outcomes at the intended boundary",
        "Only a successful rule-load command",
        "Only counting the rules"
      ],
      "answer": 0,
      "explanation": "A loaded policy must be tested against its required behavior."
    },
    {
      "question": "Where is the course nftables ruleset applied?",
      "options": [
        "In every namespace automatically",
        "On the household gateway",
        "Inside vn-router"
      ],
      "answer": 2,
      "explanation": "The exercise isolates policy to its owned practice router."
    },
    {
      "question": "A base chain has policy drop. What happens to a packet that matches no rule in it?",
      "options": [
        "It is sent to the input chain instead",
        "It is discarded",
        "It is accepted and logged"
      ],
      "answer": 1,
      "explanation": "A drop policy discards any packet no rule accepted; an accept policy would let it continue (reference S279)."
    },
    {
      "question": "Which connection-tracking state describes the first packet of a flow the firewall has not seen before?",
      "options": [
        "new",
        "established",
        "related"
      ],
      "answer": 0,
      "explanation": "new is the first packet of an unseen flow; established flows have seen traffic both ways; related is a new flow tied to an existing one (reference S279)."
    },
    {
      "type": "multi",
      "question": "Which ICMPv6 messages does RFC 4890 say a firewall must not drop in transit?",
      "options": [
        "Packet Too Big",
        "Destination Unreachable",
        "Router Renumbering",
        "Time Exceeded (code 0)"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "Packet Too Big, Destination Unreachable and Time Exceeded code 0 are on the must-not-drop list; Packet Too Big is how IPv6 path MTU discovery works (reference S274)."
    },
    {
      "question": "Why put a limit rate match in front of a log statement on a drop rule?",
      "options": [
        "It makes the rule faster to load",
        "It keeps a flood of drops from writing unlimited log lines",
        "It encrypts the log"
      ],
      "answer": 1,
      "explanation": "Logging every dropped packet can fill storage; a rate limit bounds the lines while the counter still shows the true volume (reference S276)."
    },
    {
      "question": "What can you do with a named nftables set that you cannot do with an anonymous one?",
      "options": [
        "Match TCP ports",
        "Use it inside a single rule",
        "Add or remove elements while the ruleset is loaded"
      ],
      "answer": 2,
      "explanation": "Anonymous sets are fixed once bound to their rule; named sets can be referenced by several rules and updated at any time (reference S277)."
    },
    {
      "type": "order",
      "question": "Order the hooks a forwarded IPv4 packet passes through on a Linux router.",
      "items": [
        "prerouting",
        "forward",
        "postrouting"
      ],
      "explanation": "A routed packet enters at prerouting, is routed, passes forward because it is not for the router, and leaves through postrouting (reference S275)."
    }
  ]
}
---

## Learn

Translate a requirement into a flow rule. Explain stateful return traffic. Distinguish traffic to the router from traffic through the router.

## Write the policy before the syntax

A firewall decides which traffic may cross a specified boundary. Start with source zone, destination zone, protocol, destination port, purpose and owner. "IoT devices may send telemetry to the Pi on the chosen authenticated service" is testable. "Secure the IoT network" is not a complete rule.

A stateless filter evaluates packets against rules without a connection-state model. A stateful firewall tracks flows and can recognize related return traffic according to its implementation. This does not mean every inbound packet is trusted after one outbound request. Protocol handling, timeouts and direction still matter.

On a Linux router, input filtering applies to traffic delivered to that router, forwarding applies to transit traffic, and output applies to locally generated traffic. Confusing those paths is a common reason a rule appears ineffective. Rule order and hook priority can also matter. Use counters and a known test flow to verify the actual path.

Default-deny policy requires explicit essential allowances and recovery planning. Permit required IPv6 control messages and return traffic as appropriate. Logging every dropped packet without limits can overload storage or obscure useful signals. Apply least privilege and bounded logs rather than equating more rules with more security.

## Which hook sees the packet

Netfilter gives nftables a fixed set of hooks. Prerouting sees packets before the routing decision, for both local and forwarded traffic. Input sees packets addressed to the machine itself. Forward sees packets the machine routes to someone else, and only when forwarding is enabled. Output sees packets the machine creates. Postrouting sees everything that is about to leave, forwarded or local (reference S275). A rule only acts on the packets that pass through the hook its base chain is attached to, which is why an input rule cannot allow a forwarded flow.

A base chain's policy decides what happens to a packet that no rule accepted or dropped. With `policy accept`, the packet carries on to the next base chain on that hook. With `policy drop`, it is discarded at once (reference S279). A drop policy therefore needs an explicit accept rule for every flow you want, including return traffic.

## Connection state in one table

The connection-tracking system labels each packet with a state. `new` is the first packet of a flow it has not seen, `established` belongs to a flow that has seen traffic in both directions, `related` is a new flow tied to an existing one, such as an ICMP error about a TCP connection, `invalid` matches no known flow and `untracked` was excluded from tracking (reference S279). That is why one `ct state established,related accept` line near the top lets replies through, while the specific rules below it only need to describe the first packet of each permitted flow. Many rulesets also add `ct state invalid drop` early, so that malformed or out-of-sequence packets never reach the allow rules.

## ICMP is part of the policy

A default-deny policy that drops all ICMP breaks things in quiet ways. RFC 4890 lists the ICMPv6 messages a firewall must not drop in transit: Destination Unreachable, Packet Too Big, Time Exceeded (code 0), Parameter Problem (codes 1 and 2) and Echo Request and Reply (reference S274). Packet Too Big is how IPv6 path MTU discovery works at all, because IPv6 routers never fragment forwarded packets. The course policy accepts ICMP and ICMPv6 as a whole, which is simpler than listing types and acceptable in a lab. A production policy can narrow this list, but should keep at least the RFC 4890 messages.

## Sets keep rules readable

When several ports or addresses share one decision, put them in a set rather than writing one rule each. An anonymous set, such as `tcp dport { 8080, 8443 }`, is written inside one rule and cannot change after it is loaded. A named set is declared once, can be used by several rules and can have elements added or removed while the ruleset runs (reference S277). Fewer rules make the policy easier to read and review, and adding a port to a named set does not require reloading the whole table.

## Count first, then log within a limit

A `counter` statement costs little and tells you whether a rule ever matched. Logging writes a line to the kernel log with a prefix you choose, such as `log prefix "vn-drop "` (reference S276). Put a `limit rate` match in front of a log statement so that a flood of dropped packets produces a bounded number of log lines rather than filling the disk. Keep the counter on the final drop rule so you still see the true volume.

## Worked example

The course router forwards client requests to TCP 8080 on the server. A rule allowing router input on 8080 does not automatically allow that forwarded flow. In Lab 12, an nftables rule is loaded only in `vn-router`. The exercise first verifies the baseline, then tests an allowed flow and a deliberately blocked flow. Cleanup removes the course namespace rather than flushing your real host firewall.

The counters make the path visible. If you expect the 8080 rule to count a packet and it stays at zero while the client still connects, another rule or another chain accepted the flow first. If the final drop counter rises while the user reports a failure, you have found where the flow stops, and the matching packet tells you which rule is missing.


## Practice

Write a policy table for users, IoT, services and management. Include both allowed and denied tests. Identify the enforcement point for each. Read the lab ruleset and explain `established,related`, the forward chain and its policy before applying it inside the namespace.

Then rewrite the allow rule so that it uses a named set of ports, add a second port to the set without reloading the table and confirm the new port opens.


## Lab: an allowed flow and a blocked one

Run this only as root in the disposable VM, from the `labkit` directory. It starts the course topology, two practice services on ports 8080 and 9090, checks the policy syntax, loads it inside `vn-router` and tests both outcomes.

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 9090 &
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; do sleep 1; done
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:9090/health; do sleep 1; done
ip netns exec vn-client curl -sS -m 3 http://10.20.0.10:9090/health
ip netns exec vn-router nft -c -f labs/forward-policy.nft
ip netns exec vn-router nft -f labs/forward-policy.nft
ip netns exec vn-client curl -sS -m 3 http://10.20.0.10:8080/health
ip netns exec vn-client curl -sS -m 3 http://10.20.0.10:9090/health
ip netns exec vn-client ping -c 1 10.20.0.10
ip netns exec vn-router nft list chain inet vn_course forward
kill %1 %2
python3 labs/netlab.py down
```

The `until` lines wait until each service answers. Before the policy, port 9090 answers. `nft -c` checks the file without loading it. After loading, 8080 still answers, 9090 times out, because nothing is sent back, and ping still works because ICMP is accepted. The counters show which rule each packet hit. When this lab was run for the course, on an IPv4-only copy of the routed topology because the build machine's kernel had no IPv6, the 9090 request returned the `victorious-course-ok` status before the policy and timed out after 3 seconds with it. The 8080 rule counted 1 packet of 60 bytes, the first packet of the connection, while its replies were counted by the `established,related` rule. The final drop rule counted 3 packets of 60 bytes, the blocked connection attempt and its two retries. A second run added 9090 to a named set while the table was loaded, and the next request to 9090 succeeded without a reload.

## Common mistake

Copying a ruleset that starts by flushing all rules can erase existing protections on a real host. The course's privileged exercises isolate policy inside a disposable network namespace.

## Evidence to keep

A policy matrix, ruleset, counters and successful positive and negative tests. Reading: S48, S49, S50. Further reading: S275, S279, S274, S277, S276, S278.
