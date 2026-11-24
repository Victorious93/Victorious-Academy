---
{
  "id": 61,
  "title": "Map the Hak5 product families",
  "level": 11,
  "visual": "17-hak5-families",
  "references": [
    "S115",
    "S116",
    "S117"
  ],
  "quiz": [
    {
      "question": "What should determine a Hak5 workflow?",
      "options": [
        "Only the brand name",
        "Only the enclosure size",
        "Exact model, generation and documented capability"
      ],
      "answer": 2,
      "explanation": "Different devices and revisions have different interfaces and software behavior."
    },
    {
      "question": "Does a bundle necessarily introduce a new protocol capability?",
      "options": [
        "Yes",
        "Only if it includes a case",
        "No"
      ],
      "answer": 2,
      "explanation": "Bundles commonly combine existing components and supporting material."
    },
    {
      "question": "What is the course's catalog boundary?",
      "options": [
        "Named technical families in a dated official snapshot plus listed legacy devices",
        "Every future product forever",
        "Only one Pineapple"
      ],
      "answer": 0,
      "explanation": "A dated coverage map is honest and reproducible."
    }
  ]
}
---

## Learn

Choose a device by its interface and learning goal. Identify hardware generation before using a guide. Separate core products, software, accessories and bundles.

## Build an inventory instead of a shopping list

Hak5's catalog spans wireless assessment platforms, USB interaction tools, Ethernet tools, video-capture devices and management software. They do different jobs. A WiFi Pineapple is not a universal radio; a USB Rubber Ducky is not an Ethernet tap; a Plunder Bug is not a self-contained Linux computer equivalent to a Packet Squirrel.

This course maps every named technical product family in the official catalog snapshot reviewed for this edition, and includes relevant legacy families. That is a dated coverage boundary, not a promise to include every future SKU, color, bundle or discontinued accessory. Bundles combine equipment rather than necessarily introducing a different protocol. Verify exact contents before treating them as equivalent.

| Family | Learning focus | Lessons |
| --- | --- | --- |
| Pineapple TETRA and NANO | Legacy wireless platform and recovery | 62 |
| Pineapple Mark VII Enterprise Pager | Current-generation differences and bounded Wi-Fi observation | 63 |
| USB Rubber Ducky | Visible HID automation and DuckyScript | 64 |
| Bash Bunny and Mark II | Multi-function USB and local automation | 65 |
| Shark Jack Cable Display | Portable Ethernet inventory and feedback | 66 |
| Packet Squirrel Mark I and II | Inline Ethernet observation | 67 |
| Plunder Bug LAN Tap | Mirrored Ethernet capture and host observation | 67 |
| LAN Turtle legacy 3G and Hub | Management paths and generation differences | 68 |
| Key Croc and Screen Crab | Keyboard and video observation boundaries | 69 |
| O.MG Cable Adapter Plug UnBlocker | USB trust and model-dependent functions | 70 |
| Cloud C2 Payload Studio Theme Studio | Management and authoring workflow | 71 |
| Signal Owl legacy | Legacy wireless appliance inventory | 71 |
| Malicious Cable Detector Glytch Crash Kit Pager Mods | Inspection workbench and compatibility | 71 |
| Field kits books cases cables antennas power accessories | Component inventory and compatibility | Appendix catalog |

For each device, record model, revision, serial or asset label, power input, ports, firmware, recovery documentation and the exact exercise it supports. A factory reset and firmware recovery are different operations. Download an image only from a trusted vendor path, verify its published integrity information and confirm the hardware target before flashing.

## Worked example

A guide for Packet Squirrel Mark I refers to legacy payload behavior. Your unit has the Mark II USB-C hardware. Identify it first, read the Mark II documentation and compare command support. A script starting successfully is not proof that every network mode or file path behaves the same way.

## Practice

Inventory only devices you own. For equipment you do not own, mark capability and physical testing as unavailable. Select one device for each goal: observe Ethernet traffic, demonstrate visible keyboard input and inspect a practice AP. Explain why one tool cannot honestly satisfy all three roles equally.

## Common mistake

Firmware support, catalog listing, physical stock and feature availability are different facts. Record the source and date for each.

## Evidence to keep

A model-specific inventory and a source-linked coverage map. Reading: S115, S116, S117.
