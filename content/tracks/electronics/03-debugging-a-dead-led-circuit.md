---
{
  "id": 3,
  "title": "Debugging a Dead LED Circuit",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Follow a four-step fault checklist to isolate any dead series LED loop fast.",
  "evidence": "simulated",
  "references": [
    "S403"
  ],
  "quiz": [
    {
      "question": "Put these troubleshooting checks for a dead series LED circuit in the most efficient order.",
      "type": "order",
      "items": [
        "Confirm the power supply is on and at the expected voltage",
        "Verify the return path and switch are closed with no loose wires",
        "Check LED polarity (anode toward supply/resistor, cathode toward return)",
        "Verify the resistor value is not orders of magnitude too large"
      ],
      "explanation": "Checking power, loop continuity, polarity, and component value in order isolates the fault without randomly swapping parts."
    },
    {
      "question": "Which faults will make a 3.3 V status LED stay completely dark (0.0 mA or too dim to see)?",
      "type": "multi",
      "options": [
        "The return wire to ground is disconnected",
        "The LED is inserted backwards (cathode toward the positive supply)",
        "A 100 kΩ resistor was accidentally used instead of 330 Ω",
        "A 330 Ω resistor is wired in series with a closed return switch"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "An open return or backwards LED drops current to 0.0 mA, and a 100 kΩ resistor limits current to 0.013 mA (invisible). A 330 Ω resistor in a closed 3.3 V loop runs cleanly at 3.9 mA."
    },
    {
      "question": "If you accidentally put a 100 kΩ (100,000 Ω) resistor in our 3.3 V / 2.0 V LED circuit, how many milliamps (mA) flow?",
      "type": "typed",
      "answer": [
        "0.013"
      ],
      "numeric": true,
      "tolerance": 0.002,
      "explanation": "I = 1.3 V / 100,000 Ω = 0.000013 A, which is 0.013 mA—too tiny to visibly light a standard LED."
    },
    {
      "question": "You flip an LED backwards in a breadboard circuit with a 330 Ω resistor and 3.3 V supply. What happens?",
      "options": [
        "It lights up a different color",
        "It blocks current (0.0 mA) because an LED is a diode that conducts in one direction",
        "It draws double the normal current"
      ],
      "answer": 1,
      "explanation": "LED stands for Light-Emitting Diode. At low reverse voltage like 3.3 V, a backwards LED blocks current and stays dark until you flip it."
    },
    {
      "question": "In a series loop (supply → resistor → LED → switch → return), the wire breaks between the LED and the switch. Where does current still flow?",
      "options": [
        "Through the resistor and LED, stopping only at the switch",
        "Only through the resistor",
        "Nowhere—current is 0.0 mA everywhere in a broken series loop"
      ],
      "answer": 2,
      "explanation": "A series circuit has only one path. One break anywhere in the loop stops current through every part in that loop."
    }
  ]
}
---

## Stop swapping parts at random

When a brand-new LED circuit stays dark, beginners often yank out every wire and start over. That wastes time and hides the real mistake so you repeat it next build.

A simple four-step checklist isolates any dead series loop in under a minute without guessing. **You'll learn** the exact order to check power, continuity, polarity, and resistor values.

## Try it first: inject and clear an open fault

In the live 3.3 V circuit below, uncheck **Return path connected** to simulate a loose ground jumper. Watch the readout drop to zero, then reconnect it to confirm the loop recovers.

::: {.vblock data-type="circuit-lab" data-id="el3-lab"}
Interactive 3.3 V status LED lab: uncheck Return path connected to see Open return · 0.0 mA · LED off.
:::

## Four checks in order

Always trace from the power supply outward. Each step rules out an entire class of failure before you touch the next component.

::: {.vblock data-type="steps" data-id="el3-c3s"}
1. Confirm supply power is on and at expected voltage.
2. Verify the return path and switch are closed.
3. Check LED polarity (anode + toward supply, cathode − toward return).
4. Confirm resistor value is not 100× too large.

```json
{"steps": [
  {"title": "1. Check supply voltage", "detail": "Verify the 3.3 V or 5 V rail is actually powered before blaming components.", "fail": "A dead battery or unpowered rail looks identical to a bad LED."},
  {"title": "2. Check the return path", "detail": "A single break anywhere in a series loop drops current to 0.0 mA everywhere.", "fail": "Look for loose ground jumpers or an open switch."},
  {"title": "3. Check LED polarity", "detail": "An LED is a diode: long leg (anode +) toward supply/resistor, flat edge / short leg (cathode −) toward ground.", "fail": "A backwards LED blocks current cleanly at 3.3 V and stays dark."},
  {"title": "4. Check resistor value", "detail": "A 100 kΩ resistor looks like a 100 Ω resistor at a glance, but limits current to 0.013 mA (invisible).", "check": "I = 1.3 V / 100,000 Ω = 0.013 mA"}
]}
```
:::

**Takeaway:** Power first, loop continuity second, LED polarity third, resistor value fourth.

## Why polarity and resistor scale fool beginners

An LED is a **diode**, meaning it conducts in only one direction. Put it in backwards on a 3.3 V rail and it blocks current cleanly—it won't explode, it just stays completely dark until you flip it.

Color bands also trick tired eyes. Swapping a **330 Ω** resistor for a **100 kΩ** resistor leaves the loop closed, yet drops current to **0.013 mA**—too faint for any human eye to see.

::: {.vblock data-type="microcheck" data-id="el3-c3q"}
You accidentally wire a 100 kΩ resistor instead of 330 Ω in the 3.3 V / 2.0 V LED loop. How many milliamps flow?

```json
{"type": "typed", "answer": ["0.013"], "numeric": true, "tolerance": 0.002, "explanation": "I = 1.3 V / 100,000 Ω = 0.000013 A, or 0.013 mA—far too tiny to see."}
```
:::

## Spot the fault in a dead circuit

Apply the four-step order to this realistic bench scenario before checking the answer.

::: {.vblock data-type="fault-finder" data-id="el3-c4f"}
Your 3.3 V supply reads 3.3 V, the return jumper is firmly seated, and the resistor is confirmed 330 Ω. The LED still draws 0.0 mA and stays dark.

- The supply voltage is too low for a red LED
- The LED is inserted backwards (cathode toward positive supply)
- The 330 Ω resistor is blocking all current

```json
{"symptom": "3.3 V supply is live, return path is closed, resistor is 330 Ω, yet current is 0.0 mA.", "faults": ["The supply voltage is too low for a red LED", "The LED is inserted backwards (cathode toward positive supply)", "The 330 Ω resistor is blocking all current"], "answer": 1, "fix": "Flip the LED so the anode (longer leg) faces the resistor/supply and the cathode (flat edge, shorter leg) faces ground."}
```
:::

::: {.vblock data-type="microcheck" data-id="el3-c4q"}
In a series loop, a wire breaks between the LED and the switch. Where does current still flow?

- Through the resistor and LED, stopping at the switch
- Only through the resistor
- Nowhere—current is 0.0 mA everywhere in a broken series loop

```json
{"answer": 2, "explanation": "A series circuit has one path. One break stops current everywhere in that loop."}
```
:::

## Break it & fix it

In real breadboard builds, **loose ground jumpers** and **backwards LEDs** cause most dead-circuit headaches. One open wire anywhere stops flow everywhere in the series loop at once.

**If you want real parts (optional):** disconnect ≤ 5 V DC power, flip a red LED backwards on a breadboard, reconnect power to see it stay dark safely, then power off and flip it back. Everything in this lesson works 100% offline without hardware.

## Common mistake → Quick fix

**Mistake:** Assuming a dark LED is burned out and tossing it before checking polarity or the return wire.

**Quick fix:** Check power → return path → LED orientation → resistor value in that exact order.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el3-c7"}
- **Fault order:** Supply voltage → return loop → LED polarity → resistor value.
- **LED legs:** Longer leg = **anode (+)**; shorter leg + flat rim = **cathode (−)**.
- **Series rule:** One open wire stops current everywhere (0.0 mA).
- **100 kΩ trap:** 1.3 V / 100,000 Ω = 0.013 mA—looks dead even though the loop is closed.
:::
