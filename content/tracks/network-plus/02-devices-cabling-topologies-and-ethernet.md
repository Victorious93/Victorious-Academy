---
{
  "id": 2,
  "title": "Devices, cabling, topologies and Ethernet",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the maximum length of a copper twisted-pair Ethernet segment?",
      "options": [
        "300 metres",
        "1 kilometre",
        "100 metres"
      ],
      "answer": 2,
      "explanation": "Beyond about 100 metres signal quality degrades."
    },
    {
      "question": "Which cable suits a 400 metre link between buildings?",
      "options": [
        "Single-mode fibre",
        "Cat 5e",
        "Coaxial"
      ],
      "answer": 0,
      "explanation": "Fibre exceeds copper's distance limit; single-mode is designed for long runs."
    },
    {
      "question": "What does PoE do?",
      "options": [
        "Increases Wi-Fi range",
        "Delivers power and data over one Ethernet cable",
        "Encrypts traffic"
      ],
      "answer": 1,
      "explanation": "PoE powers phones, access points and cameras over the network cable."
    },
    {
      "question": "Which topology connects every leaf to every spine?",
      "options": [
        "Bus",
        "Ring",
        "Spine-leaf"
      ],
      "answer": 2,
      "explanation": "This design gives consistent hop counts in data centres."
    },
    {
      "question": "Which tool locates a break in a fibre link?",
      "options": [
        "OTDR",
        "Crimper",
        "Loopback plug"
      ],
      "answer": 0,
      "explanation": "An optical time-domain reflectometer measures reflections to find faults."
    },
    {
      "question": "Which standard is Wi-Fi 6?",
      "options": [
        "802.11n",
        "802.11ax",
        "802.3af"
      ],
      "answer": 1,
      "explanation": "802.11ax is marketed as Wi-Fi 6."
    },
    {
      "question": "What is a duplex mismatch likely to cause?",
      "options": [
        "A new VLAN",
        "A DNS failure",
        "Slow throughput and rising error counters"
      ],
      "answer": 2,
      "explanation": "One side half duplex and the other full duplex produces collisions and errors."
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

## Going deeper: standards, links and wiring closets

Know the common standards by name. **IEEE 802.3** is Ethernet (10/100/1000BASE-T, 10GBASE-T, fibre variants). **IEEE 802.11** is Wi-Fi: 802.11n is Wi-Fi 4, 802.11ac is Wi-Fi 5 (5 GHz), 802.11ax is Wi-Fi 6 (and 6E adds the 6 GHz band), and 802.11be is Wi-Fi 7. Switch ports **auto-negotiate** speed and **duplex** (full duplex lets both directions transmit at once). A **duplex mismatch**, where one side is forced and the other negotiates, causes slow links and error counters climbing.

Switches and routers accept pluggable **transceivers**: **SFP** (1 Gb/s), **SFP+** (10 Gb/s), and faster **QSFP** families. Fibre transceivers must match the fibre type (single-mode or multimode) and wavelength at both ends.

Buildings use **structured cabling**: a **main distribution frame (MDF)** where the provider hands off the connection, **intermediate distribution frames (IDFs)** on other floors, **patch panels** that terminate cable runs permanently so you change connections with short patch cords, and a **demarcation point (demarc)** marking where the provider's responsibility ends and yours begins. Label every cable and port at both ends; an unlabelled patch panel turns a five-minute change into an afternoon.

## Practice

1. Sketch a star and a partial mesh and state one advantage of each.
2. Choose cable types for: desk to switch, switch to switch across a campus, a long fibre run.
3. Name the tool you would use for a copper wire-map test and for fibre fault location.

## Common mistake

Exceeding the 100 metre limit with a single copper run and expecting full speed. Use a switch in the middle or fibre.
