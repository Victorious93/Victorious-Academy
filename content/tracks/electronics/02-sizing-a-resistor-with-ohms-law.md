---
{
  "id": 2,
  "title": "Sizing a Resistor with Ohm's Law",
  "tier": "Beginner",
  "format": "cards",
  "hook": "Calculate the right series resistor for 3.3 V and 5 V rails before turning power on.",
  "evidence": "simulated",
  "references": [
    "S401"
  ],
  "quiz": [
    {
      "question": "A 5.0 V supply drives a red LED with a 2.0 V forward drop through a 330 Ω resistor. About how many milliamps (mA) flow?",
      "type": "typed",
      "answer": [
        "9.1"
      ],
      "numeric": true,
      "tolerance": 0.1,
      "explanation": "The resistor drops 5.0 − 2.0 = 3.0 V. By Ohm's law, I = 3.0 V / 330 Ω ≈ 0.00909 A, or 9.1 mA."
    },
    {
      "question": "Using the same 5.0 V supply and 2.0 V red LED, how many milliamps (mA) flow through a 1 kΩ (1000 Ω) resistor?",
      "type": "typed",
      "answer": [
        "3",
        "3.0"
      ],
      "numeric": true,
      "tolerance": 0.05,
      "explanation": "With 3.0 V across 1000 Ω, I = 3.0 / 1000 = 0.003 A, which is 3.0 mA."
    },
    {
      "question": "Put the steps for sizing an LED series resistor in the right order.",
      "type": "order",
      "items": [
        "Find the supply voltage and the LED forward voltage drop",
        "Subtract the LED drop from the supply voltage to get the voltage across the resistor",
        "Divide the resistor voltage by your target current (in amps)",
        "Pick the next standard resistor value up for safety"
      ],
      "explanation": "You always find V_R = V_supply − V_f first, compute R = V_R / I, and round up to a standard resistor value so current stays at or below your target."
    },
    {
      "question": "Your calculation for a 3.3 V supply calls for 260 Ω, and your parts drawer has 220 Ω and 330 Ω. Which is the safer pick if you want current at or below your target?",
      "options": [
        "330 Ω, because a higher resistance keeps current lower than the target",
        "220 Ω, because a lower resistance always keeps current lower",
        "Neither—resistor value does not change LED current"
      ],
      "answer": 0,
      "explanation": "Since I = V_R / R, rounding up to 330 Ω lowers current slightly below your target, protecting both the LED and the driver pin."
    },
    {
      "question": "Why did you subtract 2.0 V before dividing by 330 Ω in the 3.3 V lab?",
      "options": [
        "Because resistors always drop 2.0 V",
        "Because the LED uses about 2.0 V while conducting, leaving only 1.3 V across the resistor",
        "Because Ohm's law only works below 2 V"
      ],
      "answer": 1,
      "explanation": "Ohm's law applies to the voltage actually across the resistor (V_R = 3.3 − 2.0 = 1.3 V), not the total supply voltage."
    }
  ]
}
---

## Pick the resistor before you power up

Guessing a resistor value wastes parts or cooks a microcontroller pin. **Ohm's law** lets you calculate the exact current in ten seconds before anything gets powered.

**You'll learn** the four-step formula for sizing an LED resistor on both 3.3 V and 5.0 V rails.

## Try it first: predict before you switch

Use the live lab below to confirm **3.9 mA** at 330 Ω and **1.3 mA** at 1 kΩ, then predict what changes on a 5.0 V supply.

::: {.vblock data-type="circuit-lab" data-id="el2-lab"}
Interactive 3.3 V status LED lab: compare 330 Ω (3.9 mA) and 1 kΩ (1.3 mA) on a 3.3 V rail.
:::

::: {.vblock data-type="predict" data-id="el2-c2p"}
You move the same 2.0 V red LED and 330 Ω resistor from a 3.3 V supply to a 5.0 V supply. What happens to the current?

- It stays at 3.9 mA
- It rises to about 9.1 mA
- It drops to 1.3 mA

