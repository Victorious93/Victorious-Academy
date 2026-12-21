---
{
  "id": 9,
  "title": "Protecting GPIO: 3.3 V Logic and Current Limits",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Catch 5 V logic mismatches, current overloads, and static hazards before you fry a board.",
  "evidence": "desk-checked",
  "references": [
    "S401",
    "S406"
  ],
  "quiz": [
    {
      "question": "Why can feeding a 5.0 V digital output straight into an ESP32 or Raspberry Pi GPIO input damage the chip?",
      "options": [
        "3.3 V chips are not 5 V-tolerant on GPIO; 5 V exceeds their absolute maximum input rating",
        "5 V signals travel too slowly for 3.3 V boards",
        "3.3 V pins can only read analog signals"
      ],
      "answer": 0,
      "explanation": "Exceeding a pin's maximum voltage forward-biases internal ESD clamp diodes and can permanently burn out the GPIO pin or the entire chip."
    },
    {
      "question": "A unidirectional 5.0 V sensor output feeds a resistive voltage divider with R1 = 10 kΩ (top, to 5 V) and R2 = 18 kΩ (bottom, to GND). About what voltage reaches the 3.3 V GPIO pin?",
      "type": "typed",
      "answer": [
        "3.21"
      ],
      "numeric": true,
      "tolerance": 0.05,
      "explanation": "V_out = V_in × R2 / (R1 + R2) = 5.0 × 18 / (10 + 18) = 90 / 28 ≈ 3.21 V—safely inside 3.3 V HIGH logic."
    },
    {
      "question": "When should you choose a dedicated logic level shifter instead of a simple two-resistor voltage divider?",
      "options": [
        "Whenever you need bidirectional communication (such as I2C) or high-speed signals",
        "Only when lowering voltage from 3.3 V to 0 V",
        "Never—resistor dividers can boost 3.3 V up to 5 V"
      ],
      "answer": 0,
      "explanation": "Resistor dividers only step voltage down in one direction and slow fast edges. Bidirectional buses like I2C need a proper level shifter."
    },
    {
      "question": "Which two bench habits protect microcontroller boards from ESD and wiring accidents?",
      "type": "multi",
      "options": [
        "Disconnect power before moving jumper wires or plugging in modules",
        "Handle circuit boards by their edges rather than touching exposed chip pins",
        "Rewire circuits while USB power is live to save time",
        "Power a 3.3 V GPIO pin straight from a 5 V rail to test brightness"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Unplugging power prevents accidental rail shorts while wiring, and edge handling reduces static discharge directly into sensitive IC pins."
    },
    {
      "question": "Your project needs to turn on six bright LEDs at 15 mA each (90 mA total) from a single microcontroller. What is the safest approach?",
      "options": [
        "Drive all six LEDs together from one GPIO pin",
        "Check both per-pin and total-chip current limits in the datasheet, and use transistors or an external driver",
        "Remove the LED resistors so they draw less current"
      ],
      "answer": 1,
      "explanation": "Even if one pin could handle a single LED, total package current limits add up quickly. Use transistors or dedicated drivers for heavy loads."
    }
  ]
}
---

## One wrong wire can end a board's day

Modern microcontrollers and single-board computers—like the ESP32 and Raspberry Pi—run on **3.3 V logic** with tight per-pin current limits. Older hobby sensors often output **5.0 V**. Mixing them without checking is the fastest way to kill a GPIO pin.

**You'll learn** how to spot 5 V traps, step signals down safely, and prevent ESD and current overloads.

## Try it first: spot the board-killing wiring mistake

Inspect this bench setup before plugging in USB power.

::: {.vblock data-type="fault-finder" data-id="el9-c2f"}
You connect a 5.0 V ultrasonic sensor's ECHO output pin directly to a 3.3 V ESP32 GPIO input pin so you can read distance pulses.

- The sensor will output 3.3 V automatically
- Feeding a 5.0 V output straight into a 3.3 V GPIO input exceeds its voltage rating and can damage the chip
- ECHO pins must connect to the 5 V power rail

```json
{"symptom": "5.0 V sensor output wired directly into a 3.3 V GPIO input.", "faults": ["The sensor will output 3.3 V automatically", "Feeding a 5.0 V output straight into a 3.3 V GPIO input exceeds its voltage rating and can damage the chip", "ECHO pins must connect to the 5 V power rail"], "answer": 1, "fix": "Insert a 10 kΩ / 18 kΩ voltage divider (steps 5.0 V down to 3.21 V) or a dedicated 5 V-to-3.3 V logic level shifter."}
```
:::

## Voltage divider vs. logic level shifter

Tap each method below to see when to use a two-resistor divider versus a level-shifter module.

::: {.vblock data-type="compare" data-id="el9-c3"}
Compare 5 V to 3.3 V signal shifting: Resistive voltage divider (unidirectional 5 V → 3.3 V only, e.g. 10 kΩ + 18 kΩ gives 3.21 V, cheap and simple) vs Logic level shifter (bidirectional for I2C/SPI/UART, steps 3.3 V ↔ 5 V cleanly at high speed).

```json
{"items": [
  {"name": "Voltage divider (2 resistors)", "summary": "Steps a 5 V signal down using V_out = V_in × R2 / (R1 + R2).", "specs": {"Direction": "One-way (5 V → 3.3 V only)", "Example": "R1 = 10 kΩ, R2 = 18 kΩ → 3.21 V", "Limitation": "Cannot boost 3.3 V to 5 V or power heavy loads"}, "bestFor": "Simple one-way 5 V sensor outputs (like ECHO or UART RX)."},
  {"name": "Logic level shifter IC", "summary": "Active translator powered by both 3.3 V and 5 V rails.", "specs": {"Direction": "Bidirectional or multi-channel", "Speed": "Clean sharp edges for I2C / SPI", "Wiring": "Needs LV (3.3 V), HV (5 V), and shared GND"}, "bestFor": "I2C buses, SPI peripherals, and any two-way mixed-voltage link."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="el9-c3q"}
A 5.0 V signal enters a voltage divider with R1 = 10 kΩ (top) and R2 = 18 kΩ (bottom to GND). What voltage (in V) appears at the middle node?

```json
{"type": "typed", "answer": ["3.21"], "numeric": true, "tolerance": 0.05, "explanation": "V_out = 5.0 × 18 / (10 + 18) = 90 / 28 ≈ 3.21 V, safely below 3.3 V."}
```
:::

## Current limits and ESD habits

Check two current ratings in your microcontroller datasheet: **per-pin max** (often 12–40 mA absolute max, best kept well under 10 mA) and **total chip current** across all pins combined. Even if one LED draws 10 mA safely, lighting ten LEDs directly from ten GPIO pins pushes 100 mA through the package—a job for transistors or an external driver IC instead.

Static electricity (**ESD**) from carpet or clothing can also silently weaken silicon. Hold boards by their edges, touch a grounded metal surface first, and always unplug power before rewiring.

::: {.vblock data-type="microcheck" data-id="el9-c4q"}
Which tool works for a bidirectional I2C bus connecting a 3.3 V microcontroller and a 5 V sensor?

- A two-resistor voltage divider
- A bidirectional logic level shifter
- A single 330 Ω resistor

```json
{"answer": 1, "explanation": "I2C lines switch direction dynamically, so they require a bidirectional level shifter (not a one-way voltage divider)."}
```
:::

## Pre-power safety checklist

Run through these four checks every time before plugging in USB or battery power (≤ 5 V DC only). Catching one reversed rail or 5 V mismatch on the desk takes ten seconds and saves your whole microcontroller.

::: {.vblock data-type="checklist" data-id="el9-c5"}
- Confirm every input to a 3.3 V GPIO pin stays at or below 3.3 V.
- Verify no GPIO pin drives a heavy load directly (use a resistor or transistor).
- Check that power and ground rails are not reversed or shorted.
- Handle the board by its edges to reduce ESD risk.
:::

**If you want real parts (optional):** a 4-channel bidirectional logic level shifter and 10 kΩ / 18 kΩ resistors cover mixed-voltage projects cleanly. Everything here works offline.

## Common mistake → Quick fix

**Mistake:** Using a two-resistor voltage divider to **power** a 3.3 V module from 5 V.

**Quick fix:** Dividers are for high-impedance **signals** only—use a proper 3.3 V voltage regulator to supply power.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el9-c7"}
- **3.3 V rule:** Never feed 5 V straight into a 3.3 V GPIO pin.
- **Divider formula:** `V_out = V_in × R2 / (R1 + R2)` (10 kΩ + 18 kΩ turns 5.0 V into **3.21 V**).
- **Bidirectional buses (I2C):** Use a **logic level shifter**, not a resistor divider.
- **Bench habits:** Unplug power before rewiring; hold boards by the edges.
:::
