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
    },
    {
      "question": "Which conventional prefix is the smallest that gives at least 100 usable addresses?",
      "options": [
        "/25",
        "/26",
        "/24"
      ],
      "answer": 0,
      "explanation": "A /25 has 128 addresses and 126 usable. A /26 has only 62 usable, so it is too small."
    },
    {
      "question": "Can 10.0.1.0/24 and 10.0.2.0/24 be summarized exactly as one /23?",
      "options": [
        "Yes: any two adjacent /24 networks form a /23",
        "No: they are adjacent but belong to different /23 blocks",
        "Yes, but only if both are private addresses"
      ],
      "answer": 1,
      "explanation": "An exact /23 must start on an even third octet, so 10.0.0.0/23 covers .0 and .1 and 10.0.2.0/23 covers .2 and .3."
    },
    {
      "question": "Which pair of subnets overlaps?",
      "options": [
        "10.8.0.0/26 and 10.8.0.64/26",
        "10.8.1.0/24 and 10.8.2.0/24",
        "10.8.0.0/26 and 10.8.0.32/27"
      ],
      "answer": 2,
      "explanation": "10.8.0.0/26 spans .0 to .63, and 10.8.0.32/27 spans .32 to .63, so the second lies inside the first."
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

## A repeatable procedure

1. List each group's requirement, counting the gateway, fixed devices and growth.
2. Convert each requirement to the smallest prefix whose usable count is at least the requirement.
3. Sort the requirements from largest to smallest.
4. Give each one the lowest free address that is aligned to its own block size.
5. Confirm that every block lies inside the parent and that no two blocks overlap.
6. Record what is left over, because that is your growth space.

A block of 2^k addresses must start at a multiple of 2^k. Allocating the largest blocks first keeps every later, smaller block aligned automatically, because the space that remains always begins on a multiple of the smaller size. That is the reason for step 3, and skipping it produces gaps that cannot be reused.

## A second plan

Five groups need 110, 60, 28, 12 and 5 usable addresses inside 172.20.0.0/24.

| Need | Prefix | Subnet | Range | Usable |
|---|---|---|---|---|
| 110 | /25 | 172.20.0.0/25 | 172.20.0.0 to 172.20.0.127 | 126 |
| 60 | /26 | 172.20.0.128/26 | 172.20.0.128 to 172.20.0.191 | 62 |
| 28 | /27 | 172.20.0.192/27 | 172.20.0.192 to 172.20.0.223 | 30 |
| 12 | /28 | 172.20.0.224/28 | 172.20.0.224 to 172.20.0.239 | 14 |
| 5 | /29 | 172.20.0.240/29 | 172.20.0.240 to 172.20.0.247 | 6 |

The plan ends at 172.20.0.247, leaving 8 addresses (172.20.0.248 to 172.20.0.255) unallocated. That remainder is not a block you can freely use for a new /28, since it holds only 8 addresses. Write down such leftovers rather than letting them be reclaimed by accident.

## Summaries, precisely

A set of subnets can be summarized exactly only when they are contiguous, there is a power of two of them and the first one is aligned on the size of the combined block. 10.0.0.0/24 and 10.0.1.0/24 are the two halves of 10.0.0.0/23, so that summary is exact. 10.0.1.0/24 and 10.0.2.0/24 are adjacent, but they are halves of different /23 blocks, so no single /23 covers exactly those two. The smallest block that covers 10.0.0.0/24 and 10.0.2.0/24 is 10.0.0.0/22, which also contains 10.0.1.0/24 and 10.0.3.0/24. If those two are not yours, advertising the /22 attracts traffic that you cannot deliver. Python's `ipaddress.collapse_addresses` performs exact summarization and is a convenient check on your reasoning.

## Keep the record

An address plan that exists only in your head fails the first time someone else needs to change it. Keep a table with the subnet, purpose, VLAN, gateway address, DHCP range, fixed addresses and notes for growth. As a rule of thumb many designers leave a quarter to a half of each block free; the right figure depends on how quickly that group grows. Re-check the plan before connecting a VPN or a cloud network, because overlapping ranges are the most common way a clean plan breaks.

## Worked example

Allocate 192.168.40.0/24 for groups needing 50, 25 and 12 addresses, including each gateway. Assign .0/26, .64/27 and .96/28. The blocks occupy .0-.63, .64-.95 and .96-.111. The rest remains unallocated. A .0/25 summary covers .0-.127, including unused .112-.127; document whether the summarizing router should attract that unused traffic.

## Practice

Plan groups needing 100, 45, 20 and 8 usable addresses in 10.8.0.0/24. One solution is .0/25, .128/26, .192/27 and .224/28. Record gateways and DHCP exclusions. Show why .128/25 would be too large if assigned after .128/26. Use the calculator's overlap check on your plan.

Add a fifth group needing 5 addresses to the practice plan, find its block and state how much space remains. Then take the two subnets 10.8.4.0/24 and 10.8.5.0/24 and decide whether a /23 summary is exact. Use the packet simulator's idea of a routing decision to explain what a router that advertises the summary will do with traffic for an address in a subnet you have not yet built.

## Common mistake

Summarizing 10.0.0.0/24 and 10.0.2.0/24 as a /23 is wrong: they are not the two aligned halves of one /23. A common covering /22 also includes other subnets, which changes routing implications.

## Evidence to keep

A non-overlapping allocation table and one justified summary. Reading: S15, S17.
