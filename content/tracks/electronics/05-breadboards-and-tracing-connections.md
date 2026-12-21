---
{
  "id": 5,
  "title": "Breadboards: Where the Rows Connect",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "See the hidden metal clips under a breadboard so you stop shorting legs together.",
  "evidence": "desk-checked",
  "references": [
    "S403"
  ],
  "quiz": [
    {
      "question": "On a standard solderless breadboard, which holes are joined together by one hidden metal clip?",
      "options": [
        "All holes in column A from row 1 to row 30",
        "Holes A through E on the same numbered row (e.g., 10A–10E)",
        "Holes 10E and 10F across the center trench"
      ],
      "answer": 1,
      "explanation": "Each half-row (A–E on the left, F–J on the right) is one 5-hole metal clip. The center trench breaks the connection between E and F."
    },
    {
      "question": "You plug both legs of a 330 Ω resistor into row 12 (holes 12B and 12D). What happens electrically?",
      "options": [
        "The resistor is shorted out by the row 12 clip, so current bypasses it",
        "The resistor doubles its resistance to 660 Ω",
        "The circuit becomes an open circuit"
      ],
      "answer": 0,
      "explanation": "12B and 12D share the same metal clip underneath, creating a zero-ohm bypass across the resistor."
    },
    {
      "question": "Why does a breadboard have a recessed trench running down the middle between columns E and F?",
      "options": [
        "It carries the 5 V power rail",
        "It separates the left and right pin rows of dual-inline chips (DIP ICs) and buttons",
        "It holds extra resistors"
      ],
      "answer": 1,
      "explanation": "Straddling a DIP chip or 4-pin tactile button across the trench keeps opposite pins electrically isolated."
    },
    {
      "question": "Which two practices prevent hidden breadboard wiring bugs?",
      "type": "multi",
      "options": [
        "Place component legs in two different numbered rows (or across the center trench)",
        "Check whether long side power rails have a split gap halfway down the board",
        "Put both LED legs in the same 5-hole row",
        "Use red jumpers for ground and black jumpers for +5 V"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Using separate rows avoids shorting components, and many full-size breadboards split their side power rails at the midpoint (marked by a break in the red/blue stripe)."
    },
    {
      "question": "How many holes are joined together in one standard terminal-strip half-row (columns A through E on row 15)?",
      "type": "typed",
      "answer": [
        "5"
      ],
      "numeric": true,
      "tolerance": 0,
      "explanation": "Columns A, B, C, D, and E form one 5-hole connected clip on each side of the center trench."
    }
  ]
}
---

## What hides under the plastic holes

A solderless breadboard looks like a uniform grid of tiny sockets, yet hidden spring-metal clips join specific holes underneath. Once you picture that hidden layout, you can build clean prototypes without soldering and spot short circuits instantly.

**You'll learn** how power rails, terminal half-rows, and the center trench connect.

## Try it first: map the three breadboard zones

Tap each zone below to see how the metal clips run underneath the plastic.

::: {.vblock data-type="compare" data-id="el5-c2"}
Compare breadboard zones: Power rails (long vertical + and − strips along edges), Terminal half-rows (5 horizontal holes A–E and F–J), Center trench (insulated gap between E and F).

```json
{"items": [
  {"name": "Power rails (+ / −)", "summary": "Long vertical strips along the left and right edges.", "specs": {"Direction": "Vertical", "Color code": "Red (+), Blue/Black (−)", "Gotcha": "Full-size boards often split halfway"}, "bestFor": "Distributing +3.3 V / +5 V and GND cleanly."},
  {"name": "Terminal half-rows", "summary": "Five horizontal holes joined under each numbered row.", "specs": {"Left side": "A–E (5 holes)", "Right side": "F–J (5 holes)", "Isolated from": "Adjacent rows and opposite side"}, "bestFor": "Connecting component leads at a shared node."},
  {"name": "Center trench", "summary": "Plastic divider separating column E from column F.", "specs": {"Connection": "None (open gap)", "Width": "Fits DIP ICs & buttons", "Role": "Isolates opposing pins"}, "bestFor": "Straddling chips, buttons, and resistors cleanly."}
]}
```
:::

## Predict the short circuit

Every hole from **A to E** on one numbered row shares a single clip, while **F to J** forms a separate clip on the right. Two pins in the same half-row are electrically wired together.

::: {.vblock data-type="predict" data-id="el5-c3p"}
You plug a resistor's left leg into hole 10B and its right leg into hole 10D. What happens when power connects to row 10?

- Current flows through the resistor normally
- Current bypasses the resistor through the row 10 metal clip (shorted)
- No current can enter row 10

```json
{"answer": 1, "why": "Holes 10A–10E are one solid piece of metal underneath, so 10B and 10D are already shorted together."}
```
:::

::: {.vblock data-type="microcheck" data-id="el5-c3q"}
Are holes 14E and 14F connected underneath a standard breadboard?

- Yes, all ten holes on row 14 share one strip
- No, the center trench breaks the connection between E and F
- Only when power is plugged in

```json
{"answer": 1, "explanation": "Columns A–E and F–J are completely separate clips divided by the center trench."}
```
:::

## Tracing nodes and the split-rail trap

Think of each 5-hole half-row as one **electrical node**. To wire a resistor in series with an LED, put the resistor from the **+** rail to row **10**, the LED anode in row **10** (same node!), and the LED cathode in row **12**, then jump row **12** to the **−** rail.

Watch out for **830-point full-size breadboards**: many split their long edge rails halfway down, indicated by a break in the painted red and blue stripes.

::: {.vblock data-type="fault-finder" data-id="el5-c4f"}
Your LED works in row 5, so you copy the exact same wiring to row 45 using the same side rail. The row 45 LED stays completely dark, and a multimeter shows 0 V on the lower half of the red rail.

- Breadboards only carry power to row 30
- The side power rail has a midpoint split and needs a jumper bridge across the gap
- Row 45 is reserved for ground

```json
{"symptom": "Top half of the breadboard rail has 3.3 V; bottom half reads 0 V.", "faults": ["Breadboards only carry power to row 30", "The side power rail has a midpoint split and needs a jumper bridge across the gap", "Row 45 is reserved for ground"], "answer": 1, "fix": "Add two short jumper wires bridging the upper and lower + rails and − rails (and check with continuity mode while unpowered)."}
```
:::

::: {.vblock data-type="microcheck" data-id="el5-c5q"}
How many holes are joined inside one terminal half-row (A through E on a single row)?

```json
{"type": "typed", "answer": ["5"], "numeric": true, "tolerance": 0, "explanation": "Columns A, B, C, D, and E form one 5-hole connected strip."}
```
:::

## Optional parts & safety

**If you want real parts (optional):** a 400-point or 830-point breadboard and solid-core 22 AWG jumper wires. Always disconnect ≤ 5 V DC power before moving components so a loose lead never shorts **+** to **GND**. You can also verify any unknown breadboard's rail continuity in seconds using your multimeter's beep mode while unpowered. Everything here works offline with zero parts.

## Common mistake → Quick fix

**Mistake:** Plugging both legs of a resistor or LED into the same 5-hole row (like 8A and 8E).

**Quick fix:** Always span two different rows (like 8C to 12C) or cross the center trench (8E to 8F).

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el5-c7"}
- **Power rails:** vertical along the edges; watch for a **midpoint split** on 830-point boards.
- **Terminal strips:** horizontal 5-hole clips (**A–E** and **F–J**).
- **Center trench:** insulated gap between **E** and **F**—ideal for DIP chips and buttons.
- **Golden rule:** Two legs of the same component never belong in the same 5-hole clip.
:::
