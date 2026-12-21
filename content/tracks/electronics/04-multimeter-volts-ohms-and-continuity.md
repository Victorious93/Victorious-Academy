---
{
  "id": 4,
  "title": "The Multimeter: Volts, Ohms, and Continuity",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Pick the right dial mode, read real values, and avoid the blown-fuse current trap.",
  "evidence": "desk-checked",
  "references": [
    "S402"
  ],
  "quiz": [
    {
      "question": "How must you connect multimeter probes when measuring DC voltage across a resistor in a powered 3.3 V circuit?",
      "options": [
        "In series, after breaking the loop",
        "In parallel across the two points you want to compare, with power on",
        "In continuity mode with power on"
      ],
      "answer": 1,
      "explanation": "A voltmeter has very high internal resistance and measures the voltage difference across two points in parallel without opening the circuit."
    },
    {
      "question": "Which two measurements MUST only be done on an unpowered (disconnected) circuit?",
      "type": "multi",
      "options": [
        "Resistance (Ω)",
        "Continuity (beep mode)",
        "DC Voltage (V DC)",
        "Checking battery open-circuit voltage"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Resistance and continuity modes inject a tiny test voltage from the meter's own battery. Powered circuits corrupt the reading and can damage the meter."
    },
    {
      "question": "What happens if you leave the red probe in the current (A / mA) jack and touch the probes straight across a 5 V power supply?",
      "options": [
        "It safely displays 5.0 V",
        "It measures resistance in ohms",
        "It creates a near-short through the meter and blows the internal fuse"
      ],
      "answer": 2,
      "explanation": "Current mode has near-zero resistance. Putting it in parallel across a supply shorts the rail through the meter's fuse."
    },
    {
      "question": "Put these steps for testing a loose jumper wire with continuity mode in the right order.",
      "type": "order",
      "items": [
        "Confirm the circuit is unpowered or remove the jumper wire",
        "Plug the black probe into COM and the red probe into V/Ω",
        "Turn the dial to continuity mode and touch the probe tips together to verify the beep",
        "Touch one probe to each end of the jumper wire and listen for the beep"
      ],
      "explanation": "Always disconnect power first, verify probe jacks and the meter's own beep, then test the wire."
    },
    {
      "question": "You measure DC voltage across a 330 Ω resistor in our powered 3.3 V / 2.0 V red LED loop. About how many volts (V) should the meter show?",
      "type": "typed",
      "answer": [
        "1.3"
      ],
      "numeric": true,
      "tolerance": 0.1,
      "explanation": "With 3.3 V total and 2.0 V across the red LED, the remaining 1.3 V sits across the 330 Ω resistor."
    }
  ]
}
---

## Your eyes inside a circuit

You cannot see voltage sitting on a pin or a snapped copper strand hiding inside wire insulation. A **digital multimeter (DMM)** lets you measure DC voltage, resistance, and continuity in seconds—provided the dial and probe jacks match the job.

**You'll learn** which mode to choose, how to connect probes, and the two safety rules that save your meter's fuse.

## Try it first: compare the four meter modes

Tap each mode below to see whether power stays on or off and how the probes connect.

::: {.vblock data-type="compare" data-id="el4-c2"}
Compare multimeter modes: DC Voltage (V DC, power ON, parallel), Resistance (Ω, power OFF, across component), Continuity (beep, power OFF, test wires/traces), DC Current (mA/A, power ON, in series).

```json
{"items": [
  {"name": "DC Voltage (V⎓)", "summary": "Measures electrical push between two points.", "specs": {"Power": "ON", "Connection": "Parallel (across part)", "Red jack": "V / Ω"}, "bestFor": "Checking 3.3 V / 5 V rails and voltage drops."},
  {"name": "Resistance (Ω)", "summary": "Measures opposition to current in ohms.", "specs": {"Power": "OFF (isolated)", "Connection": "Across part legs", "Red jack": "V / Ω"}, "bestFor": "Confirming 330 Ω vs 100 kΩ resistors."},
  {"name": "Continuity (🔊)", "summary": "Beeps when resistance between probes is very low.", "specs": {"Power": "OFF only", "Connection": "End-to-end", "Red jack": "V / Ω"}, "bestFor": "Finding broken jumpers, switches, or accidental shorts."},
  {"name": "DC Current (mA / A)", "summary": "Measures flow through a broken-open branch.", "specs": {"Power": "ON", "Connection": "Series (inside loop)", "Red jack": "mA or 10 A"}, "bestFor": "Measuring real mA draw—return red probe to V/Ω afterward."}
]}
```
:::

## Reading voltage drops on a live circuit

To measure **DC voltage**, leave the circuit powered and touch the probes **in parallel** across two points. Put the black probe (**COM**) on ground (**GND**) to read a node's voltage relative to ground, or place both probes across one resistor to read its individual drop.

::: {.vblock data-type="predict" data-id="el4-c3p"}
Our 3.3 V status LED circuit is powered on and working (3.9 mA). You place the black probe on GND and the red probe on the node between the 330 Ω resistor and the LED anode. What DC voltage do you read?

- 3.3 V
- About 2.0 V
- 0.0 V

```json
{"answer": 1, "why": "The resistor dropped 1.3 V from the 3.3 V rail, leaving the LED's ~2.0 V forward drop between the anode and GND."}
```
:::

::: {.vblock data-type="microcheck" data-id="el4-c3q"}
Which multimeter mode MUST only be used when the circuit is completely unpowered?

- DC Voltage (V DC)
- Continuity / Resistance (Ω)
- Checking a 5 V USB rail

```json
{"answer": 1, "explanation": "Resistance and continuity modes supply their own tiny test voltage; external power skews readings or damages the meter."}
```
:::

## The blown-fuse trap (and how to dodge it)

A voltmeter has megaohms of internal resistance, so touching it across a power supply draws virtually zero current. An **ammeter** (using the **mA** or **10 A** jack) has near-zero resistance so it can sit inside a circuit without slowing current down.

If you forget to move the red lead back to **V/Ω** and touch a 5 V supply, current surges straight through the meter and blows its internal fuse.

**Takeaway:** Park the red probe in **V/Ω** immediately after any current test.

::: {.vblock data-type="fault-finder" data-id="el4-c4f"}
A learner sets their meter to Resistance (Ω) and measures a resistor while the 5 V breadboard power is still plugged in. The display jumps wildly and shows a negative number.

- The resistor is broken
- Resistance mode was used on a powered circuit
- The probes should be in the 10 A jack

```json
{"symptom": "Wild or negative ohm readings on a live 5 V breadboard.", "faults": ["The resistor is broken", "Resistance mode was used on a powered circuit", "The probes should be in the 10 A jack"], "answer": 1, "fix": "Disconnect power first (and lift one leg of the resistor if other parts sit in parallel), then measure ohms."}
```
:::

## Continuity: the fastest wire tester

Continuity mode sends a tiny safe voltage from the meter's battery and beeps when resistance is near zero. Always touch the two probe tips together first to confirm the meter beeps, then probe your **unpowered** wire, switch, or PCB trace.

::: {.vblock data-type="microcheck" data-id="el4-c5q"}
In our powered 3.3 V / 2.0 V LED loop, how many volts (V) drop across the 330 Ω resistor?

```json
{"type": "typed", "answer": ["1.3"], "numeric": true, "tolerance": 0.1, "explanation": "3.3 V supply minus 2.0 V LED drop leaves 1.3 V across the resistor."}
```
:::

## Safety and optional parts

**Safety:** Practice only on **≤ 5 V DC** battery or USB circuits. Never probe wall outlets or mains AC power. **If you want real parts (optional):** any entry-level DC multimeter with a continuity buzzer is plenty; everything here is complete offline.

## Common mistake → Quick fix

**Mistake:** Leaving the red probe in the **mA/A** jack and measuring voltage across a supply.

**Quick fix:** Check both the dial AND the red jack (**V/Ω**) before every measurement.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el4-c7"}
- **Black probe:** always **COM**. **Red probe:** **V/Ω** for volts, ohms, and continuity.
- **Voltage (V DC):** power **ON**, probes in **parallel**.
- **Ohms / Continuity:** power **OFF** only.
- **Current (mA/A):** power **ON**, meter in **series**; never across a supply!
:::
