---
{
  "id": 1,
  "title": "Voltage, Current, and Why LEDs Burn Out",
  "tier": "Beginner",
  "format": "cards",
  "hook": "Test a live 3.3 V LED circuit to see voltage, current, and resistance in action.",
  "evidence": "simulated",
  "references": [
    "S401",
    "S403"
  ],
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

## Why a bare LED pops in a split second

**Voltage** (V) is electrical push. **Current** (mA) is how much charge flows. A **resistor** (Ω) is the speed limit that stops an LED from drinking too much current.

**You'll learn** how all three work together in one series loop—without touching real hardware.

## Try it first: change the resistor and break the loop

Test the live 3.3 V circuit below before reading any rules. Switch from **330 Ω** to **1 kΩ**, then uncheck **Return path connected**.

::: {.vblock data-type="circuit-lab" data-id="el1-lab"}
Interactive 3.3 V status LED lab: 330 Ω gives 3.9 mA, 1 kΩ gives 1.3 mA, and opening the return path drops current to 0.0 mA.
:::

## What just happened inside the loop

The circuit is one continuous **series loop**:

`3.3 V supply → resistor → LED anode (+) → LED cathode (−) → switch → return`

A red LED takes about **2.0 V** to turn on. Once it conducts, it acts almost like a short wire and will not limit its own current. The resistor absorbs the leftover **1.3 V** (`3.3 − 2.0`) and caps the flow.

**Takeaway:** Never connect a bare LED straight across a power rail—always put a resistor in series.

::: {.vblock data-type="microcheck" data-id="el1-c3q"}
What happens when you switch the series resistor from 330 Ω to 1 kΩ while the loop stays closed?

- Current rises to 13 mA
- Current drops from 3.9 mA to 1.3 mA and the LED dims
- Current drops to 0.0 mA

```json
{"answer": 1, "explanation": "A larger resistance limits current further: 1.3 V / 1000 Ω = 1.3 mA."}
```
:::

## Voltage without a closed loop

When you uncheck **Return path connected**, the 3.3 V supply is still live, yet the readout drops to `0.0 mA · LED off`.

Think of a garden hose with a kinked valve: water pressure is still waiting at the faucet, but zero water flows until the path opens back to the drain.

**Takeaway:** Voltage can sit at a supply pin with zero current flowing if the return loop is open.

::: {.vblock data-type="predict" data-id="el1-c4p"}
You double the resistor value in a closed 3.3 V red LED circuit while keeping the supply fixed. What happens to the current?

- It roughly doubles
- It stays the same
- It roughly halves

```json
{"answer": 2, "why": "Current equals voltage across the resistor divided by resistance (I = V_R / R), so doubling R cuts current in half."}
```
:::

## Break it & fix it

In the simulator above, opening the return switch breaks the entire loop at once. Closing it restores **3.9 mA** at 330 Ω immediately.

**If you want real parts (optional):** a solderless breadboard, a red 5 mm LED, 330 Ω and 1 kΩ resistors, and a 3.3 V or 5 V USB/battery supply. Keep power at **≤ 5 V DC** and never touch mains AC. Everything here works 100% offline without parts.

::: {.vblock data-type="microcheck" data-id="el1-c5q"}
In the 3.3 V lab with a 2.0 V red LED and a 330 Ω resistor, how many milliamps flow when the switch is closed?

```json
{"type": "typed", "answer": ["3.9"], "numeric": true, "tolerance": 0.1, "explanation": "(3.3 V − 2.0 V) / 330 Ω ≈ 0.00394 A, or 3.9 mA."}
```
:::

## Common mistake → Quick fix

**Mistake:** Testing a loose LED straight across a 3.3 V or 5 V supply "just for a second."

**Quick fix:** Put a 330 Ω to 1 kΩ resistor in series every time before turning power on.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el1-c7"}
- **Voltage (V):** push; **Current (mA):** flow; **Resistance (Ω):** speed limit.
- **Red LED drop:** ~2.0 V; resistor drops the rest (`3.3 − 2.0 = 1.3 V`).
- **3.3 V lab:** 330 Ω → **3.9 mA**; 1 kΩ → **1.3 mA**; open return → **0.0 mA**.
- **Safety:** ≤ 5 V DC only; never wire a bare LED directly across power rails.
:::
