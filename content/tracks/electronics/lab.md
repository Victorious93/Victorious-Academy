---
{
  "title": "Predict, Measure, and Fault-Find a Status LED Circuit",
  "minutes": 20
}
---

## Goal

Use the built-in [status LED lab](#labs/status-led) (and optionally a breadboard you own) to predict current with Ohm's law, verify how resistor size changes current, and diagnose a simulated broken loop.

## Safety and scope

You can complete this entire lab offline inside the virtual LED simulator with no hardware. If you also wire it on a real breadboard you own, use only a 3.3 V or 5 V DC power rail (such as a bench supply or a microcontroller board you own), never connect an LED without a series resistor, and never probe mains AC power.

## Steps

1. Open [Diagnose a status LED](#labs/status-led) with the resistor at **330 Ω** and **Return path connected** checked.
2. Before checking the readout, calculate the expected current for a 3.3 V supply and 2.0 V red LED: `(3.3 − 2.0) / 330`. Compare your number with the displayed **3.9 mA**.
3. Switch the resistor to **1 kΩ** (1,000 Ω). Predict the new current (`1.3 / 1000`) and confirm the readout drops to **1.3 mA**.
4. Uncheck **Return path connected** to inject an open-circuit fault. Note that the readout becomes `Open return · 0.0 mA · LED off` even though the 3.3 V supply is still on.
5. Reconnect the return path, then calculate on paper what current would flow on a **5.0 V** rail with the same 2.0 V red LED and a **330 Ω** resistor (`3.0 / 330 ≈ 9.1 mA`) versus a **1 kΩ** resistor (`3.0 / 1000 = 3.0 mA`).

## Check your result

- Virtual lab at 3.3 V shows **3.9 mA** at 330 Ω, **1.3 mA** at 1 kΩ, and **0.0 mA** when the return path is open.
- Your 5.0 V paper calculations match **9.1 mA** (330 Ω) and **3.0 mA** (1 kΩ).
- You can explain in one sentence why an open return wire stops current everywhere in a series loop.

## Clean up

If you wired a physical breadboard you own, disconnect power first, put the LED and resistors back in your parts bin, and double-check that no bare jumper wires are left touching across power rails.
