---
{
  "id": 15,
  "title": "Loops spanning tree and link aggregation",
  "level": 3,
  "visual": null,
  "format": "cards",
  "hook": "Recognize a layer-2 loop and separate redundant paths from increased single-flow speed.",
  "evidence": "desk-checked",
  "references": [
    "S05",
    "S27",
    "S26",
    "S177",
    "S178",
    "S185"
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
    },
    {
      "question": "Which IEEE revision removed the original Spanning Tree Protocol and incorporated Rapid STP (802.1w)?",
      "options": [
        "802.1D-2004",
        "802.3ad",
        "802.11be-2024"
      ],
      "answer": 0,
      "explanation": "The 802.1D-2003 project, published as 802.1D-2004, incorporated 802.1w and removed the Spanning Tree Protocol of its Clause 8 (reference S185)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "On Linux, bonding mode=802.3ad is the same mode as mode=?",
      "answer": [
        "4"
      ],
      "explanation": "The kernel bonding documentation says mode=802.3ad and mode=4 set the same mode (reference S27)."
    },
    {
      "question": "Two 1 Gb/s links form one aggregated link. What is the best case for a single large transfer between two hosts?",
      "options": [
        "About 2 Gb/s",
        "About 1 Gb/s",
        "About 500 Mb/s"
      ],
      "answer": 1,
      "explanation": "The hash keeps one flow on one member link, so a single flow is limited by one member; about 2 Gb/s is only possible across several flows."
    },
    {
      "type": "multi",
      "question": "A design adds a second switch and connects every host and the uplink to both switches. Which failures does that cover?",
      "options": [
        "One switch dying",
        "An uplink cable failing on one switch",
        "A bug in the application"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Redundancy covers the failure domains it actually duplicates; a second switch does nothing for an application fault."
    },
    {
      "question": "Which command turns spanning tree on for the Linux bridge br0?",
      "options": [
        "bridge fdb del br0 stp",
        "ip route add stp dev br0",
        "ip link set br0 type bridge stp_state 1"
      ],
      "answer": 2,
      "explanation": "stp_state is a bridge option of ip link; spanning tree is off by default on a Linux bridge (references S05, S178)."
    }
  ]
}
---

## Two cables between two switches: backup, or outage?

**You'll learn** to recognize a layer-2 loop, explain what spanning tree does, and separate redundant paths from faster single flows.

## Try it: what do the two cables do?

::: {.vblock data-type="predict" data-id="l15-c2"}
**Predict:** Two switches are joined by two independent cables, with no spanning tree and no link aggregation. What happens?

- The links combine into one faster link
- The same cabling can create a loop
- Nothing; switches ignore extra cables

```json
{"answer":1,"why":"With the right spanning-tree design, one path can be blocked to avoid a loop. With a correctly configured link aggregation group on both switches, the two links can operate as one logical bundle. With neither design, the same cabling can create a loop. The cables alone do not determine the intended behavior."}
```
:::

## Why a loop is dangerous

Ethernet frames have no IP-style hop limit that makes a bridge loop harmless. Broadcast and unknown-unicast traffic can circulate, consume capacity and destabilize source learning.

**Takeaway:** Redundant switch links need a loop-control design.

## Spanning tree in one minute

Spanning tree and its variants build an active loop-free topology. Bridges compare identifiers and path costs to choose roles and states; some links stay non-forwarding until needed. Convergence is not instantaneous.

The original protocol is no longer in the standard: 802.1D-2004 incorporated Rapid Spanning Tree (802.1w), and bridging is being merged into 802.1Q. **BPDU guard** can disable an edge port when bridge protocol traffic appears unexpectedly.

## Ports, roles and states on a Linux bridge

Linux bridge spanning tree is off by default; `stp_state 1` turns it on.

| Timer | Default |
|---|---|
| Forward delay (listening, then learning) | 15 seconds each |
| Hello messages | every 2 seconds |
| Neighbour assumed dead | after 20 seconds |

A blocked port taking over needs about **30 seconds** before it forwards. Bridge priority, 0 to 65535, is used in root election.

::: {.vblock data-type="steps" data-id="l15-c5"}
1. The active link fails.
2. The blocked port leaves blocking.
3. Listening for 15 seconds.
4. Learning for 15 seconds.
5. Forwarding.

```json
{"steps":[{"title":"1. Failure","detail":"The active link on the far side fails. With default timers, the blocked port must take over."},{"title":"2. Unblocked","detail":"The blocked port leaves the blocking state."},{"title":"3. Listening","detail":"It spends the forward delay, 15 seconds by default, in listening."},{"title":"4. Learning","detail":"It spends another forward delay, 15 seconds, in learning."},{"title":"5. Forwarding","detail":"Only now does it forward. Expect about 30 seconds without connectivity across that path, plus detection time if the link stays electrically up."}]}
```
:::

## Link aggregation is not a speed boost for one flow

Link aggregation groups compatible links into one logical relationship; LACP can negotiate membership. Linux calls this a **bond**, with `mode=802.3ad` or `mode=4`.

Traffic distribution commonly hashes a flow onto one member link.

::: {.vblock data-type="microcheck" data-id="l15-c6q"}
A bond has two 1 Gb/s member links. Roughly what can one single flow use?

- About 2 Gb/s, the combined capacity
- About 1 Gb/s, limited by one member and protocol overhead
- About 4 Gb/s

```json
{"answer":1,"explanation":"Two 1 Gb/s members may offer about 2 Gb/s aggregate capacity across suitable multiple flows, while a single flow remains limited by one member and protocol overhead."}
```
:::

## Failure domains

| What fails | What covers it |
|---|---|
| One cable or port | A second link, made safe by spanning tree or aggregation |
| A whole switch | A second switch |
| A power supply | A second supply, or a separately powered switch |
| The application | Application redundancy |

## Lab: a triangle of bridges

**Disposable Linux VM only, as root.** Never connect these bridges to a physical or Wi-Fi interface, and never try it with spanning tree off. Build three bridges in a triangle, then take down a link while pinging.

When run for the course, s13 on switch 1 was `blocking` after 35 seconds. Taking down s12 moved it through `listening` and `learning` to `forwarding`, and the ping lost 28 replies in a row.

## Common mistake → Quick fix

**Mistake:** Expecting a second cable to cover every failure.

**Quick fix:** Redundant links, device redundancy and application redundancy solve different failure modes. A second cable does not protect against a dead switch power supply.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l15-c9"}
- **Loop:** broadcasts and unknown unicast can circulate; frames have no hop limit.
- **Spanning tree:** an active loop-free topology; some links stay non-forwarding.
- **Linux defaults:** forward delay 15 s, hello 2 s, neighbour dead after 20 s; about 30 s to forward.
- **Aggregation:** LACP / 802.3ad; one flow stays on one member link.
:::
