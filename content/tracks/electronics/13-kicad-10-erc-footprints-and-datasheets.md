---
{
  "id": 13,
  "title": "KiCad 10.0: ERC, Footprints, and Datasheets",
  "tier": "Advanced",
  "format": "cards",
  "hook": "Clear every Electrical Rules Check finding and verify footprint pinouts against the real datasheet.",
  "evidence": "desk-checked",
  "references": [
    "S397",
    "S398"
  ],
  "quiz": [
    {
      "question": "What does KiCad's Electrical Rules Check (ERC) inspect?",
      "options": [
        "Copper trace widths and board outline clearance on the PCB",
        "Logical electrical mistakes in the schematic—such as unconnected pins, duplicate designators, and conflicting output pins",
        "Shipping prices from PCB manufacturers"
      ],
      "answer": 1,
      "explanation": "ERC checks the schematic's electrical rules; DRC (Design Rules Check) checks physical copper geometry in the PCB Editor."
    },
    {
      "question": "ERC reports: 'Pin not connected' on Pin 4 of a connector you intentionally left unused. What is the clean way to clear it?",
      "options": [
        "Wire Pin 4 straight to +3V3",
        "Place a No-Connect (X) flag on Pin 4 so ERC knows it is intentionally unconnected",
        "Delete the entire connector"
      ],
      "answer": 1,
      "explanation": "A No-Connect flag explicitly documents an intentionally unused pin without creating accidental shorts."
    },
    {
      "question": "Why must you check the exact physical component datasheet against your chosen KiCad footprint before laying out the PCB?",
      "options": [
        "Footprints with similar names can have different pin numbering (e.g., LED cathode/anode or transistor E-B-C vs C-B-E) or wrong hole/pad pitch",
        "Datasheets list KiCad keyboard shortcuts",
        "KiCad footprints never include drill holes"
      ],
      "answer": 0,
      "explanation": "A mismatched pin number or hole pitch means the physical part will not fit—or will be wired backwards—when the board arrives."
    },
    {
      "question": "In KiCad's standard Device:LED symbol and standard LED footprints, which pin number is the Cathode (K, flat edge / shorter leg)?",
      "options": [
        "Pin 1 (K = Cathode), and Pin 2 (A = Anode)",
        "Pin 1 is always Anode and Pin 2 is always Cathode",
        "LEDs have no pin numbers in KiCad"
      ],
      "answer": 0,
      "explanation": "In KiCad's standard library, LED Pin 1 is Cathode (K, square pad / flat edge) and Pin 2 is Anode (A)—always confirm against your real part's datasheet."
    },
    {
      "question": "Which two ERC findings MUST be investigated and fixed (or clearly documented) before moving to PCB layout?",
      "type": "multi",
      "options": [
        "Output pins shorted together (two drivers fighting on one net)",
        "Label not connected to anything (often a typo in a net label name)",
        "A green '0 errors, 0 warnings' summary",
        "Using 330R as a resistor value"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Fighting outputs can burn out chips, and dangling net labels usually signal a misspelled net that left a circuit open."
    }
  ]
}
---

## Catch mistakes while fixes are free

Fixing a miswired pin in KiCad's Schematic Editor takes five seconds. Fixing it after a fabricated PCB arrives in the mail means cutting copper traces with a blade and soldering jumper wires.

**Electrical Rules Check (ERC)** and **datasheet footprint checks** are your safety net. **You'll learn** how to read real KiCad 10.0 ERC messages and verify footprints before routing a single trace.

## Try it first: diagnose a real KiCad ERC report

Read this sample ERC finding from our LED/button board schematic and pick the right fix.

::: {.vblock data-type="fault-finder" data-id="el13-c2f"}
ERC reports: "Warning: Label 'BTN-IN' not connected to anything" on J1 pin 3, while the button circuit uses net label 'BTN_IN'.

- Ignore the warning because hyphens and underscores mean the same thing in KiCad
- Net names are exact character matches: rename 'BTN-IN' to 'BTN_IN' so J1 pin 3 actually joins the button net
- Add a second PWR_FLAG to pin 3

```json
{"symptom": "ERC warns label 'BTN-IN' is unconnected while the button uses 'BTN_IN'.", "faults": ["Ignore the warning because hyphens and underscores mean the same thing in KiCad", "Net names are exact character matches: rename 'BTN-IN' to 'BTN_IN' so J1 pin 3 actually joins the button net", "Add a second PWR_FLAG to pin 3"], "answer": 1, "fix": "Change 'BTN-IN' to 'BTN_IN' (exact match), re-run ERC, and confirm both ends highlight together."}
```
:::

## Common KiCad 10.0 ERC messages decoded

Tap each ERC message below to see what triggered it and how to resolve it cleanly.

::: {.vblock data-type="compare" data-id="el13-c3"}
Compare common KiCad ERC findings: Pin not connected (dangling pin—wire it or add No-Connect X flag), Input Power pin not driven (passive power header—add PWR_FLAG), Duplicate reference (two parts named R1—re-annotate), Pin conflict (two Output pins wired together—fix schematic short).

```json
{"items": [
  {"name": "Pin not connected", "summary": "A symbol pin has no wire and no No-Connect flag.", "specs": {"Cause": "Missed wire or unused pin", "Fix": "Wire it to the grid or press Q for No-Connect (X)"}, "bestFor": "Catching wires that stopped one grid step short of a pin."},
  {"name": "Power pin not driven", "summary": "A Power Input pin sees no Power Output source on its net.", "specs": {"Cause": "Power enters via a Passive pin header", "Fix": "Attach PWR_FLAG to +3V3 and GND nets"}, "bestFor": "Ensuring every power rail actually has a defined source."},
  {"name": "Output pin conflict", "summary": "Two Output pins are tied onto the same net.", "specs": {"Cause": "Accidental short between two drivers", "Fix": "Separate the nets—never ignore a real driver clash!"}, "bestFor": "Preventing dead shorts between chip outputs."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="el13-c3q"}
What is the clean way to clear an ERC 'Pin not connected' error on an intentionally unused pin?

- Wire it to GND
- Place a No-Connect (X) flag on that pin
- Turn off ERC permanently

```json
{"answer": 1, "explanation": "A No-Connect flag documents your intent so ERC stays strict on every real missing wire."}
```
:::

## Matching footprints to the physical datasheet

A clean ERC only proves the **schematic** makes logical sense—it cannot tell if your physical part actually fits the copper pads!

Check three datasheet details against KiCad's Footprint Viewer before routing:
1. **Pin numbering:** In KiCad's `Device:LED`, Pin **1** is **Cathode (K, flat edge / square pad)** and Pin **2** is **Anode (A)**. Verify transistors and buttons the same way!
2. **Pad pitch:** e.g., 2.54 mm (0.1 inch) for standard pin headers vs 2.00 mm JST.
3. **Drill diameter & body courtyard:** Leads must fit cleanly through plated holes without colliding with neighbors.

::: {.vblock data-type="reveal" data-id="el13-c4r"}
Pro check: print your finished PCB at 1:1 scale on plain paper before ordering and set your real parts on top of the paper pads. A wrong pitch or tiny hole jumps out immediately!

```json
{"label": "Show the 1:1 paper check trick", "hideLabel": "Hide trick"}
```
:::

::: {.vblock data-type="microcheck" data-id="el13-c5q"}
In KiCad's standard Device:LED symbol and LED footprints, which pin is the Cathode (K, flat side)?

- Pin 1
- Pin 2
- Pin 3

```json
{"answer": 0, "explanation": "KiCad's standard LED symbol maps Pin 1 to Cathode (K) and Pin 2 to Anode (A). Always verify against your physical part's datasheet."}
```
:::

## Optional practice & offline path

**If you want real software (optional):** open KiCad 10.0's Footprint Viewer to inspect `LED_THT:LED_D5.0mm` and `Connector_PinHeader_2.54mm:PinHeader_1x03_P2.54mm_Vertical`. Comparing symbol pin numbers, pad pitch, and drill diameters on screen takes two minutes and prevents costly board revisions. Everything in this lesson works 100% offline.

## Common mistake → Quick fix

**Mistake:** Silencing ERC errors by blindly clicking "Ignore" without verifying whether a net is actually broken.

**Quick fix:** Fix every real error, use `PWR_FLAG` and `No-Connect` properly, and aim for **0 errors, 0 unexplained warnings**.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="el13-c7"}
- **ERC:** Schematic electrical check—clear every error before PCB layout.
- **No-Connect (`Q`):** Marks intentionally unused pins cleanly.
- **Datasheet match:** Verify **pin numbers**, **pad pitch**, and **drill hole size** before routing.
- **KiCad LED convention:** Pin **1** = Cathode (`K`, square pad / flat edge), Pin **2** = Anode (`A`).
:::
