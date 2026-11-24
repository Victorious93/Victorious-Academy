---
{
  "id": 31,
  "title": "OSPF link state and convergence",
  "level": 6,
  "visual": null,
  "references": [
    "S60",
    "S61"
  ],
  "quiz": [
    {
      "question": "What does OSPF primarily distribute?",
      "options": [
        "Link-state information",
        "User passwords",
        "Only public DNS records"
      ],
      "answer": 0,
      "explanation": "Routers build topology information and calculate paths from it."
    },
    {
      "question": "A-B costs 10, B-C 10 and A-C 30. Which A-to-C path is least cost?",
      "options": [
        "Via B at cost 20",
        "Direct at cost 30",
        "Both cost 10"
      ],
      "answer": 0,
      "explanation": "OSPF-style path arithmetic sums the link costs along the path."
    },
    {
      "question": "Does a healthy OSPF neighbor prove every desired prefix is installed?",
      "options": [
        "Yes",
        "No",
        "Only in area 0"
      ],
      "answer": 1,
      "explanation": "Advertisement, policy, path calculation and route installation still need inspection."
    }
  ]
}
---

## Learn

Explain adjacency, link-state databases and shortest-path calculation. Compute a small least-cost path. Read a minimal lab configuration without confusing it with a production design.

## Share topology then calculate paths

OSPF is an interior gateway protocol. Routers exchange link-state information and calculate paths from their view of the topology. Link-state advertisements, the link-state database and the installed forwarding routes are different objects. A neighbor relationship that looks healthy is useful evidence, but it does not prove that every intended prefix is advertised or installed.

Routers need compatible parameters to form the expected adjacency. Area, timers, authentication, network type and MTU behavior can affect it. On broadcast networks, designated-router and backup-designated-router roles reduce adjacency overhead. A neighbor in a stable two-way state can be normal for some relationships; not every pair must be fully adjacent on a broadcast segment.

Path cost is accumulated. In a small graph, A-B costs 10, B-C costs 10 and A-C costs 30. A chooses the path through B with cost 20. If B-C fails and the control plane converges, the direct cost-30 path can become preferred. The application sees detection and convergence behavior, not just the final arithmetic.

Areas limit and organize link-state scope. Area 0 is the backbone in a conventional multi-area design. Summarization, redistribution and external routes add design choices and failure modes. Do not redistribute every route in both directions without a loop and policy analysis.

## Worked configuration

The bundled `frr/ospf-r1.conf` is a small FRRouting example for an isolated router whose lab interface is `eth0` and address is 10.255.0.1/30. Its neighbor uses .2. The relevant intent is:

```text
interface eth0
 ip ospf area 0.0.0.0
 ip ospf network point-to-point
!
router ospf
 ospf router-id 10.255.255.1
 passive-interface default
 no passive-interface eth0
```

This is configuration content for an FRR lab router, not a shell command. The full file includes the advertised loopback and corresponding neighbor file. FRR packaging and integrated configuration behavior vary by release; the lab README explains how to use disposable VMs and which checks to run. Inspect `show ip ospf neighbor`, the database and routing table.

## Practice

Complete Lab 16's three-router paper topology, then optionally deploy the two-router FRR example in an isolated VM pair. Predict advertised prefixes and capture the neighbor state. Break only the lab interface and time recovery. Explain why a valid neighbor relationship can coexist with a missing desired route.

## Common mistake

OSPF cost and a platform's preference between different routing sources are not the same setting. Keep protocol calculation separate from which candidate route the routing manager installs.

## Evidence to keep

A cost calculation, adjacency evidence and a convergence observation. Reading: S60, S61.
