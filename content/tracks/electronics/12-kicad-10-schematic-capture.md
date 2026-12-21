---
{
  "id": 12,
  "title": "KiCad 10.0: Schematic Capture",
  "tier": "Advanced",
  "format": "cards",
  "hook": "Build your LED/button schematic in KiCad 10.0—symbols, wires, power flags, and footprints.",
  "evidence": "desk-checked",
  "references": [
    "S397",
    "S398",
    "S400"
  ],
  "quiz": [
    {
      "question": "Put the core KiCad 10.0 schematic capture steps in the right order before moving to PCB layout.",
      "type": "order",
      "items": [
        "Create a KiCad project and open the Schematic Editor (.kicad_sch)",
        "Place symbols (J1, R1, D1, R2, SW1, C1) and wire pins with power symbols (+3V3, GND)",
        "Annotate reference designators so no '?' placeholders remain and assign physical footprints",
        "Run Electrical Rules Check (ERC) and resolve every error before updating the PCB"
      ],
      "explanation": "KiCad needs annotated symbols, assigned physical footprints, and a clean ERC before transferring the netlist to the PCB Editor."
    },
    {
      "question": "Why do you often need to attach a PWR_FLAG symbol to +3V3 and GND when power enters a KiCad schematic through a simple 2-pin header (J1)?",
      "options": [
        "Connector pins are marked Passive, so ERC needs PWR_FLAG to know that an external supply drives those power nets",
        "PWR_FLAG adds a physical voltage regulator to the PCB",
        "KiCad cannot draw wires without PWR_FLAG on every resistor"
      ],
      "answer": 0,
      "explanation": "Because a generic pin header has Passive pins rather than Power Output pins, ERC warns 'Input Power pin not driven' unless you place PWR_FLAG on the power and ground nets."
    },
    {
      "question": "What is the difference between a schematic symbol and a PCB footprint in KiCad 10.0?",
      "options": [
        "They are identical files",
        "A symbol defines logical pins for the schematic; a footprint defines real physical copper pads, drill holes, and courtyard dimensions for the PCB",
        "A footprint only stores the component's price"
      ],
      "answer": 1,
      "explanation": "One schematic resistor symbol (R) can map to many different physical footprints (such as axial through-hole or 0805 SMD)."
    },
    {
      "question": "What happens if you try to run 'Update PCB from Schematic' while a resistor still has no footprint assigned?",
      "options": [
        "KiCad invents a random footprint size automatically",
        "KiCad flags a missing footprint error and will not place that part on the board until you assign one",
        "The resistor is turned into a copper wire"
      ],
      "answer": 1,
      "explanation": "Every schematic component (except virtual symbols like power flags) must have an assigned footprint before PCB layout."
    },
    {
      "question": "Which two practices make a KiCad 10.0 schematic easier to build and debug later?",
      "type": "multi",
      "options": [
        "Set clear component values (like 330R, 10k, 100nF) right on each symbol",
        "Place a No-Connect (X) flag on intentionally unused IC pins instead of leaving them dangling",
        "Leave reference designators as R? and D? permanently",
        "Skip footprint assignment until after ordering the PCB"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Clear values carry straight into your BOM and silkscreen, and No-Connect flags tell ERC that an unused pin is intentional."
    }
  ]
}
---

## Turning a paper sketch into a real KiCad 10.0 project

**KiCad 10.0** is a free, open-source EDA suite used by hobbyists and hardware engineers alike. Every board starts in the **Schematic Editor** (`.kicad_sch`), where you capture logical connections and map each symbol to a real physical footprint.

**You'll learn** the complete KiCad 10.0 schematic capture sequence—no desktop install required to master the workflow.

## Try it first: walk through the KiCad 10.0 schematic workflow

Step through the exact five stages you use to capture our LED/button board in KiCad 10.0. Keep power symbols pointing cleanly up (**+3V3**) and ground symbols pointing down (**GND**) so the sheet stays readable when you revisit it months later.

::: {.vblock data-type="steps" data-id="el12-c2s"}
1. Create a new KiCad 10.0 project (.kicad_pro, .kicad_sch, .kicad_pcb).
2. Place symbols (A) for J1, R1, D1, R2, SW1, and C1.
3. Wire pins (W) and attach +3V3, GND, and PWR_FLAG power symbols (P).
4. Set values (330R, 10k, 100nF) and confirm unique designators (no '?').
5. Assign physical footprints matching your exact parts.

```json
{"steps": [
  {"title": "1. Create project", "detail": "File → New Project creates the project manager file (.kicad_pro), schematic (.kicad_sch), and blank board (.kicad_pcb) together.", "check": "led-button.kicad_pro"},
  {"title": "2. Place symbols (A)", "detail": "Press A to pick Conn_01x03 (J1), R (R1, R2), LED (D1), SW_Push (SW1), and C (C1) from KiCad's built-in libraries.", "check": "All 6 parts placed"},
  {"title": "3. Wire & add power (W, P)", "detail": "Press W to wire pin-to-pin, P to add +3V3 and GND power symbols, and attach PWR_FLAG to both rails since J1 pins are Passive.", "fail": "Skipping PWR_FLAG triggers an ERC 'power pin not driven' error."},
  {"title": "4. Set values & annotate", "detail": "Double-click each part (or press V) to enter 330R, 10k, and 100nF. Confirm every part has a unique number (R1, R2, not R?).", "check": "Zero '?' references"},
  {"title": "5. Assign footprints", "detail": "Open the Footprint Assignment Tool to link each symbol to its real physical pad geometry (e.g., 2.54 mm header, 5 mm LED, axial or 0805 resistor).", "fail": "Missing footprints block Update PCB from Schematic."}
]}
```
:::

## Predict why ERC complains about a 2-pin power header

Every pin in a KiCad symbol has an **electrical type** (Input, Output, Passive, Power Input, Power Output). A generic header like `Conn_01x03` uses **Passive** pins.

::: {.vblock data-type="predict" data-id="el12-c3p"}
You wire a 3-pin header (J1) to your +3V3 and GND rails, then run ERC. Why might KiCad warn that a power input pin is not driven?

- KiCad does not support 3.3 V circuits
- Header pins are Passive, so you need a PWR_FLAG symbol on +3V3 and GND to tell ERC external power feeds those nets
- You forgot to solder the header

```json
{"answer": 1, "why": "PWR_FLAG is a virtual symbol (no PCB footprint) that explicitly marks a passive connector net as externally powered."}
```
:::

::: {.vblock data-type="microcheck" data-id="el12-c3q"}
What does a KiCad **footprint** define that a schematic **symbol** does not?

- The electrical net name
- The exact physical copper pads, drill holes, silkscreen outline, and courtyard on the PCB
- The resistor's ohm value

```json
{"answer": 1, "explanation": "Symbols define logical connectivity; footprints define the physical copper and mechanical dimensions for manufacturing."}
```
:::

## Choosing beginner-friendly footprints

If you plan to hand-solder your first board, **through-hole (THT)** footprints—such as a 2.54 mm pin header, 5 mm LED, and axial 1/4 W resistors—are forgiving and easy to inspect. Surface-mount (**0805 SMD**) parts save board space once you are comfortable with fine tweezers. Remember that one schematic symbol (like **R**) can link to dozens of physical footprints, so you always pick the exact package you intend to buy and solder.

::: {.vblock data-type="microcheck" data-id="el12-c4q"}
Put the first three KiCad 10.0 schematic capture steps in order.

- Place symbols and wire connections
- Create the KiCad project and open the Schematic Editor
- Assign physical footprints to every annotated symbol

```json
{"type": "order", "items": ["Create the KiCad project and open the Schematic Editor", "Place symbols and wire connections", "Assign physical footprints to every annotated symbol"], "explanation": "Create the project first, capture and wire the schematic symbols, then assign physical footprints before PCB layout."}
```
:::

## Pre-ERC schematic checklist

::: {.vblock data-type="checklist" data-id="el12-c5"}
- Every symbol has a real value (`330R`, `10k`, `100nF`) and unique reference designator.
- `+3V3` and `GND` carry `PWR_FLAG` symbols where power enters through `J1`.
- Unused pins carry a No-Connect (`X`) flag.
- Every non-virtual symbol has a verified physical footprint assigned.
:::

**If you want real software (optional):** install **KiCad 10.0** (free at kicad.org) on a desktop computer to follow along directly. Always keep your project files inside one dedicated folder so KiCad finds its libraries cleanly. Everything in this lesson works 100% offline inside the app.

## Common mistake → Quick fix

**Mistake:** Wiring near a pin's tip without landing squarely on the pin connection circle, leaving a silent open net.

**Quick fix:** Zoom in so wires snap to the pin grid, and always verify every connection with ERC.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el12-c7"}
- **KiCad 10.0 keys:** `A` add symbol, `W` wire, `P` power symbol, `V` edit value, `Q` no-connect flag.
- **Files:** `.kicad_pro` (project), `.kicad_sch` (schematic), `.kicad_pcb` (board).
- **PWR_FLAG:** Virtual marker telling ERC that a passive header supplies power.
- **Rule:** Never jump to PCB layout until symbols are annotated and footprints assigned.
:::
