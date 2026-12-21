---
{
  "id": 8,
  "title": "Transistors as Switches",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Use a tiny 3.3 V GPIO signal to safely switch heavier loads with an NPN transistor.",
  "evidence": "desk-checked",
  "references": [
    "S404"
  ],
  "quiz": [
    {
      "question": "Why do you use a transistor switch instead of wiring a 100 mA buzzer or relay coil straight to a microcontroller GPIO pin?",
      "options": [
        "GPIO pins can only output AC voltage",
        "A GPIO pin can only supply a small safe current; a transistor lets a tiny control current switch a larger load path",
        "Transistors create free extra voltage"
      ],
      "answer": 1,
      "explanation": "Microcontroller pins are meant for low-current logic signals. A transistor acts like an electrically controlled valve for a heavier load."
    },
    {
      "question": "What are the three terminals of a standard NPN bipolar junction transistor (BJT)?",
      "options": [
        "Anode, Cathode, Gate",
        "Base, Collector, Emitter",
        "Source, Drain, Ground"
      ],
      "answer": 1,
      "explanation": "A BJT has a Base (control), Collector (load input), and Emitter (return/ground in a low-side NPN switch)."
    },
    {
      "question": "Why MUST you put a base resistor (such as 1 kΩ) between a 3.3 V GPIO pin and an NPN transistor's Base?",
      "options": [
        "Without a resistor, the base-emitter junction acts like a ~0.7 V diode straight to ground and draws excessive current from the GPIO pin",
        "A transistor cannot turn on without at least 100 kΩ on the base",
        "The base resistor reverses the load polarity"
      ],
      "answer": 0,
      "explanation": "The base-emitter path behaves like a forward-biased diode (~0.7 V drop). A series base resistor caps base current cleanly."
    },
    {
      "question": "A 3.3 V GPIO pin drives an NPN base through a 1 kΩ (1000 Ω) resistor, with a 0.7 V base-emitter drop. About how many milliamps (mA) flow into the base?",
      "type": "typed",
      "answer": [
        "2.6"
      ],
      "numeric": true,
      "tolerance": 0.1,
      "explanation": "I_B = (3.3 V − 0.7 V) / 1000 Ω = 2.6 V / 1000 Ω = 2.6 mA—safe for a GPIO pin and plenty to saturate a small NPN switch."
    },
    {
      "question": "Which two wiring checks are essential before powering a low-side NPN transistor switch (like a 2N2222)?",
      "type": "multi",
      "options": [
        "Check the exact datasheet pinout (E-B-C vs C-B-E varies by package and part number)",
        "Tie the microcontroller GND and the load power supply GND together as a common reference",
        "Leave the transistor emitter disconnected",
        "Connect the GPIO pin directly to the base with no resistor"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Pin order varies between transistor part numbers (even in the same TO-92 case), and control + load circuits must share a common ground."
    }
  ]
}
---

## Let a whisper control a heavy load

A 3.3 V microcontroller pin can drive a single indicator LED at a few milliamps, but wiring a 100 mA relay coil, motor, or bright LED strip straight to GPIO will overheat or kill the chip.

An **NPN transistor** solves this by acting as an electronic switch: a tiny 2–3 mA control signal turns a much larger load path ON or OFF. **You'll learn** how a low-side NPN switch works and why the base resistor is mandatory.

## Try it first: compare the three transistor pins

Tap each pin of an **NPN BJT** (bipolar junction transistor) below to see its role in a low-side switch.

::: {.vblock data-type="compare" data-id="el8-c2"}
Compare NPN transistor pins: Base (B, control input via base resistor), Collector (C, connects to the negative side of the load), Emitter (E, connects straight to shared GND).

```json
{"items": [
  {"name": "Base (B)", "summary": "The control trigger from your GPIO pin.", "specs": {"Series part": "1 kΩ base resistor", "Forward drop": "~0.7 V (Base to Emitter)", "Current": "Small (~2.6 mA at 3.3 V)"}, "bestFor": "Turning the collector-emitter switch ON (HIGH) or OFF (LOW)."},
  {"name": "Collector (C)", "summary": "Receives current coming out of the load.", "specs": {"Connects to": "Low side of load", "Switch state": "Pulls near GND when ON", "Current": "Full load current"}, "bestFor": "Sinking load current safely away from your microcontroller."},
  {"name": "Emitter (E)", "summary": "Common return path to ground.", "specs": {"Connects to": "Shared GND", "Reference": "Both GPIO and load share GND", "Note": "Check datasheet pinout!"}, "bestFor": "Completing both the base control loop and load loop."}
]}
```
:::

## Predict what happens without a base resistor

The path from **Base to Emitter** inside an NPN transistor behaves like a silicon diode with a **~0.7 V** forward drop. That means a **3.3 V** GPIO pin driving through a **1 kΩ** base resistor sends `(3.3 − 0.7) / 1000 = 2.6 mA` into the base—plenty to switch a much heavier collector load.

::: {.vblock data-type="predict" data-id="el8-c3p"}
You wire a 3.3 V GPIO pin straight to an NPN transistor's Base (Emitter at GND) with NO base resistor. When the pin goes HIGH, what happens?

- Only 1 mA flows because transistors limit their own base current
- Excess current surges from the GPIO pin through the 0.7 V base-emitter diode to GND, risking pin damage
- The transistor stays permanently OFF

```json
{"answer": 1, "why": "Just like an LED, the base-emitter junction will not limit its own current once it passes ~0.7 V. Always put a base resistor (like 1 kΩ) in series."}
```
:::

::: {.vblock data-type="microcheck" data-id="el8-c3q"}
A 3.3 V GPIO pin drives an NPN base through a 1 kΩ resistor (V_BE = 0.7 V). How many milliamps (mA) flow into the base?

```json
{"type": "typed", "answer": ["2.6"], "numeric": true, "tolerance": 0.1, "explanation": "I_B = (3.3 V − 0.7 V) / 1000 Ω = 2.6 mA."}
```
:::

## Spot the missing common-ground bug

When your microcontroller runs on 3.3 V USB power and your load runs on a separate 5 V battery pack, current still needs a return path back to its own source. Because both the base control loop and the collector load loop exit through the **Emitter**, tying both grounds together gives the transistor a single voltage reference. Without that shared ground, the base never sees 0.7 V above the emitter and stays firmly off.

::: {.vblock data-type="fault-finder" data-id="el8-c4f"}
Your 3.3 V GPIO pin goes HIGH through a 1 kΩ resistor to the NPN base, and the load has 5 V from a separate battery pack. Nothing turns on because the 3.3 V board GND and 5 V battery GND are not connected together.

- You cannot switch a 5 V load from a 3.3 V GPIO pin
- The control circuit and load circuit lack a shared common GND reference
- You need a 1 MΩ base resistor

```json
{"symptom": "Separate 3.3 V controller and 5 V battery load; transistor never switches on.", "faults": ["You cannot switch a 5 V load from a 3.3 V GPIO pin", "The control circuit and load circuit lack a shared common GND reference", "You need a 1 MΩ base resistor"], "answer": 1, "fix": "Connect the 3.3 V board GND and the 5 V battery negative terminal together at the transistor's Emitter."}
```
:::

::: {.vblock data-type="microcheck" data-id="el8-c5q"}
In a low-side NPN switch, which terminal connects directly to shared GND?

- Base
- Collector
- Emitter

```json
{"answer": 2, "explanation": "In a low-side NPN switch, the Emitter ties to GND while the Collector sinks current from the low side of the load."}
```
:::

## Optional parts & safety

**If you want real parts (optional):** a general-purpose NPN transistor (such as a 2N2222 or PN2222A—always verify E-B-C vs C-B-E in your exact datasheet!), a 1 kΩ base resistor, an LED + 330 Ω load, and ≤ 5 V DC power. Everything here works 100% offline.

## Common mistake → Quick fix

**Mistake:** Guessing the E-B-C pin order of a black three-legged TO-92 transistor from memory.

**Quick fix:** Read the exact part number printed on the flat face and check its datasheet pinout before powering up.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el8-c7"}
- **NPN terminals:** **Base** (control), **Collector** (load low-side), **Emitter** (GND).
- **Base current formula:** `I_B = (V_GPIO − 0.7 V) / R_base` (3.3 V + 1 kΩ → **2.6 mA**).
- **Two rules:** Always include a **base resistor**, and always tie **common GND** between controller and load.
- **Pinout check:** Never guess TO-92 pin order—verify the datasheet for your exact part.
:::
