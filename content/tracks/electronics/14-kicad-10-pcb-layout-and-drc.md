---
{
  "id": 14,
  "title": "KiCad 10.0: PCB Layout and DRC",
  "tier": "Advanced",
  "format": "cards",
  "hook": "Place parts, define Edge.Cuts, route F.Cu/B.Cu copper with a GND pour, and clear DRC.",
  "evidence": "desk-checked",
  "references": [
    "S397",
    "S399"
  ],
  "quiz": [
    {
      "question": "Which KiCad PCB layer defines the physical outer shape where the factory cuts your circuit board?",
      "options": [
        "F.Cu (Front Copper)",
        "Edge.Cuts",
        "F.SilkS (Front Silkscreen)"
      ],
      "answer": 1,
      "explanation": "Edge.Cuts must be a single closed polygon or rectangle so the PCB manufacturer knows the exact mechanical board outline."
    },
    {
      "question": "Put the KiCad 10.0 PCB layout steps in the cleanest order.",
      "type": "order",
      "items": [
        "Run Update PCB from Schematic to import footprints and ratsnest airwires",
        "Draw a closed board outline on the Edge.Cuts layer and arrange parts cleanly",
        "Route signal and power traces on F.Cu / B.Cu and add a filled GND copper zone",
        "Run Design Rules Check (DRC) and fix every clearance, silkscreen, and unrouted-net finding"
      ],
      "explanation": "Importing footprints, setting the board boundary and placement, routing copper with a ground pour, and verifying with DRC is the standard KiCad workflow."
    },
    {
      "question": "What are the thin straight lines (ratsnest / airwires) shown between pads before you route copper tracks?",
      "options": [
        "Finished copper traces ready for fabrication",
        "Unrouted logical connections from your schematic showing which pads still need copper tracks or a zone fill",
        "Factory cut lines"
      ],
      "answer": 1,
      "explanation": "Ratsnest lines disappear as you route each net. Any remaining airwire means an unrouted net that DRC will flag."
    },
    {
      "question": "Why do designers place a filled GND copper zone (ground pour) on the back copper layer (B.Cu) of a 2-layer board?",
      "options": [
        "It provides a short, low-resistance return path for every GND pad and simplifies routing",
        "It turns a 2-layer board into a 4-layer board",
        "It replaces the need for an Edge.Cuts outline"
      ],
      "answer": 0,
      "explanation": "A filled GND pour connects ground pads cleanly through thermal reliefs, cuts noise, and reduces trace clutter."
    },
    {
      "question": "Which two errors will KiCad's Design Rules Check (DRC) catch before you export Gerbers?",
      "type": "multi",
      "options": [
        "Two different copper tracks placed closer together than your minimum clearance rule",
        "An unrouted net where two pads were never connected in copper",
        "Whether you bought the right brand of multimeter",
        "Whether a resistor color band was misread on a breadboard"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "DRC validates physical copper clearances, track widths, unrouted items, silkscreen overlap, and board-edge margins."
    }
  ]
}
---

## Turning connections into real copper

Once ERC is clean, you click **Update PCB from Schematic** in KiCad 10.0 to bring every footprint into the **PCB Editor** (`.kicad_pcb`). Now logical wires become physical copper tracks, drill holes, and silkscreen text on a 2-layer board.

**You'll learn** what each PCB layer does, how to place and route cleanly, and how **DRC** guards against manufacturing defects.

## Try it first: know the core 2-layer PCB layers

Tap each KiCad layer below to see what the factory builds from it.

::: {.vblock data-type="compare" data-id="el14-c2"}
Compare KiCad 2-layer PCB layers: F.Cu & B.Cu (front and back copper tracks/pads/zones), F.Mask & B.Mask (solder mask openings exposing bare pads), F.SilkS (printed white labels like R1, D1, +3V3), Edge.Cuts (closed mechanical outline where the board is cut).

```json
{"items": [
  {"name": "F.Cu / B.Cu (Copper)", "summary": "Actual conductive copper tracks, pads, and GND zones.", "specs": {"Front": "F.Cu (signal & power tracks)", "Back": "B.Cu (often a filled GND zone)", "Vias": "Plated holes linking F.Cu ↔ B.Cu"}, "bestFor": "Carrying electrical current between component pads."},
  {"name": "F.Mask / B.Mask", "summary": "Protective insulating coating with openings over solder pads.", "specs": {"Role": "Prevents accidental solder bridges", "Openings": "Only pads stay exposed for soldering"}, "bestFor": "Protecting copper traces from corrosion and shorts."},
  {"name": "F.SilkS (Silkscreen)", "summary": "Printed ink labels on top of the solder mask.", "specs": {"Shows": "R1, D1, +3V3, GND, LED flat mark", "Rule": "Keep silkscreen ink off bare pads!"}, "bestFor": "Making hand-assembly and debugging painless."},
  {"name": "Edge.Cuts", "summary": "Closed outline telling the fab house where to cut the board.", "specs": {"Shape": "Must form one closed loop", "Margin": "Keep copper tracks ≥ 0.3 mm inside edge"}, "bestFor": "Defining exact board size and mounting-hole shape."}
]}
```
:::

## Five steps from ratsnest to clean DRC

Good placement does 80% of the routing work. Arrange footprints until the thin **ratsnest airwires** cross as little as possible before drawing a single copper track. Keep connectors near board edges, park decoupling capacitor **C1** right next to power entry, and leave breathing room around button **SW1** so fingers do not hide status LED **D1**.

::: {.vblock data-type="steps" data-id="el14-c3s"}
1. Update PCB from Schematic (F8) to pull footprints and ratsnest in.
2. Draw a closed rectangle on Edge.Cuts (e.g., 40 mm × 30 mm).
3. Place J1 on the edge, C1 near J1 power pins, D1 and SW1 clearly accessible.
4. Route +3V3 and BTN_IN tracks (X) on F.Cu; fill a GND zone on B.Cu (B to refill).
5. Run DRC and clear every clearance, silkscreen, and unrouted-net finding.

```json
{"steps": [
  {"title": "1. Import footprints (F8)", "detail": "Update PCB from Schematic brings J1, R1, D1, R2, SW1, and C1 onto the canvas linked by thin ratsnest airwires.", "check": "0 import errors"},
  {"title": "2. Draw Edge.Cuts outline", "detail": "Select the Edge.Cuts layer and draw one closed rectangle (say 40 mm × 30 mm). Leave clearance from the edge.", "fail": "An open gap in Edge.Cuts stops fab houses from milling your board."},
  {"title": "3. Place parts smartly", "detail": "Put J1 near a board edge, C1 right next to +3V3/GND entry, and space D1 and SW1 so fingers can press SW1 without blocking the LED.", "check": "Short, uncrossed ratsnest"},
  {"title": "4. Route tracks & GND zone", "detail": "Use thicker tracks for power (e.g. 0.5 mm) and 0.25–0.3 mm for signals on F.Cu. Add a filled GND copper zone on B.Cu and press B to refill.", "check": "0 unrouted nets"},
  {"title": "5. Run DRC", "detail": "Inspect → Design Rules Checker verifies track clearances, drill spacing, silkscreen overlap, and confirms zero unrouted nets.", "check": "0 DRC errors"}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="el14-c3q"}
Which KiCad layer MUST contain a single closed loop defining your board's physical perimeter?

- F.Cu
- Edge.Cuts
- F.SilkS

```json
{"answer": 1, "explanation": "Edge.Cuts tells the board manufacturer the exact mechanical outline to cut."}
```
:::

## Spot the DRC failure before exporting

Never skip **DRC**—even a 0.1 mm copper clearance mistake can fuse two nets together at the factory, turning your clean schematic into a dead short. DRC also confirms zero unrouted ratsnest airwires remain and checks that silkscreen ink does not cover bare solder pads.

::: {.vblock data-type="fault-finder" data-id="el14-c4f"}
After routing your LED/button board, DRC reports: "1 unrouted item: Net GND between D1 pad 1 and B.Cu GND zone." You drew a GND zone outline on B.Cu, yet the zone looks empty.

- You need to wire D1 pad 1 to +3V3 instead
- You drew the GND zone outline on B.Cu but forgot to fill zones (press B), leaving D1 pad 1 unconnected
- KiCad does not allow GND zones on B.Cu

```json
{"symptom": "DRC reports 1 unrouted GND connection even though a B.Cu GND zone boundary exists.", "faults": ["You need to wire D1 pad 1 to +3V3 instead", "You drew the GND zone outline on B.Cu but forgot to fill zones (press B), leaving D1 pad 1 unconnected", "KiCad does not allow GND zones on B.Cu"], "answer": 1, "fix": "Press B (Edit → Fill All Zones) so copper pours into the GND zone and ties D1 pad 1 through thermal-relief spokes, then re-run DRC."}
```
:::

::: {.vblock data-type="microcheck" data-id="el14-c5q"}
What do leftover ratsnest airwires indicate when you finish routing?

- Extra strength reinforcement bars
- Unrouted electrical connections that still need copper tracks or a filled zone
- Solder mask openings

```json
{"answer": 1, "explanation": "Every ratsnest line represents a missing copper connection; DRC flags any remaining unrouted net."}
```
:::

## Optional software & safety

**If you want real software (optional):** practice placing and routing this 6-part board in **KiCad 10.0** PCB Editor on a desktop PC, checking your fab house's minimum trace/space rules (most beginner boards easily stay at ≥ 0.25 mm trace and ≥ 0.2 mm clearance). Press **B** to refill copper zones anytime you move a trace or pad so your GND pour stays up to date. Everything here works 100% offline.

## Common mistake → Quick fix

**Mistake:** Leaving silkscreen labels (like `R1` or `+3V3`) sitting right on top of bare solder pads.

**Quick fix:** Move silkscreen text cleanly beside each part so labels stay legible after soldering and DRC reports zero silkscreen warnings.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el14-c7"}
- **Key layers:** `F.Cu` / `B.Cu` (copper), `F.Mask` (solder mask), `F.SilkS` (labels), `Edge.Cuts` (outline).
- **KiCad 10.0 keys:** `F8` update from schematic, `X` route track, `V` place via, `B` fill zones.
- **Ground pour:** Filled `GND` zone on `B.Cu` gives clean, low-noise return paths.
- **Gatekeeper:** Always run **DRC** until you see **0 errors, 0 unrouted nets**.
:::
