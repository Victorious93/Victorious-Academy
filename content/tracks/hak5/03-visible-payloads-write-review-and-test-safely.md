---
{
  "id": 3,
  "title": "Visible payloads: write, review and test safely",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Why use a harmless visible marker first?",
      "options": [
        "It is required by law",
        "It proves the pipeline works and any failure is obvious",
        "It is faster to type"
      ],
      "answer": 1,
      "explanation": "Small visible tests reduce risk and aid debugging."
    },
    {
      "question": "Why do keystroke scripts need delays?",
      "options": [
        "Keyboards are slow",
        "Delays encrypt the text",
        "Applications need time to open and take focus"
      ],
      "answer": 2,
      "explanation": "Typing before the target is ready loses or misdirects input."
    },
    {
      "question": "Before running a downloaded payload you should:",
      "options": [
        "Read and understand every line",
        "Run it on your daily laptop",
        "Share it"
      ],
      "answer": 0,
      "explanation": "Unknown scripts may be destructive."
    },
    {
      "question": "Why does keyboard layout matter?",
      "options": [
        "It changes the USB speed",
        "Characters typed may differ on a different layout",
        "Layouts change the device price"
      ],
      "answer": 1,
      "explanation": "The device sends key codes, which map to different characters per layout."
    },
    {
      "question": "What should you do after a test run?",
      "options": [
        "Delete the notes",
        "Run it twice more without looking",
        "Record the result and restore the clean snapshot"
      ],
      "answer": 2,
      "explanation": "Documentation and restoration keep experiments reproducible."
    }
  ]
}
---

## In plain words

A payload is a short instruction sheet. Keep it so small and plain that you can read it aloud, predict exactly what it will do, and spot at once if it does anything else.

## Learn

A **payload** is the script a device runs. The professional pattern is the opposite of "run and hope": **write small, make it visible, review it, test it in isolation, and version it**. The full course shows the details in [USB Rubber Ducky and visible DuckyScript](#lesson/64) and [Bash Bunny modes](#lesson/65); read them for device-specific syntax.

Keystroke-injection scripts use a simple scripting language. Typical building blocks are comments (`REM`), delays (`DELAY` in milliseconds, which matter because operating systems need time to open applications), typing text (`STRING`), and special keys (`ENTER`, key combinations). A **harmless visible marker** proves your pipeline works end to end:

```text
REM Victorious lab marker: types one visible line into an open text editor
DELAY 1000
STRING Victorious lab marker: payload ran at a known time
ENTER
```

Everything about this script is deliberate. It is short enough to read in seconds, it types something obviously harmless, and a failure is easy to see. Syntax and supported commands differ between device generations, so check the documentation for your exact model and keyboard layout; a script written for a US layout can type wrong characters on another layout.

The workflow: **write** in a version-controlled text file, **read it aloud** to a second reader (or yourself tomorrow), **predict** the exact result, **run** on a snapshot-protected VM with a text editor already open, **compare** result to prediction, and **record** it. Increase complexity only when each step is understood. Never copy payloads from the internet that you do not fully understand; a script that looks harmless can contain destructive commands, and reading before running is non-negotiable.

## Worked example

Prediction: opening a text editor, then typing the marker, takes about one second. Test shows the first characters are lost because the editor is slow to take focus. Fix: increase the delay from 1000 to 2000 ms. The documented adjustment is more valuable than the first success.

## Practice

1. Write a marker payload for your device model and layout, with comments explaining each line.
2. Add a second visible step (a second line of text) and predict, then verify, the result.
3. Create a payload-review checklist: what it types, what keys it presses, what it opens, what it could change, how to undo it.

## Common mistake

Using someone else's payload without reading it. Review every line, as you would review code you are about to run as an administrator.
