---
{
  "id": 3,
  "title": "Storage, RAID and power supplies",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which RAID level has no redundancy?",
      "options": [
        "RAID 1",
        "RAID 6",
        "RAID 0"
      ],
      "answer": 2,
      "explanation": "RAID 0 stripes data and loses everything if any drive fails."
    },
    {
      "question": "How many failed drives can RAID 6 survive?",
      "options": [
        "Two",
        "One",
        "Zero"
      ],
      "answer": 0,
      "explanation": "RAID 6 keeps two parity blocks."
    },
    {
      "question": "What is the usable capacity of four 4 TB drives in RAID 5?",
      "options": [
        "8 TB",
        "12 TB",
        "16 TB"
      ],
      "answer": 1,
      "explanation": "RAID 5 uses one drive's worth of capacity for parity: (4-1) x 4 = 12 TB."
    },
    {
      "question": "Why check the manual for an M.2 slot?",
      "options": [
        "All M.2 slots are identical",
        "M.2 is a RAM type",
        "It may support SATA, NVMe or both"
      ],
      "answer": 2,
      "explanation": "M.2 is a form factor; the protocol depends on the slot."
    },
    {
      "question": "What does 80 PLUS describe?",
      "options": [
        "Power supply efficiency",
        "Maximum wattage",
        "Fan speed"
      ],
      "answer": 0,
      "explanation": "The rating describes efficiency at defined loads."
    },
    {
      "question": "Which connector powers the motherboard main board?",
      "options": [
        "SATA power",
        "24-pin",
        "Molex fan"
      ],
      "answer": 1,
      "explanation": "The 24-pin ATX connector supplies the board."
    }
  ]
}
---

## In plain words

Storage is the filing room, RAID is photocopying important files to a second room, and the power supply is the electricity company. Photocopies in the same building do not help if the building burns.

## Learn

**Hard disk drives (HDD)** store data on spinning platters. They are cheap per gigabyte and slow for random access. **Solid-state drives (SSD)** use flash memory, have no moving parts and are much faster. Interfaces matter: **SATA** SSDs top out around 550 MB/s, while **NVMe** drives use PCI Express and can be several times faster. **M.2** is a physical form factor, and an M.2 slot may be SATA, NVMe or both, so check the board manual. Do not confuse the connector shape with the protocol.

**RAID** combines drives. **RAID 0** stripes data for speed with no redundancy (one drive failing loses everything). **RAID 1** mirrors two drives. **RAID 5** stripes with distributed parity across three or more drives and survives one failure. **RAID 6** survives two. **RAID 10** mirrors and then stripes, needing four drives. RAID is about availability, **not backup**.

The **power supply unit (PSU)** converts mains AC to the DC voltages a PC uses (+3.3 V, +5 V, +12 V). Know the connectors: the **24-pin** main board connector, the **4+4 pin CPU** (EPS) connector, **SATA power** for drives, and **PCIe 6+2 pin** or the newer high-power GPU connectors. Choose wattage from the total component draw plus headroom; **80 PLUS** ratings (Bronze to Titanium) describe efficiency, not quality. Never open a PSU, since its capacitors can hold a dangerous charge after being unplugged.

## Worked example

A client wants speed and safety for a small office file server with four drives. RAID 10 gives good speed and survives a single drive failure, but only half the capacity is usable. RAID 5 gives more capacity but slower writes and longer rebuilds. State the trade-off in one sentence, then recommend backups either way.

## Practice

1. Draw the failure behaviour of RAID 0, 1, 5, 6 and 10.
2. Identify the PSU connectors on a PC you can open (with power disconnected).
3. Calculate the usable capacity of four 4 TB drives in RAID 5 and RAID 10.

## Common mistake

Calling RAID a backup. It copies mistakes and deletions instantly, and a failed controller can lose the array. Keep real backups.
