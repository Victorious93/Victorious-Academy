---
{
  "title": "Status LED Circuit Lab & KiCad 10.0 LED/Button Board Review",
  "minutes": 35
}
---

## Goal

Complete both halves of the Electronics & PCB capstone offline:
1. Use the built-in [status LED lab](#labs/status-led) (*simulated*) to predict and verify Ohm's law current and open-circuit fault behavior.
2. Perform a complete pre-fabrication review (*desk-checked*) of the 6-part **3.3 V LED & active-low button board** (`J1`, `R1` 330 Ω, `D1` red LED, `R2` 10 kΩ pull-up, `SW1` tactile button, `C1` 0.1 µF decoupling cap) for **KiCad 10.0**—no parts kit or desktop KiCad required.

## Safety and scope

You can complete this entire lab 100% offline inside the app with zero hardware. If you also build the breadboard or solder a fabricated PCB you own (*verified on hardware*):
- Use **≤ 5 V DC** battery or USB power only. **Never probe or wire mains AC power.**
- Disconnect power before rewiring, never use continuity or resistance mode on a powered circuit, and never put a multimeter in current (mA/A) mode across a power rail.
- If soldering, use ventilation and eye protection, and keep hands clear of the hot tip.

## Steps

1. **Part A — Interactive LED circuit (*simulated*):** Open [Diagnose a status LED](#labs/status-led) with **330 Ω** and **Return path connected** checked. Confirm `(3.3 − 2.0) / 330 ≈ 3.9 mA`.
2. Switch the resistor to **1 kΩ** (1,000 Ω) and confirm **1.3 mA**. Uncheck **Return path connected** and confirm `Open return · 0.0 mA · LED off`.
3. Calculate on paper the 5.0 V rail current with the same 2.0 V red LED: **330 Ω** (`3.0 / 330 ≈ 9.1 mA`) and **1 kΩ** (`3.0 / 1000 = 3.0 mA`).
4. **Part B — Button pull-up & decoupling check (*desk-checked*):** Verify the active-low button current when `SW1` is pressed across `+3V3` through `R2` (10 kΩ): `3.3 / 10,000 = 0.33 mA`, and confirm `C1` (0.1 µF non-polarized ceramic) sits across `+3V3` and `GND` right next to `J1`.
5. **Part C — KiCad 10.0 schematic & ERC audit (*desk-checked*):** Verify all 6 parts have unique designators (`J1, R1, D1, R2, SW1, C1`), `PWR_FLAG` is attached to both `+3V3` and `GND` (since `J1` pins are Passive), `D1` Pin 1 matches Cathode (`K`, flat edge / square pad) in the datasheet, and ERC reports **0 errors**.
6. **Part D — KiCad 10.0 PCB, DRC & Gerber review (*desk-checked*):** Confirm `Edge.Cuts` is a closed outline, `B.Cu` has a filled `GND` zone (`B` pressed to refill), DRC reports **0 errors and 0 unrouted nets**, silkscreen labels `+3V3`, `GND`, `BTN_IN`, and LED `K` stay off bare pads, and both **Gerber layers** and **Excellon `.drl` drill files** are checked in Gerber Viewer.

## Check your result

- Virtual LED lab shows **3.9 mA** (330 Ω), **1.3 mA** (1 kΩ), and **0.0 mA** (open return).
- Paper math matches **9.1 mA** (5 V / 330 Ω), **3.0 mA** (5 V / 1 kΩ), and **0.33 mA** (3.3 V / 10 kΩ pull-up).
- Pre-fabrication review accounts for `PWR_FLAG`, datasheet pin-1 polarity on `D1`, closed `Edge.Cuts`, refilled `GND` zone, **0 ERC / 0 DRC** errors, and both Gerbers + `.drl` drill files.

## Clean up

If you built a physical breadboard or soldered prototype you own, disconnect ≤ 5 V DC power first, check `+3V3`-to-`GND` continuity unpowered before any first power-on, and store loose leads so nothing bridges power rails.