```json
{"answer": 1, "why": "At 5.0 V, the resistor must drop 5.0 − 2.0 = 3.0 V. By Ohm's law, 3.0 V / 330 Ω ≈ 9.1 mA."}
```
:::

## Ohm's law in four steps

Ohm's law links voltage, current, and resistance: **V = I × R** (or **I = V / R**, **R = V / I**). Always use the voltage **across the resistor**, not the raw supply voltage.

::: {.vblock data-type="steps" data-id="el2-c3s"}
1. Find supply voltage (V_supply) and LED forward drop (V_f).
2. Subtract: V_R = V_supply − V_f.
3. Divide: R = V_R / I_target (use amps, so 10 mA = 0.010 A).
4. Round up to the next standard resistor value.

```json
{"steps": [
  {"title": "Read supply and LED drop", "detail": "Example: 5.0 V supply and a red LED with V_f = 2.0 V.", "check": "V_supply = 5.0 V, V_f = 2.0 V"},
  {"title": "Subtract LED drop", "detail": "The resistor only sees the leftover voltage: V_R = 5.0 − 2.0 = 3.0 V.", "fail": "Forgetting to subtract V_f makes your current estimate too high."},
  {"title": "Divide by target current (in amps)", "detail": "For a 10 mA target (0.010 A): R = 3.0 V / 0.010 A = 300 Ω.", "check": "I = V_R / R"},
  {"title": "Round up to a standard value", "detail": "300 Ω sits between 220 Ω and 330 Ω. Pick 330 Ω so current stays safely below 10 mA (9.1 mA).", "fail": "Rounding down pushes current above your target."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="el2-c3q"}
With a 5.0 V supply, a 2.0 V red LED, and a 1 kΩ (1000 Ω) resistor, how many milliamps (mA) flow?

```json
{"type": "typed", "answer": ["3", "3.0"], "numeric": true, "tolerance": 0.05, "explanation": "V_R = 5.0 − 2.0 = 3.0 V. I = 3.0 V / 1000 Ω = 0.003 A = 3.0 mA."}
```
:::

## Why rounding up protects your parts

Resistors come in standard E12 values like **220 Ω, 330 Ω, 470 Ω, 1 kΩ, 4.7 kΩ, and 10 kΩ**. If your math says 260 Ω, picking **330 Ω** lowers current slightly and gives you safety margin.

**Takeaway:** Round resistance **up** for a safer, cooler LED and GPIO pin.

::: {.vblock data-type="microcheck" data-id="el2-c4q"}
Why do we subtract 2.0 V from 3.3 V before dividing by 330 Ω?

- Resistors always subtract 2.0 V
- The conducting red LED drops ~2.0 V, leaving 1.3 V across the resistor
- Ohm's law only works under 2 V

```json
{"answer": 1, "explanation": "Ohm's law uses the voltage directly across the resistor (V_R = V_supply − V_f)."}
```
:::

## Break it & fix it: choosing from a real drawer

Suppose you only have **100 Ω**, **330 Ω**, and **10 kΩ** resistors for a 5.0 V red LED circuit. At 100 Ω, current jumps to **30 mA**—above a typical 20 mA red LED limit. At 330 Ω, current is a safe **9.1 mA**.

**If you want real parts (optional):** a 1/4 W resistor assortment (220 Ω, 330 Ω, 1 kΩ, 10 kΩ) covers almost every beginner circuit. Disconnect ≤ 5 V DC power before swapping parts.

## Common mistake → Quick fix

**Mistake:** Dividing by milliamps instead of amps (writing `3.0 / 10 = 0.3 Ω` instead of `3.0 / 0.010 = 300 Ω`).

**Quick fix:** Convert milliamps to amps by moving the decimal three places left (`10 mA = 0.010 A`).

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el2-c7"}
- **Ohm's law:** `V = I × R`, `I = V / R`, `R = V / I`.
- **LED resistor formula:** `R = (V_supply − V_f) / I_target` (with `I` in amps).
- **5.0 V + 2.0 V red LED:** 330 Ω → **9.1 mA**; 1 kΩ → **3.0 mA**.
- **Rule of thumb:** Always round up to the next standard resistor value.
:::
