---
{
  "id": 3,
  "title": "Debugging a Dead LED Circuit",
  "tier": "Intermediate",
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

## In plain words

When an LED will not light up, do not guess and rip out every wire. Walk the series loop from power to return in order—almost every dead LED circuit comes down to an open path, backwards polarity, or the wrong resistor.

## Try it first

Simulate two different "bad" circuits in the lab below (or [open the standalone LED lab](#labs/status-led)):

1. Uncheck **Return path connected**—notice it reads `Open return · 0.0 mA · LED off`.
2. Reconnect the switch and select **1 kΩ**—now it reads `1.3 mA · LED on`. Notice the difference between **truly dead (0.0 mA)** and **dim but alive (1.3 mA)**.

<div class="led-embed" data-embed="status-led"></div>

## How it works

Because every part sits in one loop, test four things in order:

1. **Supply rail:** Is 3.3 V (or 5 V) actually turned on? No supply push means no current.
2. **Closed return path:** Is the switch closed and the ground wire seated? One loose jumper breaks the whole loop.
3. **LED polarity:** An LED is a one-way diode. The **anode (+)** (longer leg) goes toward the positive supply/resistor; the **cathode (−)** (shorter leg, flat edge on the rim) goes toward the return path.
4. **Resistor value:** Color bands are easy to misread. Confusing **330 Ω** with **100 kΩ** shrinks current on 3.3 V to **0.013 mA**, which looks completely dead to your eyes.

## Break it & fix it

Match the symptom to the fix:

- **Fault 1 — Open return wire:** Current is **0.0 mA** even though the supply rail measures 3.3 V. **Fix:** Close the switch or reseat the return wire to ground.
- **Fault 2 — Backwards LED:** Loop is closed and the resistor is 330 Ω, yet current stays **0.0 mA**. **Fix:** Turn off power, flip the LED so the flat edge/shorter leg faces return, and retest.
- **Fault 3 — Oversized resistor (100 kΩ instead of 330 Ω):** Loop is closed and polarity is right, yet the LED looks dark because `1.3 V / 100,000 Ω = 0.013 mA`. **Fix:** Swap in a **330 Ω** resistor to restore **3.9 mA**.

## Going deeper

In any single series loop, **current is the same at every point**—before the resistor, inside the LED, and after the switch. On a real bench, set a multimeter to **DC volts** first: confirm 3.3 V across the supply rails, then measure across the switch or suspected break. Seeing the full 3.3 V across an open switch confirms the break is right there.
