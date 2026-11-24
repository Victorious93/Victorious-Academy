---
{
  "id": 25,
  "title": "Firewalls state and policy",
  "level": 5,
  "visual": "11-firewall-paths",
  "references": [
    "S48",
    "S49",
    "S50"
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

## Worked example

The course router forwards client requests to TCP 8080 on the server. A rule allowing router input on 8080 does not automatically allow that forwarded flow. In Lab 12, an nftables rule is loaded only in `vn-router`. The exercise first verifies the baseline, then tests an allowed flow and a deliberately blocked flow. Cleanup removes the course namespace rather than flushing your real host firewall.

## Practice

Write a policy table for users, IoT, services and management. Include both allowed and denied tests. Identify the enforcement point for each. Read the lab ruleset and explain `established,related`, the forward chain and its policy before applying it inside the namespace.

## Common mistake

Copying a ruleset that starts by flushing all rules can erase existing protections on a real host. The course's privileged exercises isolate policy inside a disposable network namespace.

## Evidence to keep

A policy matrix, ruleset, counters and successful positive and negative tests. Reading: S48, S49, S50.
