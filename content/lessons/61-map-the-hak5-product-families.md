---
{
  "id": 61,
  "title": "Map the Hak5 product families",
  "level": 11,
  "visual": "17-hak5-families",
  "references": [
    "S115",
    "S116",
    "S117",
    "S363",
    "S364",
    "S359",
    "S358"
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
    },
    {
      "question": "What is the difference between a factory reset and firmware recovery?",
      "options": [
        "A reset restores settings on the installed firmware; recovery writes a whole new image",
        "They are two names for the same operation",
        "Recovery only changes the password"
      ],
      "answer": 0,
      "explanation": "Recovery replaces the image, so the wrong file or a power loss can leave the device unusable."
    },
    {
      "question": "Where does the official documentation index place the WiFi Pineapple NANO and TETRA?",
      "options": [
        "Under current Hak5 gear",
        "Under legacy Hak5 gear",
        "It does not list them"
      ],
      "answer": 1,
      "explanation": "They sit in the legacy section with Signal Owl and Packet Squirrel Mark I (reference S363)."
    },
    {
      "question": "What does the 2022 USB Rubber Ducky documentation say about flashing firmware?",
      "options": [
        "Flash the latest firmware monthly",
        "Flash the legacy firmware for compatibility",
        "It is never required, and flashing legacy or third-party firmware leaves the device unrecoverable"
      ],
      "answer": 2,
      "explanation": "The documentation warns not to flash it at all (reference S364)."
    },
    {
      "type": "multi",
      "question": "Which fields should an inventory line hold before an exercise is planned?",
      "options": [
        "Model and revision",
        "Firmware actually installed",
        "Matching recovery documentation",
        "The price paid"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Price does not change how the device behaves; the other three do."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the worked program, how many fields does the TETRA record leave blank?",
      "answer": [
        "3"
      ],
      "explanation": "Revision, asset and firmware."
    },
    {
      "question": "In the worked program, why may the Rubber Ducky exercise not go ahead although the device is owned?",
      "options": [
        "Its record is missing firmware and recovery information",
        "Rubber Duckies cannot be inventoried",
        "The goal list has too many entries"
      ],
      "answer": 0,
      "explanation": "An owned device with an incomplete record waits until the blanks are filled from its own documentation."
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

## Read a product record like evidence

A **model** is the product name, such as WiFi Pineapple TETRA. A **revision** or **generation** is a hardware version inside that name, such as Packet Squirrel Mark I and Mark II, or the original USB Rubber Ducky and the 2022 one. **Firmware** is the software stored on the device that starts it and runs its features. A **factory reset** puts the installed firmware back to its first settings; **firmware recovery** writes a whole new image onto the device, usually through a special boot mode, and can leave it unusable if the wrong image or an interrupted power supply is involved.

The official documentation index keeps current and legacy hardware in separate trees (reference S363). Its legacy section holds the WiFi Pineapple NANO and TETRA, Signal Owl and Packet Squirrel Mark I. That placement is a fact worth recording, because it tells you which guide is the right one and that newer instructions may not apply.

Generations can differ in ways that matter to safety. The documentation for the 2022 USB Rubber Ducky says firmware flashing is never required on it and warns not to flash it, because legacy or third-party firmware leaves the device unrecoverable (reference S364). An old forum guide that tells you to reflash a Ducky is therefore not just out of date: on the new hardware, following it could destroy the device.

Think of the inventory as a lab notebook, not a shopping list. Each line answers four questions: what exactly is this unit, how is it powered and connected, which documentation and recovery path match it, and which single exercise in this course it is for. A blank answer is useful information. It means the exercise waits until the record is complete.

## Worked example

A guide for Packet Squirrel Mark I refers to legacy payload behavior. Your unit has the Mark II USB-C hardware. Identify it first, read the Mark II documentation and compare command support. A script starting successfully is not proof that every network mode or file path behaves the same way.

The same discipline can be checked by a small program. It holds three records written the way this lesson asks, then reports which ones are ready for an exercise. The values for the Shark Jack Cable and the TETRA come from the official specification pages (references S358 and S359); the asset labels are examples.

```python
REQUIRED = ['model', 'revision', 'asset', 'power', 'ports', 'firmware', 'recovery_doc', 'exercise']

inventory = [
    {'model': 'Shark Jack Cable', 'revision': 'Cable', 'asset': 'VA-01',
     'power': 'USB 5 V 0.5 A', 'ports': 'Ethernet, USB UART', 'firmware': 'read in arming mode 2026-12-17',
     'recovery_doc': 'Shark Jack firmware recovery', 'exercise': 'single-host port check', 'owned': True},
    {'model': 'USB Rubber Ducky', 'revision': '2022', 'asset': 'VA-02',
     'power': 'USB host', 'ports': None, 'firmware': None,
     'recovery_doc': None, 'exercise': 'visible keyboard demo', 'owned': True},
    {'model': 'WiFi Pineapple TETRA', 'revision': None, 'asset': None,
     'power': '12 V 2 A DC', 'ports': 'RJ45, USB ETH, USB UART, USB host', 'firmware': None,
     'recovery_doc': 'NANO/TETRA firmware recovery', 'exercise': 'inspect practice AP', 'owned': False},
]

for d in inventory:
    missing = [k for k in REQUIRED if not d.get(k)]
    if not d['owned']:
        status = 'not owned: physical test unavailable'
    elif missing:
        status = 'owned, record incomplete: hold the exercise'
    else:
        status = 'owned, record complete: exercise may be planned'
    print(f"{d['model']}: {status}")
    if missing:
        print('  missing: ' + ', '.join(missing))

goals = {d['exercise']: d['model'] for d in inventory}
print(f'{len(goals)} goals, {len(set(goals.values()))} different devices')
```

It printed:

```text
Shark Jack Cable: owned, record complete: exercise may be planned
USB Rubber Ducky: owned, record incomplete: hold the exercise
  missing: ports, firmware, recovery_doc
WiFi Pineapple TETRA: not owned: physical test unavailable
  missing: revision, asset, firmware
3 goals, 3 different devices
```

Only one unit may go ahead. The Rubber Ducky is owned, but its firmware and recovery record are blank, so its exercise waits; for this model the recovery record would note that the documentation forbids flashing. The TETRA is not owned, so its physical test stays unavailable whatever the record holds. The last line confirms that the three goals need three different devices.

## Practice

Inventory only devices you own. For equipment you do not own, mark capability and physical testing as unavailable. Select one device for each goal: observe Ethernet traffic, demonstrate visible keyboard input and inspect a practice AP. Explain why one tool cannot honestly satisfy all three roles equally.

Copy the program, replace the three records with your own devices, and run it. Fill every blank field from the device or its own documentation, never from memory, then run it again. Keep both outputs: the first shows what you did not know, the second what you checked.

## Common mistake

Firmware support, catalog listing, physical stock and feature availability are different facts. Record the source and date for each.

## Evidence to keep

A model-specific inventory and a source-linked coverage map. Reading: S115, S116, S117.
