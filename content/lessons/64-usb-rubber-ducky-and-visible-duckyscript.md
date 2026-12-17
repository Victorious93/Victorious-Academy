---
{
  "id": 64,
  "title": "USB Rubber Ducky and visible DuckyScript",
  "level": 11,
  "visual": null,
  "references": [
    "S124",
    "S125",
    "S126",
    "S346",
    "S347",
    "S348",
    "S349",
    "S364"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the smallest value the documentation allows for DELAY, in milliseconds?",
      "answer": [
        "20"
      ],
      "explanation": "The DELAY page gives 20 ms as the minimum (reference S347)."
    },
    {
      "question": "What is the difference between STRING and STRINGLN?",
      "options": [
        "STRINGLN presses Enter after the text; STRING does not",
        "STRING is faster",
        "STRINGLN types each letter twice"
      ],
      "answer": 0,
      "explanation": "STRING does not end with a carriage return (reference S346)."
    },
    {
      "question": "Are REM comments kept in the compiled inject.bin?",
      "options": [
        "Yes, as typed text",
        "No, they exist only in the source",
        "Only the first one"
      ],
      "answer": 1,
      "explanation": "Comments are not saved when the payload is compiled (reference S348)."
    },
    {
      "question": "A US-compiled payload types kezboard on a host. What is the most likely cause?",
      "options": [
        "A damaged device",
        "The host uses a layout such as German QWERTZ that swaps Y and Z",
        "The DELAY was too long"
      ],
      "answer": 1,
      "explanation": "The device sends keys; the host's layout decides which characters they become (reference S349)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many characters, including Enter, does the course payload type?",
      "answer": [
        "50"
      ],
      "explanation": "49 visible characters and one Enter."
    },
    {
      "type": "multi",
      "question": "Why did the worked review reject the downloaded payload?",
      "options": [
        "Its delay is below the 20 ms minimum",
        "It uses GUI, outside the visible-text subset",
        "It contains a REM comment",
        "It is too short to be useful"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "The downloaded payload has no comment; the delay and the GUI key are the two problems."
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

## What each command does, from the documentation

**Keystroke injection** means a device presenting itself as a keyboard and sending key presses the host cannot tell apart from typing. The commands in the course payload are documented precisely (references S346 and S347):

- `DELAY` takes milliseconds, and the minimum value is 20.
- `STRING` types its characters and does not press Enter at the end.
- `STRINGLN` types its characters and then presses Enter.
- `ENTER` is a system key, so a second line of text needs its own `ENTER` after `STRING`.
- `REM` is a comment. It types nothing, and comments are not kept when the payload is compiled into its `inject.bin` file (reference S348).

That last point matters for review. The file on the device is compiled, so the comments that explain a payload exist only in the source. Keep the reviewed source and the compiled file together, and compile only with the supported tool: the troubleshooting page says any encoder other than PayloadStudio is unsupported and likely third party (reference S349).

The same page lists wrong characters as a common issue and gives the cause: the host uses a different keyboard layout from the one the payload was compiled for. A **keyboard layout** maps physical keys to characters, and the device sends keys, not characters. On a German QWERTZ layout the Y and Z keys are swapped compared with US QWERTY, so a payload compiled for US would type the course marker's word keyboard as kezboard. Punctuation moves between layouts too. The fix is to compile for the host's layout, not to add commands.

The page also advises a sufficient `DELAY` at the start of a payload, and that slower, plainer payloads are easier to debug. A delay gives the host time to accept the new keyboard; it still does not choose which window receives the keys.

## Worked example

Review a payload before it reaches a device, the same way you would read a script before running it. This program accepts only the five commands this exercise needs and reports what would be typed. It checks the course payload and a downloaded one.

```python
ALLOWED = {'REM', 'DELAY', 'STRING', 'STRINGLN', 'ENTER'}

def review(source):
    typed, delay, problems = '', 0, []
    for n, line in enumerate(source.splitlines(), 1):
        cmd, _, arg = line.partition(' ')
        if cmd not in ALLOWED:
            problems.append(f'line {n}: {cmd} is outside the visible-text subset')
        elif cmd == 'DELAY':
            if int(arg) < 20:
                problems.append(f'line {n}: DELAY {arg} is below the 20 ms minimum')
            delay += int(arg)
        elif cmd == 'STRING':
            typed += arg
        elif cmd == 'STRINGLN':
            typed += arg + '\n'
        elif cmd == 'ENTER':
            typed += '\n'
    return typed, delay, problems

course = """REM Visible course demonstration in a focused text editor
DELAY 3000
STRING Victorious networking lab - visible keyboard demo
ENTER"""
found = """DELAY 10
GUI r
STRINGLN notepad"""

for name, src in [('course payload', course), ('downloaded payload', found)]:
    typed, delay, problems = review(src)
    print(f'{name}: {delay} ms of delay, {len(typed)} characters typed')
    for p in problems:
        print('  ' + p)
    if not problems:
        print('  would type: ' + repr(typed))
        print('  check layout for: ' + ' '.join(sorted({c for c in typed if not c.isalnum() and c not in ' \n'})))
```

It printed:

```text
course payload: 3000 ms of delay, 50 characters typed
  would type: 'Victorious networking lab - visible keyboard demo\n'
  check layout for: -
downloaded payload: 10 ms of delay, 8 characters typed
  line 1: DELAY 10 is below the 20 ms minimum
  line 2: GUI is outside the visible-text subset
```

The course payload waits 3,000 ms, then types 49 visible characters and one Enter, 50 in all. Its only character outside letters, digits and spaces is the hyphen, the first thing to compare on the host if the output looks wrong. The downloaded payload fails twice: its 10 ms delay is below the documented 20 ms minimum, and `GUI r` opens a run dialog on many systems, which is exactly the kind of context change this visible exercise excludes. The review stops at the first command outside the subset rather than guessing what the rest does.

## Practice

Compile the provided `hak5/visible-ducky.txt` for your model. Run it on the owned practice host with an editor already focused. Record the expected text and actual text. If symbols differ, investigate keyboard layout rather than adding unrelated commands. Remove the device and return it to a documented safe storage state afterward.

Run the review program on the lab kit file before compiling it. If the visible marker comes out wrong on the host, record the host's layout and the layout you compiled for before changing anything else.

## Common mistake

Typing a command into an unexpected focused application can have unintended effects. Visible editor-only exercises make context and output easy to review.

## Evidence to keep

The source, selected target and layout, and a screenshot or transcript of the visible marker. Reading: S124, S125, S126.
