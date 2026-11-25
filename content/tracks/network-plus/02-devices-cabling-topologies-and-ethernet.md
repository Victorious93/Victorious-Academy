---
{
  "id": 2,
  "title": "Devices, cabling, topologies and Ethernet",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the maximum length of a copper twisted-pair Ethernet segment?",
      "options": [
        "100 metres",
        "300 metres",
        "1 kilometre"
      ],
      "answer": 0,
      "explanation": "Beyond about 100 metres signal quality degrades."
    },
    {
      "question": "Which cable suits a 400 metre link between buildings?",
      "options": [
        "Cat 5e",
        "Single-mode fibre",
        "Coaxial"
      ],
      "answer": 1,
      "explanation": "Fibre exceeds copper's distance limit; single-mode is designed for long runs."
    },
    {
      "question": "What does PoE do?",
      "options": [
        "Increases Wi-Fi range",
        "Encrypts traffic",
        "Delivers power and data over one Ethernet cable"
      ],
      "answer": 2,
      "explanation": "PoE powers phones, access points and cameras over the network cable."
    },
    {
      "question": "Which topology connects every leaf to every spine?",
      "options": [
        "Spine-leaf",
        "Bus",
        "Ring"
      ],
      "answer": 0,
      "explanation": "This design gives consistent hop counts in data centres."
    },
    {
      "question": "Which tool locates a break in a fibre link?",
      "options": [
        "Crimper",
        "OTDR",
        "Loopback plug"
      ],
      "answer": 1,
      "explanation": "An optical time-domain reflectometer measures reflections to find faults."
    }
  ]
}
---

## In plain words

Cables, switches and routers are roads, junctions and border crossings. A topology is simply the map, and the best maps keep working when one road is closed.

## Learn

Physical networks combine a handful of building blocks, and the exam tests that you can pick the right one. Start with the [switches, routers, access points and modems lesson](#lesson/4) for the deeper picture, then use these summaries.

**Cabling.** **UTP** copper categories: Cat 5e supports 1 Gb/s, Cat 6 supports 10 Gb/s over short runs, Cat 6a supports 10 Gb/s over the full 100 m. **Fibre** carries light: **multimode** (short distances inside buildings, larger core) and **single-mode** (long distances, small core). Fibre resists electrical interference and is the choice between buildings. Connector names to know: RJ-45 (copper), LC and SC (fibre), and F-type (coaxial cable/ISP equipment).

**Ethernet standards** are named by speed, signalling and medium, for example 1000BASE-T (1 Gb/s over twisted pair) and 10GBASE-SR (10 Gb/s over short-range multimode fibre). The **maximum copper segment is 100 metres**.

**Power over Ethernet (PoE)** delivers power on the same cable for phones, access points and cameras. Know the standards by their IEEE numbers (802.3af, 802.3at, 802.3bt) and that higher numbers deliver more power.

**Topologies:** a **star** is the modern LAN (each device to a central switch), a **mesh** adds redundant links, a **ring** is rare, a **bus** is historic. A **three-tier** campus design uses access, distribution and core layers; a **spine-leaf** data-centre design has every leaf connected to every spine for predictable, short paths.

**Tools:** cable tester, tone generator and probe, crimper, punch-down, loopback plug, OTDR for fibre, Wi-Fi analyser.

## Worked example

Two buildings 400 m apart need a link. Copper stops at 100 m, so use fibre. Single-mode is the safe choice for that distance and for future speed upgrades; multimode would only be considered if both ends and distance were within its rated range.

## Practice

1. Sketch a star and a partial mesh and state one advantage of each.
2. Choose cable types for: desk to switch, switch to switch across a campus, a long fibre run.
3. Name the tool you would use for a copper wire-map test and for fibre fault location.

## Common mistake

Exceeding the 100 metre limit with a single copper run and expecting full speed. Use a switch in the middle or fibre.
