---
{
  "id": 3,
  "title": "Storage, RAID and power supplies",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which RAID level has no redundancy?",
      "options": [
        "RAID 0",
        "RAID 1",
        "RAID 6"
      ],
      "answer": 0,
      "explanation": "RAID 0 stripes data and loses everything if any drive fails."
    },
    {
      "question": "How many failed drives can RAID 6 survive?",
      "options": [
        "One",
        "Two",
        "Zero"
      ],
      "answer": 1,
      "explanation": "RAID 6 keeps two parity blocks."
    },
    {
      "question": "What is the usable capacity of four 4 TB drives in RAID 5?",
      "options": [
        "8 TB",
        "16 TB",
        "12 TB"
      ],
      "answer": 2,
      "explanation": "RAID 5 uses one drive's worth of capacity for parity: (4-1) x 4 = 12 TB."
    },
    {
      "question": "Why check the manual for an M.2 slot?",
      "options": [
        "It may support SATA, NVMe or both",
        "All M.2 slots are identical",
        "M.2 is a RAM type"
      ],
      "answer": 0,
      "explanation": "M.2 is a form factor; the protocol depends on the slot."
    },
    {
      "question": "What does 80 PLUS describe?",
      "options": [
        "Maximum wattage",
        "Power supply efficiency",
        "Fan speed"
      ],
      "answer": 1,
      "explanation": "The rating describes efficiency at defined loads."
    },
    {
      "question": "Which connector powers the motherboard main board?",
      "options": [
        "SATA power",
        "Molex fan",
        "24-pin"
      ],
      "answer": 2,
      "explanation": "The 24-pin ATX connector supplies the board."
    },
    {
      "question": "Should an SSD be defragmented?",
      "options": [
        "No, it causes needless wear",
        "Yes, weekly",
        "Only on laptops"
      ],
      "answer": 0,
      "explanation": "Defragmentation does not help flash storage and adds writes."
    },
    {
      "question": "Which UPS type provides the cleanest continuous output?",
      "options": [
        "Standby",
        "Online (double conversion)",
        "Surge protector"
      ],
      "answer": 1,
      "explanation": "An online UPS continuously supplies power from its inverter."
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

## Going deeper: drive health and power protection

**SMART** monitoring reports a drive's health indicators; rising reallocated sectors or read errors are a signal to back up and replace. **SSDs** wear with writes (rated in **TBW**), use **TRIM** to manage freed blocks efficiently, and should never be defragmented, though HDDs benefit from defragmentation. SATA III runs at 6 Gb/s; **NVMe** uses PCIe and a protocol designed for flash, so it avoids the old AHCI limits.

Power components: ATX supplies a **20+4 pin** (24-pin) main connector, **modular** supplies let you attach only the cables you need, and the DC voltages are +3.3, +5 and +12 V. Protect equipment from the mains: a **surge protector** absorbs spikes but does nothing in an outage, a **standby UPS** switches to battery after a power loss, a **line-interactive UPS** also corrects voltage dips and surges, and an **online (double-conversion) UPS** continuously powers equipment from the battery path for the cleanest output. Size a UPS by the load in watts or volt-amperes plus the runtime you need to shut down gracefully, and test its battery regularly because batteries age.

## Practice

1. Draw the failure behaviour of RAID 0, 1, 5, 6 and 10.
2. Identify the PSU connectors on a PC you can open (with power disconnected).
3. Calculate the usable capacity of four 4 TB drives in RAID 5 and RAID 10.

## Common mistake

Calling RAID a backup. It copies mistakes and deletions instantly, and a failed controller can lose the array. Keep real backups.
