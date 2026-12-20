---
{
  "id": 2,
  "title": "Sizing a Resistor with Ohm's Law",
  "tier": "Beginner",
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

## In plain words

To pick a safe resistor for an LED, subtract the LED's voltage drop from your supply voltage, then divide by the current you want. That single two-step move is Ohm's law doing real work.

## Try it first

Make a prediction before you click: in the 3.3 V lab below, **1 kΩ** is roughly **3×** larger than **330 Ω**. What should happen to the current when you switch from 330 Ω to 1 kΩ? Test your guess right now (or [open the standalone LED lab](#labs/status-led)).

<div class="led-embed" data-embed="status-led"></div>

## How it works

Ohm's law connects voltage (**V**), current (**I** in amps), and resistance (**R** in ohms):

`I = V_R / R` and `R = V_R / I`

Here is the three-step recipe for any series LED:

1. **Find the voltage across the resistor:** `V_R = V_supply − V_f`
   - In our 3.3 V lab with a 2.0 V red LED: `V_R = 3.3 − 2.0 = 1.3 V`.
2. **Divide by resistance to check current:**
   - With **330 Ω**: `1.3 V / 330 Ω ≈ 0.00394 A = 3.9 mA`.
   - With **1 kΩ**: `1.3 V / 1000 Ω = 0.0013 A = 1.3 mA`—right on your 1/3 prediction.
3. **Try the same recipe on a 5.0 V rail** (common on USB power and many dev boards):
   - `V_R = 5.0 − 2.0 = 3.0 V`.
   - With **330 Ω**: `3.0 / 330 ≈ 9.1 mA` (bright and safe).
   - With **1 kΩ**: `3.0 / 1000 = 3.0 mA` (gentle indicator glow).

## Break it & fix it

- **Break it (too dim):** Set the lab to **1 kΩ**. At **1.3 mA**, a status LED works in a dark room, but it looks weak in daylight.
- **Break it (too hot, on paper):** Suppose someone grabs a **10 Ω** resistor on a **5.0 V** rail by mistake. Current jumps to `3.0 V / 10 Ω = 300 mA`—fifteen times a typical 20 mA LED rating. Instant smoke.
- **Fix it:** Calculate `R = (V_supply − V_f) / I_target`, then pick the **next standard resistor value up** (for example, **330 Ω** or **470 Ω**). Rounding up keeps current safely below your target.

## Going deeper

You can also sanity-check resistor heat with `P = V_R × I`. In the 3.3 V lab at 330 Ω, the resistor dissipates `1.3 V × 0.00394 A ≈ 0.0051 W` (**5.1 mW**)—barely warm compared to a common 1/4 W (**250 mW**) through-hole resistor.
