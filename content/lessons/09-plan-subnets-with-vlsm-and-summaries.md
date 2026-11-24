---
{
  "id": 9,
  "title": "Plan subnets with VLSM and summaries",
  "level": 2,
  "visual": "04-vlsm",
  "references": [
    "S15",
    "S17"
  ],
  "quiz": [
    {
      "question": "Which conventional subnet fits 50 usable IPv4 addresses?",
      "options": [
        "/26",
        "/28",
        "/27"
      ],
      "answer": 0,
      "explanation": "A /26 supplies 62 conventional usable addresses; the smaller options do not fit."
    },
    {
      "question": "What is necessary for a safe VLSM plan?",
      "options": [
        "Aligned non-overlapping blocks inside the parent",
        "Only matching subnet names",
        "The same prefix length everywhere"
      ],
      "answer": 0,
      "explanation": "Boundaries, containment and overlap checks determine whether the allocation is valid."
    },
    {
      "question": "What risk can a broad route summary introduce?",
      "options": [
        "Removing all default routes",
        "Automatically encrypting traffic",
        "Attracting traffic for covered but unreachable subnets"
      ],
      "answer": 2,
      "explanation": "A summary can cover more than the reachable specifics, so its forwarding consequences must be planned."
    }
  ]
}
---

## Learn

Allocate unequal subnet sizes without overlap. Reserve growth space. Recognize when a route summary would advertise unintended destinations.

## Allocate deliberately

Variable Length Subnet Masking uses different prefix lengths to match different requirements. Begin with the parent allocation, identify host requirements and include gateway addresses and growth. Sort the largest required blocks first. Each subnet must begin on a valid boundary and remain inside the parent.

For 50 conventional usable IPv4 addresses, /26 provides 62. For 25, /27 provides 30. For 12, /28 provides 14. A /29 provides only six conventional usable addresses. Requirements should say whether the gateway, printers, infrastructure and future devices are counted; otherwise a mathematically correct plan can still be too small.

A route summary represents a larger aligned prefix containing more specific routes. Summaries reduce state and simplify design, but they must reflect reachability and policy. Advertising a summary can attract traffic to destinations without an actual path. A deliberate discard route at a summary boundary can prevent loops, but should not hide a missing intended subnet.

Maintain an IP address management record: subnet, gateway, VLAN, purpose, owner, DHCP pool, static reservations and growth notes. Avoid overlapping home LAN, lab, VPN and cloud ranges when you control the choices. Overlap creates ambiguity that encryption and NAT do not automatically solve.

## Worked example

Allocate 192.168.40.0/24 for groups needing 50, 25 and 12 addresses, including each gateway. Assign .0/26, .64/27 and .96/28. The blocks occupy .0-.63, .64-.95 and .96-.111. The rest remains unallocated. A .0/25 summary covers .0-.127, including unused .112-.127; document whether the summarizing router should attract that unused traffic.

## Practice

Plan groups needing 100, 45, 20 and 8 usable addresses in 10.8.0.0/24. One solution is .0/25, .128/26, .192/27 and .224/28. Record gateways and DHCP exclusions. Show why .128/25 would be too large if assigned after .128/26. Use the calculator's overlap check on your plan.

## Common mistake

Summarizing 10.0.0.0/24 and 10.0.2.0/24 as a /23 is wrong: they are not the two aligned halves of one /23. A common covering /22 also includes other subnets, which changes routing implications.

## Evidence to keep

A non-overlapping allocation table and one justified summary. Reading: S15, S17.
