---
{
  "id": 6,
  "title": "Series and Parallel Circuits",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Predict how voltage and current split when parts sit end-to-end versus side-by-side.",
  "evidence": "desk-checked",
  "references": [
    "S401",
    "S403"
  ],
  "quiz": [
    {
      "question": "Two 1 kΩ (1000 Ω) resistors are wired in series. What is their total resistance in ohms?",
      "type": "typed",
      "answer": [
        "2000"
      ],
      "numeric": true,
      "tolerance": 1,
      "explanation": "Resistances in series simply add: R_total = R1 + R2 = 1000 Ω + 1000 Ω = 2000 Ω (2 kΩ)."
    },
    {
      "question": "Two identical 1 kΩ (1000 Ω) resistors are wired in parallel across a 5.0 V supply. What is their combined resistance in ohms?",
      "type": "typed",
      "answer": [
        "500"
      ],
      "numeric": true,
      "tolerance": 1,
      "explanation": "Two equal resistors in parallel cut the total resistance in half: (1000 × 1000) / (1000 + 1000) = 500 Ω."
    },
    {
      "question": "In a series circuit, what stays identical through every single component in the loop?",
      "options": [
        "Current (amps / milliamps)",
        "Voltage across every component",
        "Resistance of every component"
      ],
      "answer": 0,
      "explanation": "Because there is only one path, the exact same current flows through every part in series, while voltage drops add up to the supply voltage."
    },
    {
      "question": "Why should two LEDs wired in parallel each have their own series resistor instead of sharing one resistor?",
      "options": [
        "Parallel branches cannot share a power supply",
        "Tiny forward-voltage differences cause the lower-V_f LED to hog current and burn unevenly",
        "One shared resistor stops both LEDs from turning on"
      ],
      "answer": 1,
      "explanation": "No two LEDs have identical forward voltage. With one shared resistor, the LED with the slightly lower V_f draws more current, heats up, and can fail early."
    },
    {
      "question": "Which two statements are true for components wired in parallel across a 5.0 V rail?",
      "type": "multi",
      "options": [
        "Each parallel branch sees the full 5.0 V across it",
        "Total supply current equals the sum of all branch currents",
        "Opening one branch shuts off current in every other branch",
        "Total resistance is always higher than the largest branch resistor"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Parallel branches share the same voltage, their currents add up, and removing one branch leaves the other branches running."
    }
  ]
}
---

## One road vs. many lanes

Every circuit you build combines two basic patterns: **series** (end-to-end on one path) and **parallel** (side-by-side across the same two nodes). Knowing which rules apply lets you predict voltages and currents without guessing.

**You'll learn** how voltage, current, and resistance behave in both layouts—and why parallel LEDs need separate resistors.

## Try it first: compare series and parallel

Tap each layout below to compare how voltage, current, and faults behave.

::: {.vblock data-type="compare" data-id="el6-c2"}
Compare series vs parallel circuits: Series shares one current path, voltages add, R_total = R1 + R2, one break stops all. Parallel shares one voltage across branches, currents add, R_total drops below the smallest branch, one break only stops its own branch.

```json
{"items": [
  {"name": "Series (end-to-end)", "summary": "One single loop through every component.", "specs": {"Current": "Same everywhere", "Voltage": "Splits and adds to V_supply", "Resistance": "R_total = R1 + R2"}, "bestFor": "LED + current-limiting resistor, voltage dividers."},
  {"name": "Parallel (side-by-side)", "summary": "Multiple branches across the same two nodes.", "specs": {"Voltage": "Same across every branch", "Current": "Adds: I_total = I1 + I2", "Resistance": "1/R_total = 1/R1 + 1/R2"}, "bestFor": "Powering independent LEDs, sensors, or modules from one rail."}
]}
```
:::

## Predict total resistance before doing algebra

Adding another resistor **in series** makes the road longer, so resistance goes **up**. Adding another resistor **in parallel** opens an extra lane for charge, so total resistance always goes **down**—even below the smallest individual resistor in the group. With two identical 1 kΩ resistors in series you get **2 kΩ**; in parallel you get **500 Ω**.

::: {.vblock data-type="predict" data-id="el6-c3p"}
You wire two 1 kΩ resistors in parallel across a 5.0 V supply. Compared to a single 1 kΩ resistor, what happens to total current drawn from the supply?

- It cuts in half (2.5 mA)
- It stays the same (5.0 mA)
- It doubles (10.0 mA)

```json
{"answer": 2, "why": "Each 1 kΩ branch sees the full 5.0 V and draws 5.0 mA independently, so the supply delivers 5.0 + 5.0 = 10.0 mA (equivalent to 500 Ω)."}
```
:::

::: {.vblock data-type="microcheck" data-id="el6-c3q"}
Two 1 kΩ (1000 Ω) resistors are wired in series. What is their total resistance in ohms?

```json
{"type": "typed", "answer": ["2000"], "numeric": true, "tolerance": 1, "explanation": "Series resistances add directly: 1000 Ω + 1000 Ω = 2000 Ω."}
```
:::

## Why two parallel LEDs need two resistors

Suppose you want two red status LEDs powered from one 3.3 V rail. Beginners often try to save a penny by putting **one** 330 Ω resistor in front of two LEDs wired side by side.

Even LEDs from the same bag have slightly different forward drops (say 1.95 V vs. 2.05 V). The lower-voltage LED hogs most of the current, glows brighter, runs hotter, and wears out first.

**Takeaway:** Give every parallel LED branch its own series resistor.

::: {.vblock data-type="reveal" data-id="el6-c4r"}
Check the math: two 3.3 V red LED branches in parallel, each with its own 330 Ω resistor, draw 3.9 mA per branch—7.8 mA total from the supply. If one LED fails open, the other keeps glowing at 3.9 mA.

```json
{"label": "Show the two-branch current math", "hideLabel": "Hide math"}
```
:::

::: {.vblock data-type="microcheck" data-id="el6-c5q"}
In a parallel circuit across a 5.0 V supply, one branch wire breaks open. What happens to the other branches?

- Every other branch also stops working
- The remaining branches keep seeing 5.0 V and keep running normally
- Voltage across the remaining branches doubles to 10 V

```json
{"answer": 1, "explanation": "Each parallel branch connects directly across the supply rails, so opening one branch leaves the others untouched."}
```
:::

## Optional parts & safety

**If you want real parts (optional):** wire two 1 kΩ resistors in series and then in parallel on an unpowered breadboard, checking total resistance with your multimeter in Ω mode (expect ~2 kΩ vs ~500 Ω). Keep bench power at **≤ 5 V DC**. Everything here works 100% offline.

## Common mistake → Quick fix

**Mistake:** Sharing one series resistor across two or more parallel LEDs.

**Quick fix:** Give each LED its own dedicated series resistor so current stays balanced and predictable.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el6-c7"}
- **Series:** same **current**, voltages add, `R_total = R1 + R2`.
- **Parallel:** same **voltage**, currents add, `1/R_total = 1/R1 + 1/R2`.
- **Two equal parallel resistors:** `R_total = R / 2` (e.g., two 1 kΩ → **500 Ω**).
- **LED rule:** Always one resistor per parallel LED branch.
:::
