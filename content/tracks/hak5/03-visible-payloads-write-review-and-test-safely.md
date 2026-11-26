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
        "It is faster to type",
        "It proves the pipeline works and any failure is obvious"
      ],
      "answer": 2,
      "explanation": "Small visible tests reduce risk and aid debugging."
    },
    {
      "question": "Why do keystroke scripts need delays?",
      "options": [
        "Applications need time to open and take focus",
        "Keyboards are slow",
        "Delays encrypt the text"
      ],
      "answer": 0,
      "explanation": "Typing before the target is ready loses or misdirects input."
    },
    {
      "question": "Before running a downloaded payload you should:",
      "options": [
        "Run it on your daily laptop",
        "Read and understand every line",
        "Share it"
      ],
      "answer": 1,
      "explanation": "Unknown scripts may be destructive."
    },
    {
      "question": "Why does keyboard layout matter?",
      "options": [
        "It changes the USB speed",
        "Layouts change the device price",
        "Characters typed may differ on a different layout"
      ],
      "answer": 2,
      "explanation": "The device sends key codes, which map to different characters per layout."
    },
    {
      "question": "What should you do after a test run?",
      "options": [
        "Record the result and restore the clean snapshot",
        "Delete the notes",
        "Run it twice more without looking"
      ],
      "answer": 0,
      "explanation": "Documentation and restoration keep experiments reproducible."
    },
    {
      "question": "What should a payload file header contain?",
      "options": [
        "Only a joke",
        "Author, date, purpose, target and expected visible result",
        "A password"
      ],
      "answer": 1,
      "explanation": "Clear metadata makes payloads reviewable."
    },
    {
      "question": "Why test payloads across a matrix of OS versions and layouts?",
      "options": [
        "It is required by law",
        "It makes them longer",
        "Timing and layout differences cause most failures"
      ],
      "answer": 2,
      "explanation": "A payload that works on one setup may type garbage on another."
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

## Going deeper: payload hygiene and version control

Treat payloads as code. Start each file with a comment header: author, date, purpose, target OS and layout, device model and firmware, and the **expected visible result**. Keep payloads in a Git repository with meaningful commit messages and tags, so you can see what changed and revert. Review changes with a second person where possible.

Design for **fail-safe behaviour**: no destructive commands, no deletion, no privilege changes, no secrets inside the script, and a clear visible indication of what it did. Test across a small **matrix**: operating system version, keyboard layout and a slow or busy machine, because timing and layout bugs are the main cause of failure. Record the delays you needed. If a payload ever touches data, the lab target must contain only synthetic data. Finally, write a **removal note** with each payload: how to detect and undo any change it makes. If you cannot write that note, the payload is too complicated for a learning lab.

## Practice

1. Write a marker payload for your device model and layout, with comments explaining each line.
2. Add a second visible step (a second line of text) and predict, then verify, the result.
3. Create a payload-review checklist: what it types, what keys it presses, what it opens, what it could change, how to undo it.

## Common mistake

Using someone else's payload without reading it. Review every line, as you would review code you are about to run as an administrator.
