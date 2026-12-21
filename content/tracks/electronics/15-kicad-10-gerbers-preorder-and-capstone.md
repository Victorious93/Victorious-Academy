---
{
  "id": 15,
  "title": "KiCad 10.0: Gerbers, Pre-Order Checklist, and Capstone",
  "tier": "Pro",
  "format": "cards",
  "hook": "Export and inspect Gerbers + drill files, then troubleshoot three planted faults on the capstone board.",
  "evidence": "desk-checked",
  "references": [
    "S397",
    "S399",
    "S405"
  ],
  "quiz": [
    {
      "question": "What two file sets must you generate from KiCad 10.0 and zip together before sending a 2-layer board to a PCB manufacturer?",
      "options": [
        "Only the .kicad_sch schematic file",
        "Gerber layer files (F.Cu, B.Cu, F.Mask, B.Mask, F.SilkS, B.SilkS, Edge.Cuts) plus Excellon drill files (.drl)",
        "A screenshot of the breadboard"
      ],
      "answer": 1,
      "explanation": "Fab houses use Gerber files for each copper/mask/silk/outline layer and Excellon drill files for plated (PTH) and non-plated (NPTH) holes."
    },
    {
      "question": "Why should you ALWAYS open your exported files in KiCad's Gerber Viewer before uploading them to a fab house?",
      "options": [
        "To visually verify that every layer, drill hole, polarity mark, and Edge.Cuts outline exported cleanly with nothing missing or misaligned",
        "Because Gerber Viewer automatically fixes schematic bugs",
        "Because fab houses require a Gerber Viewer password"
      ],
      "answer": 0,
      "explanation": "Inspecting the actual output files catches missing Edge.Cuts, unrefilled copper zones, missing drill files, or clipped silkscreen before you spend money."
    },
    {
      "question": "Capstone fault check: your exported Gerbers show crisp copper traces and pads, yet Gerber Viewer shows ZERO holes anywhere on the board. What did you forget to export?",
      "options": [
        "The F.SilkS layer",
        "The Excellon drill files (.drl for PTH/NPTH holes)",
        "The schematic symbol library"
      ],
      "answer": 1,
      "explanation": "Plotting Gerbers alone does not create drill data—you must also click 'Generate Drill Files' in KiCad's Plot dialog."
    },
    {
      "question": "Which two items belong on every pre-order and first-power-up safety checklist for a newly fabricated 3.3 V PCB?",
      "type": "multi",
      "options": [
        "Check +3V3 to GND resistance with an unpowered multimeter before applying power for the first time",
        "Confirm clear polarity markings on silkscreen for D1 (LED) and J1 (+3V3 / GND / BTN_IN)",
        "Skip DRC if the board looks nice in 3D view",
        "Plug the brand-new board straight into 12 V to test if anything smokes"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "A quick unpowered continuity/ohms check catches dead power-to-ground shorts before you power up, and clear silkscreen labels prevent backwards wiring."
    },
    {
      "question": "Put the final PCB release and bring-up steps in the right order.",
      "type": "order",
      "items": [
        "Refill copper zones (B) and verify 0 ERC and 0 DRC errors",
        "Plot Gerber layers and generate Excellon drill files (.drl)",
        "Inspect every layer and drill overlay in KiCad Gerber Viewer",
        "After assembly, check +3V3-to-GND continuity unpowered before applying 3.3 V DC"
      ],
      "explanation": "Refill → DRC → Export Gerbers + drills → Visual Gerber review → Unpowered short check before first power."
    }
  ]
}
---

## Ship a board that works on Revision 1

You have come full circle: from Ohm's law on a 3.3 V LED loop to a complete 2-layer KiCad 10.0 **LED & button breakout PCB**. Before a factory ever etches copper, you export **Gerber** and **Excellon drill** files—and inspect every layer yourself.

**You'll learn** the exact Gerber export sequence, the pre-order checklist, and how to catch three classic capstone faults offline.

## Try it first: export and inspect in four steps

Follow the standard KiCad 10.0 manufacturing export flow from **File → Fabrication Outputs → Gerbers**.

::: {.vblock data-type="steps" data-id="el15-c2s"}
1. Refill all zones (B) and confirm 0 DRC errors and 0 unrouted nets.
2. Plot Gerbers: F.Cu, B.Cu, F.Mask, B.Mask, F.SilkS, B.SilkS, and Edge.Cuts.
3. Click Generate Drill Files to export Excellon .drl (PTH and NPTH holes).
4. Open all Gerbers + .drl files together in KiCad Gerber Viewer and inspect.

```json
{"steps": [
  {"title": "1. Refill & final DRC", "detail": "Press B to refill copper pours, then run DRC one last time so no stale zone or unrouted net slips out.", "check": "0 errors, 0 unrouted"},
  {"title": "2. Plot Gerber layers", "detail": "Check F.Cu, B.Cu, F.Mask, B.Mask, F.SilkS, B.SilkS, and Edge.Cuts, then click Plot into a clean gerbers/ folder.", "fail": "Forgetting Edge.Cuts leaves the fab house with no board outline."},
  {"title": "3. Generate drill files", "detail": "In the same dialog, click Generate Drill Files (Excellon format) so plated through-holes (PTH) and mounting holes (NPTH) exist.", "fail": "Missing .drl files mean zero drilled holes for headers and LEDs!"},
  {"title": "4. Inspect in Gerber Viewer", "detail": "Load every Gerber and .drl file in KiCad Gerber Viewer. Toggle layers one by one to check drill alignment, polarity marks, and board outline.", "check": "All pads, holes, labels, and outline verified"}
]}
```
:::

## Capstone fault 1: inspect the Gerbers

Test your eye on a planted fault in a student's capstone export package. Imagine opening the zip folder right before uploading it to a fab house—spotting a missing layer here saves both money and a two-week wait.

::: {.vblock data-type="fault-finder" data-id="el15-c3f"}
You open the capstone zip in KiCad Gerber Viewer. F.Cu, B.Cu, F.Mask, F.SilkS, and Edge.Cuts all look sharp—but there are no drill holes inside J1, R1, or D1 pads.

- Through-hole pads do not need drill holes
- Excellon drill files (.drl) were never generated or included in the zip
- The board needs 4 copper layers

```json
{"symptom": "All Gerber copper/mask/silk/outline layers render cleanly, but zero drill holes appear.", "faults": ["Through-hole pads do not need drill holes", "Excellon drill files (.drl) were never generated or included in the zip", "The board needs 4 copper layers"], "answer": 1, "fix": "Open File → Fabrication Outputs → Drill Files (Excellon), generate both PTH and NPTH .drl files into your output folder, and re-verify in Gerber Viewer."}
```
:::

## Capstone fault 2 & 3: polarity and first bring-up

Even after Gerbers pass inspection, two last traps ruin first-time boards: **missing silkscreen polarity marks** (guessing which pad is +3V3 or LED cathode during assembly) and **powering up without checking for shorts**. A ten-second unpowered continuity check between **+3V3** and **GND** catches stray solder bridges before 3.3 V DC ever touches the copper.

::: {.vblock data-type="microcheck" data-id="el15-c4q"}
Before plugging 3.3 V DC into a freshly soldered PCB for the very first time, what quick multimeter check should you run while power is OFF?

- Measure DC current across +3V3 and GND
- Check continuity / resistance between +3V3 and GND to verify there is no dead short
- Touch both probes to mains AC

```json
{"answer": 1, "explanation": "An unpowered continuity or ohms check between +3V3 and GND catches solder bridges immediately before power can damage anything."}
```
:::

::: {.vblock data-type="microcheck" data-id="el15-c4q2"}
Which set of files tells a PCB factory BOTH where copper/mask/outline go AND where to drill through-holes?

- Only .kicad_pro
- Gerber layer files + Excellon drill files (.drl)
- A PDF of the schematic

```json
{"answer": 1, "explanation": "Gerbers define each 2D layer; Excellon .drl files define every plated and non-plated drill hole."}
```
:::

## Pre-order capstone checklist

Complete every item below before zipping a board for fabrication (evidence: *desk-checked* in-app; *verified on hardware* if you build it yourself).

::: {.vblock data-type="checklist" data-id="el15-c5"}
- Schematic ERC shows **0 errors**; footprints match exact part datasheets.
- PCB zones refilled (`B`) and DRC shows **0 errors, 0 unrouted nets**.
- `F.SilkS` clearly labels `+3V3`, `GND`, `BTN_IN`, and LED cathode (`K` / flat).
- Both **Gerbers** (including `Edge.Cuts`) and **Excellon `.drl` drill files** inspected in Gerber Viewer.
- First power-up plan: unpowered `+3V3`-to-`GND` short check, then **≤ 5 V DC** only.
:::

**If you want real hardware (optional):** if you solder a real board, work in a ventilated area, wear eye protection, keep hands clear of the hot iron tip, and never exceed ≤ 5 V DC. Everything in this track is 100% passable offline.

## Common mistake → Quick fix

**Mistake:** Uploading a Gerber zip straight to a PCB manufacturer without opening it in Gerber Viewer first.

**Quick fix:** Treat Gerber Viewer as your final flight check—every layer and drill file gets eyes on it before ordering.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el15-c7"}
- **Export package:** Gerbers (`F.Cu`, `B.Cu`, `F.Mask`, `B.Mask`, `F.SilkS`, `B.SilkS`, `Edge.Cuts`) + **Excellon `.drl` drills**.
- **Always inspect:** Open the exported zip in **KiCad Gerber Viewer** before ordering.
- **Bring-up rule:** Unpowered `+3V3`-to-`GND` continuity check BEFORE first 3.3 V power-on.
- **Capstone complete:** You can now read circuits, size parts, debug faults, and review a 2-layer KiCad 10.0 board!
:::
