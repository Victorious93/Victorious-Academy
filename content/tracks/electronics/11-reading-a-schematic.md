---
{
  "id": 11,
  "title": "Reading a Schematic",
  "tier": "Advanced",
  "format": "cards",
  "hook": "Decode symbols, reference designators, junctions, and net labels so any circuit diagram makes sense.",
  "evidence": "desk-checked",
  "references": [
    "S398",
    "S403"
  ],
  "quiz": [
    {
      "question": "On a standard schematic, two wires cross each other at 90 degrees with NO dot at the intersection. What does that mean?",
      "options": [
        "The two wires are electrically connected",
        "The two wires cross visually without connecting electrically",
        "The schematic has a short circuit"
      ],
      "answer": 1,
      "explanation": "Modern schematics require a solid junction dot where wires join. Crossing lines without a dot do not connect."
    },
    {
      "question": "What do the standard reference designators R1, C1, D1, Q1, and J1 represent?",
      "options": [
        "Resistor, Capacitor, Diode/LED, Transistor, Connector/Header",
        "Relay, Coil, Display, Quartz, Jumper",
        "Regulator, Current, Digital, Quad, Jack"
      ],
      "answer": 0,
      "explanation": "Standard prefixes let you match every schematic symbol directly to the silkscreen labels on a finished PCB and the bill of materials (BOM)."
    },
    {
      "question": "How do two wires on opposite sides of a schematic connect when both carry the exact same net label (such as +3V3 or BTN_IN)?",
      "options": [
        "They do not connect unless you draw a physical line between them",
        "They are electrically joined as the same net without needing a long wire across the page",
        "They connect through a 10 kΩ resistor automatically"
      ],
      "answer": 1,
      "explanation": "Matching net labels join nodes logically, keeping schematics clean and readable instead of tangled."
    },
    {
      "question": "Put these steps for reading an unfamiliar LED/button schematic in the clearest order.",
      "type": "order",
      "items": [
        "Find the power rails (+3V3, +5V) and ground (GND) symbols first",
        "Identify the main connectors, switches, and active parts (J1, SW1, Q1, U1)",
        "Trace signal and current paths from supply through resistors and loads to GND",
        "Check component values and polarity markings on diodes and capacitors"
      ],
      "explanation": "Starting with power and ground gives you the map frame; tracing each branch and verifying values fills in the behavior."
    },
    {
      "question": "Which two visual clues distinguish a schematic from a physical PCB or breadboard layout?",
      "type": "multi",
      "options": [
        "A schematic shows logical electrical connections, not physical part sizes or exact board positions",
        "A schematic uses standardized symbols and net labels so signal flow reads cleanly left-to-right",
        "A schematic always shows exact copper trace widths in millimeters",
        "A schematic never includes component values like 330 Ω or 0.1 µF"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Schematics describe electrical connectivity and values cleanly; physical sizes and copper routing belong in the PCB layout."
    }
  ]
}
---

## A circuit's blueprint, not its floor plan

A **schematic** shows how parts connect electrically—not where they sit physically on a board. Think of it like a subway map: stations and connections are crystal clear even though real-world distances are simplified.

**You'll learn** how to read symbols, reference designators, junction dots, and net labels so you can trace any beginner board.

## Try it first: decode standard reference prefixes

Tap each prefix below to see what component it labels on both schematics and finished PCBs.

::: {.vblock data-type="compare" data-id="el11-c2"}
Compare schematic reference designators: R (resistor), C (capacitor), D (diode or LED), SW (switch or button), Q (transistor), J (connector or pin header), U (integrated circuit).

```json
{"items": [
  {"name": "R, C (Passives)", "summary": "R1 = Resistor, C1 = Capacitor.", "specs": {"Example": "R1 (330 Ω), C1 (0.1 µF)", "Polarity": "R: none; C: check electrolytic +/−"}, "bestFor": "Limiting current, pull-ups, and power-rail decoupling."},
  {"name": "D, Q, U (Semiconductors)", "summary": "D1 = Diode/LED, Q1 = Transistor, U1 = IC.", "specs": {"Polarity": "Always polarized—check pin 1!", "Note": "D includes both rectifier diodes and LEDs"}, "bestFor": "Indicators, switching loads, and microcontrollers."},
  {"name": "J, SW (Interfaces)", "summary": "J1 = Connector / header, SW1 = Switch / button.", "specs": {"Example": "J1 (2-pin 3.3 V header), SW1 (tactile)", "Placement": "Usually near board edges on the PCB"}, "bestFor": "Power entry, sensor cables, and user input."}
]}
```
:::

## Junction dots and net labels

Schematics stay clean using two simple wiring rules. First, **crossing wires without a dot do not connect**—only a solid **junction dot** joins two crossing lines.

Second, **net labels** (like **+3V3**, **GND**, or **BTN_IN**) electrically link any wires sharing the exact same name, even across different corners of the page. When reading an unfamiliar diagram, locate the power rails and ground symbols first, identify main connectors and active parts next, and then trace each current path from supply to ground. That habit turns intimidating schematics into plain, step-by-step stories.

::: {.vblock data-type="microcheck" data-id="el11-c3q"}
Two lines cross at a 90-degree angle on a schematic with NO dot at the crossing. Are they connected?

- Yes, every crossing wire connects
- No—without a junction dot, crossing wires are isolated
- Only if they are power lines

```json
{"answer": 1, "explanation": "A solid junction dot marks a real electrical connection; plain crossings do not connect."}
```
:::

## Walk through our LED/button board schematic

Follow the exact four-part schematic we will turn into a KiCad 10.0 PCB over the next four lessons. Every part carries a unique reference designator (**J1**, **R1**, **D1**, **R2**, **SW1**, **C1**) plus its exact value so the schematic, PCB silkscreen, and parts list stay synchronized.

::: {.vblock data-type="steps" data-id="el11-c4s"}
1. Power entry: J1 brings +3V3 and GND onto the board, smoothed by C1 (0.1 µF).
2. Status LED branch: +3V3 → R1 (330 Ω) → D1 (red LED) → GND.
3. Button branch: +3V3 → R2 (10 kΩ pull-up) → BTN_IN net + SW1 → GND.
4. Signal header: J1 pin 3 exposes BTN_IN so an ESP32 or meter can read it.

```json
{"steps": [
  {"title": "1. Power & decoupling (J1, C1)", "detail": "J1 supplies +3V3 and GND. C1 (0.1 µF ceramic) sits across +3V3 and GND to smooth noise.", "check": "Two power nets: +3V3 and GND"},
  {"title": "2. Status LED path (R1, D1)", "detail": "+3V3 feeds R1 (330 Ω), then D1 anode (+), with D1 cathode (−) tied to GND (3.9 mA).", "check": "I = (3.3 − 2.0) / 330 ≈ 3.9 mA"},
  {"title": "3. Active-low button (R2, SW1)", "detail": "R2 (10 kΩ) pulls net BTN_IN up to +3V3. Pressing SW1 connects BTN_IN cleanly to GND.", "fail": "Missing R2 would leave BTN_IN floating when released."},
  {"title": "4. External breakout (J1 pin 3)", "detail": "Net label BTN_IN joins the button node to J1 pin 3 so an external controller or multimeter can read HIGH/LOW."}
]}
```
:::

::: {.vblock data-type="reveal" data-id="el11-c4r"}
Notice the flow: power (+3V3) sits near the top, ground (GND) symbols point down at the bottom, and signals read cleanly left-to-right. That visual convention makes faults jump off the page.

```json
{"label": "Why good schematics read top-to-bottom", "hideLabel": "Hide note"}
```
:::

::: {.vblock data-type="microcheck" data-id="el11-c5q"}
What component does the reference designator Q1 represent on a schematic?

- A resistor
- A transistor
- A capacitor

```json
{"answer": 1, "explanation": "Q is the standard reference designator for transistors (R = resistor, C = capacitor, D = diode/LED)."}
```
:::

## Optional practice & offline completeness

**If you want real parts (optional):** pull up any open-source breakout board schematic (like an ESP32 DevKit) and trace +3V3, GND, and one LED path. Everything in this lesson works 100% offline.

## Common mistake → Quick fix

**Mistake:** Misspelling a net label by one character (for example **BTN_IN** on the button and **BTN-IN** on the header), silently disconnecting them.

**Quick fix:** Copy-paste or pick net labels consistently, and let ERC catch single-pin dangling labels.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el11-c7"}
- **Prefixes:** `R` resistor, `C` capacitor, `D` diode/LED, `Q` transistor, `U` IC, `SW` switch, `J` connector.
- **Crossings:** **Dot** = connected; **no dot** = isolated crossing.
- **Net labels:** Exact matching names connect logically anywhere on the sheet.
- **Flow:** Power at top, **GND** at bottom, signals left to right.
:::
