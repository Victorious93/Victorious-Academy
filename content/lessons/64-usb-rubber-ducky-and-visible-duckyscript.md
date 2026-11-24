---
{
  "id": 64,
  "title": "USB Rubber Ducky and visible DuckyScript",
  "level": 11,
  "visual": null,
  "references": [
    "S124",
    "S125",
    "S126"
  ],
  "quiz": [
    {
      "question": "Where should the visible HID exercise send text?",
      "options": [
        "A hidden administrative shell",
        "A manually focused blank practice editor",
        "An unrelated logged-in session"
      ],
      "answer": 1,
      "explanation": "The bounded demonstration needs visible, reviewed application context."
    },
    {
      "question": "Does a delay verify editor focus?",
      "options": [
        "Yes",
        "Only if it is three seconds",
        "No"
      ],
      "answer": 2,
      "explanation": "Delay waits; it does not inspect which application will receive keystrokes."
    },
    {
      "question": "What can explain wrong symbols in typed output?",
      "options": [
        "A failed DNS lookup",
        "A keyboard-layout mismatch",
        "A larger VLAN ID"
      ],
      "answer": 1,
      "explanation": "Key interpretation depends on the selected source and host layouts."
    }
  ]
}
---

## Learn

Explain HID trust. Write a tiny visible text-entry demonstration. Check keyboard layout, timing and target application state.

## A keyboard can be automated

USB hosts commonly accept human interface devices such as keyboards. The Rubber Ducky uses that interaction model to send scripted key events. Its lesson is about trust in input devices and application context, not magical access to every computer. A locked host, policy controls and application focus affect what input can do.

DuckyScript versions and device-specific commands differ. The newer Rubber Ducky supports DuckyScript 3 features, while legacy hardware has other limits. Compile for the correct device using the vendor's authoring workflow and selected keyboard layout. Do not assume source text can be copied onto every generation and execute identically.

This exercise types only a visible marker into an editor you manually open. It launches no shell, changes no settings, downloads nothing and records no input. Begin with an empty unsaved text document in the isolated practice computer and place focus in its text area before connecting the device.

## Worked payload

```text
REM Visible course demonstration in a focused text editor
DELAY 3000
STRING Victorious networking lab - visible keyboard demo
ENTER
```

`DELAY` uses milliseconds. `STRING` sends text according to the chosen layout. `ENTER` sends the corresponding key event. The delay gives the practice host time to recognize the device, but it does not verify focus. You must establish the correct target application yourself.

## Practice

Compile the provided `hak5/visible-ducky.txt` for your model. Run it on the owned practice host with an editor already focused. Record the expected text and actual text. If symbols differ, investigate keyboard layout rather than adding unrelated commands. Remove the device and return it to a documented safe storage state afterward.

## Common mistake

Typing a command into an unexpected focused application can have unintended effects. Visible editor-only exercises make context and output easy to review.

## Evidence to keep

The source, selected target and layout, and a screenshot or transcript of the visible marker. Reading: S124, S125, S126.
