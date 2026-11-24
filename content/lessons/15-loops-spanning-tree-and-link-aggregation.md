---
{
  "id": 15,
  "title": "Loops spanning tree and link aggregation",
  "level": 3,
  "visual": null,
  "references": [
    "S05",
    "S27"
  ],
  "quiz": [
    {
      "question": "Why can an Ethernet loop be severe?",
      "options": [
        "The switch deletes all MAC addresses permanently",
        "Every frame becomes encrypted",
        "Frames lack an IP-style hop limit in bridging"
      ],
      "answer": 2,
      "explanation": "Repeated flooding and unstable learning can consume the bridged domain."
    },
    {
      "question": "Does a two-member link bundle always double one flow's speed?",
      "options": [
        "Yes, universally",
        "No, hashing often keeps one flow on one member",
        "Only if the flow uses DNS"
      ],
      "answer": 1,
      "explanation": "Aggregate capacity and single-flow distribution are different properties."
    },
    {
      "question": "Which failure does a second cable alone not address?",
      "options": [
        "Failure of that cable",
        "A loose connector on that cable",
        "Loss of the only switch's power"
      ],
      "answer": 2,
      "explanation": "Redundancy must cover the actual shared failure domain."
    }
  ]
}
---

## Learn

Recognize a layer-2 loop. Explain spanning tree's purpose. Separate redundant paths from increased single-flow speed.

## Redundancy requires control

Ethernet frames do not have an IP-style hop limit that makes a bridge loop harmless. Broadcast and unknown-unicast traffic can circulate, consume capacity and destabilize source learning. Connecting redundant switch links without a loop-control design can create a serious outage.

Spanning Tree Protocol and its variants establish an active loop-free forwarding topology. Bridges compare identifiers and path costs to select roles and forwarding states. Some redundant links remain non-forwarding until needed. Do not treat convergence as instantaneous; the version, port roles and event all matter. Edge-port features should be used only on ports whose topology justifies them.

BPDU guard is a protective feature on supported platforms that can disable an edge port when bridge protocol traffic appears unexpectedly. Root guard and loop-related protections serve other purposes. Feature names and defaults vary, so read the device's exact documentation and test a small topology before rollout.

Link aggregation groups compatible links into one logical relationship. LACP can negotiate membership. Traffic distribution commonly hashes a flow onto one member link. Two 1 Gb/s members may offer about 2 Gb/s aggregate capacity across suitable multiple flows, while a single flow remains limited by one member and protocol overhead. A bundle is not an excuse to connect arbitrary ports without matched configuration.

## Worked example

Two switches have two independent cables. With the right spanning-tree design, one path can be blocked to avoid a loop. With a correctly configured link aggregation group on both switches, the two links can operate as one logical bundle. With neither design, the same cabling can create a loop. The cables alone do not determine the intended behavior.

## Practice

Use three drawn switches in a triangle. Choose a root, assign example equal costs and mark a loop-free tree. Then simulate a failed active edge and describe which link could become usable. Do not create a loop on a live home LAN to observe the result. An isolated emulator is sufficient for the learning goal.

## Common mistake

Redundant links, device redundancy and application redundancy solve different failure modes. A second cable does not protect against a dead switch power supply.

## Evidence to keep

A loop-free topology and a failure prediction with explicit assumptions. Reading: S05, S27.
