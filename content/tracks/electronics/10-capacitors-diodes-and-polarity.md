---
{
  "id": 10,
  "title": "Capacitors, Diodes, and Polarity",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Spot polarized parts before powering on, and use decoupling and flyback parts properly.",
  "evidence": "desk-checked",
  "references": [
    "S403",
    "S405"
  ],
  "quiz": [
    {
      "question": "Why do designers place a 0.1 µF (100 nF) ceramic decoupling capacitor right next to an IC's power (VCC) and GND pins?",
      "options": [
        "To act as a tiny local energy reservoir that smooths sudden switching current spikes",
        "To block DC power from reaching the chip",
        "To increase the supply voltage from 3.3 V to 5 V"
      ],
      "answer": 0,
      "explanation": "Digital chips draw sharp bursts of current when switching. A nearby 0.1 µF capacitor supplies instant local charge and reduces power-rail noise."
    },
    {
      "question": "Which component is NON-polarized (works in either orientation on a breadboard or PCB)?",
      "options": [
        "An aluminum electrolytic capacitor",
        "A standard 0.1 µF ceramic capacitor",
        "A light-emitting diode (LED)"
      ],
      "answer": 1,
      "explanation": "Ceramic capacitors and resistors have no polarity. Electrolytic capacitors, LEDs, and rectifier diodes are polarized."
    },
    {
      "question": "How is the cathode (−) end of a standard axial rectifier diode (such as a 1N4001 or 1N4148) marked on its body?",
      "options": [
        "With a printed stripe or band near the cathode end",
        "With a green dot in the exact center",
        "Diodes have no markings because polarity does not matter"
      ],
      "answer": 0,
      "explanation": "A silver, white, or black band marks the cathode end—matching the vertical bar on the diode schematic symbol."
    },
    {
      "question": "What happens if you solder or plug an aluminum electrolytic capacitor backwards across a DC power rail?",
      "options": [
        "It simply acts as a resistor",
        "Reverse voltage breaks down its internal oxide layer, causing overheating and potential venting or bursting",
        "It doubles its capacitance"
      ],
      "answer": 1,
      "explanation": "Electrolytic capacitors must match + to the higher voltage and the striped − side to ground; reverse bias damages them rapidly."
    },
    {
      "question": "Which two roles do diodes commonly play in beginner 3.3 V / 5 V circuits?",
      "type": "multi",
      "options": [
        "Blocking accidental reverse-battery power connections",
        "Serving as a flyback (freewheeling) diode across a relay coil or DC motor to clamp voltage spikes",
        "Amplifying weak audio signals like a transistor",
        "Storing large amounts of energy like a battery"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Diodes conduct in one direction, making them ideal for reverse-polarity protection and clamping inductive flyback spikes."
    }
  ]
}
---

## Parts that care which way they face

Resistors work in either direction. **Diodes, LEDs, and electrolytic capacitors do not.** Putting one in backwards can silence a circuit—or overheat and pop a capacitor right on your desk.

**You'll learn** how to read polarity markings, where to place decoupling capacitors, and why inductive loads need a flyback diode.

## Try it first: compare polarized vs. non-polarized parts

Tap each part below to see how to tell its pins apart before applying power.

::: {.vblock data-type="compare" data-id="el10-c2"}
Compare component polarity: Ceramic capacitor (0.1 µF, non-polarized, decoupling near ICs), Electrolytic capacitor (polarized, white minus stripe + shorter leg = negative), Rectifier diode (polarized, stripe marks cathode bar), LED (polarized, flat rim + short leg = cathode).

```json
{"items": [
  {"name": "Ceramic capacitor (0.1 µF)", "summary": "Tiny disc or SMD chip that smooths high-speed noise.", "specs": {"Polarized": "No (either way works)", "Value": "Often marked 104 (100 nF = 0.1 µF)", "Placement": "Right next to IC VCC & GND"}, "bestFor": "Decoupling power pins on microcontrollers and logic ICs."},
  {"name": "Electrolytic capacitor", "summary": "Cylindrical can holding larger bulk charge (10 µF–1000 µF).", "specs": {"Polarized": "YES — never reverse!", "Negative mark": "Bold − stripe + shorter leg", "Risk": "Heats up and vents if backwards"}, "bestFor": "Bulk power-rail smoothing where power enters a board."},
  {"name": "Rectifier / flyback diode", "summary": "One-way valve for current (anode → cathode).", "specs": {"Polarized": "YES", "Cathode mark": "Printed band near one end", "Drop": "~0.7 V (silicon)"}, "bestFor": "Reverse-power protection and clamping relay/motor spikes."}
]}
```
:::

## Predict what happens when a relay switches off

A relay coil or DC motor stores energy in a magnetic field. When your transistor suddenly snaps OFF, that collapsing field forces a sharp **high-voltage spike** across the coil—easily high enough to fry your transistor or reset your microcontroller. Meanwhile, digital chips draw sharp nanosecond current bursts when switching, which is why designers place a **0.1 µF (100 nF) ceramic decoupling capacitor** right beside every IC's VCC and GND pins.

::: {.vblock data-type="predict" data-id="el10-c3p"}
How do you wire a flyback (freewheeling) diode across a 5 V relay coil to protect the NPN transistor below it?

- In parallel across the coil, with the cathode stripe facing +5 V (reverse-biased during normal ON state)
- In parallel across the coil, with the cathode stripe facing GND (forward-biased across +5 V)
- In series with the transistor base

```json
{"answer": 0, "why": "Reverse-biased during normal operation so it stays out of the way, the diode conducts the instant the coil switches off, circulating the spike safely inside the coil loop."}
```
:::

::: {.vblock data-type="microcheck" data-id="el10-c3q"}
Where should a 0.1 µF (100 nF) ceramic decoupling capacitor be placed on a breadboard or PCB?

- As far from the chip as possible
- Right next to the IC's VCC and GND pins
- In series with a data signal wire

```json
{"answer": 1, "explanation": "Short wires keep inductance low so the capacitor can supply sudden switching current bursts immediately."}
```
:::

## Spot the reversed-polarity hazard

Always inspect striped markings before plugging in even a 5 V battery pack. Electrolytic capacitors carry a bold minus stripe along the negative leg, while silicon diodes mark their cathode with a contrasting band.

::: {.vblock data-type="fault-finder" data-id="el10-c4f"}
You add a 100 µF electrolytic capacitor across your 5 V and GND breadboard rails. When you apply power, the power LED dims and the cylindrical capacitor starts getting warm quickly.

- Electrolytic capacitors normally get hot on 5 V rails
- The electrolytic capacitor is plugged in backwards (its − stripe is on +5 V)
- 100 µF is too small for 5 V

```json
{"symptom": "Power rail sags and electrolytic capacitor heats up rapidly after power-on.", "faults": ["Electrolytic capacitors normally get hot on 5 V rails", "The electrolytic capacitor is plugged in backwards (its − stripe is on +5 V)", "100 µF is too small for 5 V"], "answer": 1, "fix": "Disconnect power immediately! Let it cool, discard a stressed capacitor, and orient the − stripe to GND and longer + leg to +5 V."}
```
:::

::: {.vblock data-type="microcheck" data-id="el10-c5q"}
Which end of a standard axial diode (like a 1N4148 or 1N4001) does the printed stripe mark?

- Anode (+)
- Cathode (−)
- Neither—it only marks wattage

```json
{"answer": 1, "explanation": "The stripe marks the cathode, matching the vertical bar on the diode's schematic symbol."}
```
:::

## Optional parts & safety

**If you want real parts (optional):** a handful of 0.1 µF ceramic caps, 100 µF (16 V+ rated) electrolytic caps, and 1N4148/1N4001 diodes. Always pick a capacitor voltage rating at least **2× your rail voltage** (e.g., 16 V cap on a 5 V rail) and unplug power before swapping parts. Double-check every striped diode and electrolytic cap before plugging in USB or battery power. Everything here works offline.

## Common mistake → Quick fix

**Mistake:** Assuming the bold stripe on an electrolytic capacitor marks the **positive (+)** side.

**Quick fix:** On aluminum electrolytic cans, the stripe with minus signs marks the **negative (−)** leg (the shorter lead).

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el10-c7"}
- **0.1 µF (104) ceramic cap:** **non-polarized**; place right next to IC `VCC`/`GND` for decoupling.
- **Electrolytic cap:** **polarized**; striped side + shorter leg = **negative (−)**; rate ≥ 2× rail voltage.
- **Diode stripe:** marks the **cathode (−)**; current flows anode → cathode.
- **Flyback diode:** reverse-biased across any relay coil or motor to catch turn-off spikes.
:::
