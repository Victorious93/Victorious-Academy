---
{
  "id": 7,
  "title": "Switches, Buttons, and Pull-Up Resistors",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Stop floating inputs from glitching randomly—wire a clean active-low button with a pull-up.",
  "evidence": "desk-checked",
  "references": [
    "S403"
  ],
  "quiz": [
    {
      "question": "What happens if you connect a push button between a microcontroller GPIO input and GND with NO pull-up or pull-down resistor?",
      "options": [
        "The pin stays steadily at 0 V when released",
        "When released, the pin floats and picks up random electrical noise (false HIGH/LOW triggers)",
        "The microcontroller automatically outputs 5 V"
      ],
      "answer": 1,
      "explanation": "An open switch leaves the input disconnected from any defined voltage. Its high impedance acts like a tiny antenna, flipping randomly."
    },
    {
      "question": "In an active-low button circuit (3.3 V → 10 kΩ pull-up → GPIO pin → button → GND), what voltage does the GPIO pin read when the button is NOT pressed?",
      "options": [
        "0 V (LOW)",
        "1.65 V",
        "3.3 V (HIGH)"
      ],
      "answer": 2,
      "explanation": "With the button open, virtually no current flows through the 10 kΩ pull-up resistor, so the resistor holds the pin steadily at 3.3 V (HIGH)."
    },
    {
      "question": "In that same 3.3 V circuit with a 10 kΩ pull-up resistor, about how many milliamps (mA) flow through the resistor while you hold the button down?",
      "type": "typed",
      "answer": [
        "0.33"
      ],
      "numeric": true,
      "tolerance": 0.03,
      "explanation": "When pressed, the button connects the bottom of the 10 kΩ resistor to GND: I = 3.3 V / 10,000 Ω = 0.00033 A = 0.33 mA."
    },
    {
      "question": "Why is wiring a push button straight between +3.3 V and GND with no resistor dangerous?",
      "options": [
        "Pressing the button creates a direct short circuit across the power supply",
        "The button will not click mechanically",
        "The pin will float even when pressed"
      ],
      "answer": 0,
      "explanation": "Closing a direct wire from +3.3 V to GND shorts the supply rail, overheating the regulator or tripping over-current protection."
    },
    {
      "question": "Put the signal states of an active-low pull-up button in order from rest to press and release.",
      "type": "order",
      "items": [
        "Button released: 10 kΩ pull-up holds GPIO pin steady at 3.3 V (HIGH)",
        "Button pressed: closed switch pulls GPIO pin straight to GND (0 V, LOW)",
        "Current through 10 kΩ pull-up is safely limited to 0.33 mA while held",
        "Button released again: switch opens and pull-up returns pin to 3.3 V (HIGH)"
      ],
      "explanation": "The pull-up defines the idle HIGH state and limits current during the LOW press."
    }
  ]
}
---

## Why a bare button triggers ghost presses

Wire a push button between a microcontroller input and ground, run your code, and watch the screen flicker randomly before you even touch the button. That glitch is a **floating input**—a pin connected to nothing when the switch is open.

**You'll learn** how a simple **10 kΩ pull-up resistor** eliminates ghost presses and prevents dead shorts.

## Try it first: predict the pin voltage

Picture a **3.3 V** rail feeding a **10 kΩ** resistor, which meets a GPIO input pin and a normally-open push button going to **GND**.

::: {.vblock data-type="predict" data-id="el7-c2p"}
You press and hold the push button down, closing the path to GND. What voltage does the GPIO pin see now?

- 3.3 V (HIGH)
- 0 V (LOW), while 0.33 mA flows safely through the 10 kΩ resistor
- A dead short that resets the power supply

```json
{"answer": 1, "why": "The closed button ties the GPIO pin directly to GND (0 V). Meanwhile the 10 kΩ resistor limits current from 3.3 V to GND to just 3.3 / 10,000 = 0.33 mA."}
```
:::

## How an active-low pull-up works

A digital input must always sit clearly near **3.3 V (HIGH)** or **0 V (LOW)**—never left hanging in mid-air. A **10 kΩ pull-up resistor** gently ties the input to **3.3 V** while the button is open, yet yields cleanly to **0 V** the moment you press the switch to **GND**.

