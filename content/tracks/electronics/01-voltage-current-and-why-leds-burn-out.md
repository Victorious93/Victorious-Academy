---
{
  "id": 1,
  "title": "Voltage, Current, and Why LEDs Burn Out",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "In the 3.3 V status LED lab with a 330 Ω resistor and a closed switch, about how much current flows through the LED?",
      "type": "typed",
      "answer": [
        "3.9"
      ],
      "numeric": true,
      "tolerance": 0.1,
      "explanation": "With a 3.3 V supply and a 2.0 V red LED drop, 1.3 V sits across the 330 Ω resistor, giving 1.3 / 330 ≈ 0.00394 A (3.9 mA)."
    },
    {
      "question": "Why does connecting a bare red LED straight across a 3.3 V or 5 V power rail burn it out?",
      "options": [
        "Once an LED conducts, it offers very little resistance of its own, so current spikes past its safe limit",
        "The LED reverses the supply voltage and drains the battery backwards",
        "The LED blocks all current until its legs melt"
      ],
      "answer": 0,
      "explanation": "After reaching its forward voltage (around 2.0 V for a red LED), an LED cannot limit its own current—you need a series resistor to cap the flow."
    },
    {
      "question": "In the lab, you switch the resistor from 330 Ω to 1 kΩ while keeping the return path closed. What happens?",
      "options": [
        "Current rises to 13 mA and the LED gets brighter",
        "Current drops from 3.9 mA to 1.3 mA and the LED stays on, just dimmer",
        "Current drops to 0.0 mA and the LED turns off"
      ],
      "answer": 1,
      "explanation": "Higher resistance means less current for the same 1.3 V across the resistor: 1.3 V / 1000 Ω = 1.3 mA."
    },
    {
      "question": "Which two things must be true for current to flow through the series LED loop?",
      "type": "multi",
      "options": [
        "The power supply is on and above the LED's forward drop",
        "The return path to ground is closed",
        "The resistor is removed from the loop",
        "The LED is placed backwards"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Current needs both a voltage push above the LED's forward drop and a complete closed loop back to the supply return."
    },
    {
      "question": "You open the return switch in the lab. The 3.3 V supply is still on, yet the readout shows 0.0 mA. Why?",
      "options": [
        "The resistor absorbed all the voltage",
        "The LED burned out",
        "An open switch breaks the loop, so charge has no complete path to flow"
      ],
      "answer": 2,
      "explanation": "Voltage can still be present at the supply, but without a closed loop back to return, current everywhere in a series circuit is zero."
    }
  ]
}
---

## In plain words

**Voltage** is electrical push (volts, V). **Current** is how much charge flows through the wire (milliamps, mA). A **resistor** (ohms, Ω) is the speed limit that keeps an LED from drinking too much current and burning out.

## Try it first

Use the live circuit below before reading any theory. You can also [open the standalone LED lab](#labs/status-led).

1. Leave the resistor at **330 Ω** and check the current readout.
2. Switch the resistor to **1 kΩ** (1,000 Ω). Watch what happens to the current.
3. Uncheck **Return path connected** and check both the current and the LED.

<div class="led-embed" data-embed="status-led"></div>

## How it works

This circuit is one continuous **series loop**:

`3.3 V supply → resistor → LED anode (+) → LED cathode (−) → switch → return`

- **Why the LED needs a resistor:** A red LED takes about **2.0 V** to turn on. Once it conducts, it acts almost like a short wire—it will not limit its own current. Without a resistor in series, current spikes and fries the LED (or the microcontroller pin driving it).
- **What the resistor does:** The resistor takes the leftover voltage (**3.3 V − 2.0 V = 1.3 V**) and sets the current.
  - At **330 Ω**, current is **3.9 mA**—bright enough to see and well below a typical 20 mA LED maximum.
  - At **1 kΩ**, resistance is roughly 3× larger, so current drops to **1.3 mA**—still on, just dimmer.

## Break it & fix it

- **Break it:** Uncheck **Return path connected**. The readout drops to `Open return · 0.0 mA · LED off`.
- **What just happened:** The 3.3 V supply is still live, but breaking the return wire stops current everywhere in the loop at once.
- **Fix it:** Check **Return path connected** again. Current immediately returns to **3.9 mA** (at 330 Ω) and the LED lights back up.

## Going deeper

Real LEDs vary by color and part number—a red 5 mm indicator LED typically has a forward drop (**V_f**) around 1.8–2.2 V and a max continuous current around 20 mA, while blue or white LEDs often drop 3.0–3.3 V. The interactive lab fixes the supply at 3.3 V and the red LED drop at 2.0 V so you can test the math cleanly before touching real hardware.