::: {.vblock data-type="steps" data-id="el7-c3s"}
1. Idle (button open): 10 kΩ pull-up holds the pin at 3.3 V (HIGH).
2. Pressed (button closed): switch ties the pin directly to GND (LOW).
3. Safe current: 10 kΩ caps current to 0.33 mA while held.
4. Released: switch opens and the pin snaps cleanly back to HIGH.

```json
{"steps": [
  {"title": "Idle state (HIGH)", "detail": "Button is open. Almost zero current enters the GPIO input, so the 10 kΩ resistor pulls the pin cleanly up to 3.3 V.", "check": "Pin = 3.3 V (HIGH)"},
  {"title": "Pressed state (LOW)", "detail": "Button closes to GND, overriding the gentle 10 kΩ pull-up and pulling the GPIO pin to 0 V.", "check": "Pin = 0 V (LOW)"},
  {"title": "Current safely limited", "detail": "Because 10 kΩ sits between +3.3 V and the button, only 3.3 V / 10,000 Ω = 0.33 mA flows while held.", "fail": "Without the resistor, pressing the button shorts +3.3 V straight to GND!"},
  {"title": "Software reading", "detail": "This is called active-low logic: LOW means pressed, HIGH means released. Many MCUs also offer internal pull-ups."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="el7-c3q"}
With a 3.3 V rail and a 10 kΩ pull-up resistor, how many milliamps (mA) flow through the resistor while the button is held down?

```json
{"type": "typed", "answer": ["0.33"], "numeric": true, "tolerance": 0.03, "explanation": "I = 3.3 V / 10,000 Ω = 0.00033 A, or 0.33 mA."}
```
:::

## Spot the 4-pin tactile button wiring trap

Standard 4-pin breadboard push buttons have two pairs of pins that are **always shorted internally**. Rotating the button 90 degrees turns it into a permanent closed wire! Straddling the center trench and connecting **diagonally opposite corners** guarantees you wire across the actual switch contacts, not an internal bridge. You can also test any switch with unpowered continuity mode before powering the board.

::: {.vblock data-type="fault-finder" data-id="el7-c4f"}
You wire a 4-pin tactile button with a 10 kΩ pull-up, but the GPIO pin reads 0 V continuously even when nobody is pressing the button.

- The 10 kΩ pull-up is too small
- You wired to two pins on the same internally connected side of the 4-pin button
- Active-low buttons always read 0 V when released

```json
{"symptom": "GPIO reads 0 V constantly even with the button released.", "faults": ["The 10 kΩ pull-up is too small", "You wired to two pins on the same internally connected side of the 4-pin button", "Active-low buttons always read 0 V when released"], "answer": 1, "fix": "Use opposite diagonal corners of a 4-pin tactile button—or check pairs with your multimeter's continuity mode while unpowered."}
```
:::

::: {.vblock data-type="microcheck" data-id="el7-c5q"}
Why is a floating input pin a problem on a microcontroller?

- It drains the battery immediately
- It picks up ambient electrical noise and randomly triggers HIGH or LOW
- It permanently locks the pin at 0 V

```json
{"answer": 1, "explanation": "A disconnected high-impedance input acts like an antenna, causing unpredictable readings."}
```
:::

## Optional parts & safety

**If you want real parts (optional):** a 4-pin tactile push button and a 10 kΩ resistor on a breadboard. Straddle the button across the center trench and confirm switch pins with unpowered continuity mode before powering a ≤ 5 V DC rail. Everything here works offline.

## Common mistake → Quick fix

**Mistake:** Wiring a button straight from **+3.3 V** to **GND** or guessing which two pins of a 4-pin button switch.

**Quick fix:** Put a **10 kΩ pull-up** in series, and wire diagonally opposite legs of a 4-pin button.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el7-c7"}
- **Floating pin:** disconnected input that glitches randomly from noise.
- **Active-low pull-up:** `+3.3 V → 10 kΩ → GPIO + Button → GND`.
- **States:** Released = **HIGH (3.3 V)**; Pressed = **LOW (0 V)**, drawing only **0.33 mA**.
- **4-pin button trick:** Wire diagonally opposite pins (verify with unpowered continuity beep).
:::
