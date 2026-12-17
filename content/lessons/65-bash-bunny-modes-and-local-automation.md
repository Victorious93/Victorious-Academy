---
{
  "id": 65,
  "title": "Bash Bunny modes and local automation",
  "level": 11,
  "visual": null,
  "references": [
    "S127",
    "S128",
    "S350",
    "S351",
    "S352",
    "S353",
    "S354"
  ],
  "quiz": [
    {
      "question": "Where does an ordinary Bash Bunny shell command execute?",
      "options": [
        "Automatically in every host shell",
        "In the access point",
        "On the appliance unless it invokes host interaction"
      ],
      "answer": 2,
      "explanation": "Device-side execution and HID host input are different contexts."
    },
    {
      "question": "What does the course Bunny payload enable?",
      "options": [
        "HID for visible text",
        "A public reverse tunnel",
        "Every USB function automatically"
      ],
      "answer": 0,
      "explanation": "The reviewed example selects only the function needed for the editor demonstration."
    },
    {
      "question": "Does a payload-switch position prove the file's content?",
      "options": [
        "Yes",
        "Only on Mark II",
        "No"
      ],
      "answer": 2,
      "explanation": "Inspect the actual source selected by the switch."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Which Bash Bunny switch position boots into arming mode?",
      "answer": [
        "3"
      ],
      "explanation": "Position 3, nearest the USB plug (reference S350)."
    },
    {
      "question": "Which ATTACKMODE must a payload include for QUACK to type?",
      "options": [
        "STORAGE",
        "SERIAL",
        "HID"
      ],
      "answer": 2,
      "explanation": "Keystroke injection needs HID (reference S353)."
    },
    {
      "question": "Where does the payload for switch position 1 live?",
      "options": [
        "/payloads/switch1/payload.txt",
        "/loot/switch1.txt",
        "/root/payload/payload.sh"
      ],
      "answer": 0,
      "explanation": "Each switch position has its own folder with a payload.txt (reference S351)."
    },
    {
      "question": "In the course payload, where does sleep 3 run?",
      "options": [
        "On the host",
        "On the Bunny",
        "On both"
      ],
      "answer": 1,
      "explanation": "Ordinary commands run in the appliance's own environment; only Q lines reach the host as keystrokes."
    },
    {
      "type": "multi",
      "question": "Which statements match the Mark II documentation?",
      "options": [
        "First-generation payloads are compatible with it",
        "Payloads run from internal storage only",
        "A MicroSD card present at boot is passed through to the host",
        "Mark II payloads are guaranteed to run on a Mark I"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Compatibility is stated in one direction only (reference S354)."
    },
    {
      "question": "In the worked example, why must the switch2 payload not run?",
      "options": [
        "Its hash differs from the reviewed copy and it adds STORAGE",
        "It uses sleep",
        "Switch 2 is arming mode"
      ],
      "answer": 0,
      "explanation": "A changed file is a different payload, and this one exposes a flash drive the exercise never reviewed."
    }
  ]
}
---

## Learn

Identify USB functions exposed to a host. Separate device-side shell execution from host keyboard input. Review payload mode and storage behavior before use.

## A USB appliance has its own operating context

Bash Bunny is a Linux-based USB platform that can expose different USB functions according to model, firmware and configuration. Storage, HID and networking roles have different host effects. A Bash command executed on the Bunny runs in the appliance's environment; a HID text command types into the connected host. Confusing these contexts can make a payload difficult to reason about.

Read the matching manual for switch positions, arming workflow and storage layout. Mark I and Mark II information should not be merged without checking compatibility. Keep an unmodified backup of the reviewed payload source. Do not borrow a community payload just because its title matches your goal.

The course exercise uses only HID to type the same visible marker as the Rubber Ducky. It does not enable host networking or mass-storage extraction. The relevant Bash Bunny payload commands are distinct from a standalone Rubber Ducky source file.

## Worked payload

```bash
#!/bin/bash
ATTACKMODE HID
sleep 3
Q STRING Victorious networking lab - Bash Bunny visible demo
Q ENTER
```

This is a device-side payload interpreted in the Bunny environment with its documented helpers. It is not a generic Linux script that works on your PC because Bash recognizes the first line. Review your firmware's helper and layout support before deployment, and keep an editor manually focused on the practice host.

## Switches, folders and modes, from the documentation

The Bash Bunny chooses what to run by its switch. Position 3, nearest the USB plug, boots into **arming mode**, which enables serial and mass storage so you can manage payloads and reach the Linux shell (reference S350). The two other positions each run the `payload.txt` in their own folder, `/payloads/switch1` or `/payloads/switch2`, and payloads keep their output in `/loot` (reference S351).

`ATTACKMODE` sets which USB functions the host sees (reference S352):

- `HID` is a keyboard, for keystroke injection.
- `STORAGE` is a flash drive.
- `SERIAL` is a serial console.
- `ECM_ETHERNET` and `RNDIS_ETHERNET` are network adapters, the first for Linux, Mac and Android hosts and the second for Windows; `AUTO_ETHERNET` tries ECM first and needs firmware 1.5 or later.

Some combinations are valid and some are not, so read the table for your firmware rather than stacking modes. Keystrokes come from `QUACK`, written `Q` for short. It can type a string, such as `Q STRING Hello`, or a DuckyScript file, and the mode must include `HID` for it to work (reference S353). Everything else in the payload, such as `sleep 3`, runs on the Bunny itself.

Mark I and Mark II differ in ways a payload can feel. The Mark II documentation says all first-generation payloads are compatible with it, adds a MicroSD reader and Bluetooth Low Energy for remote triggers and geofencing, and says payloads run from internal storage only; a MicroSD card present at boot is passed through to the host (reference S354). Compatible in that direction does not make a Mark II payload safe on a Mark I.

## Worked example

The switch picks a folder; it does not prove what the folder holds. This program builds a stand-in for the Bunny's storage with the reviewed payload in `switch1` and an edited copy in `switch2`, then checks each against the hash recorded at review and says where each line runs.

```python
import hashlib
from pathlib import Path

REVIEWED = """#!/bin/bash
ATTACKMODE HID
sleep 3
Q STRING Victorious networking lab - Bash Bunny visible demo
Q ENTER
"""
reviewed_hash = hashlib.sha256(REVIEWED.encode()).hexdigest()

# A stand-in for the Bunny's mass storage: switch1 holds the reviewed file, switch2 an edited copy.
for sw, text in [('switch1', REVIEWED), ('switch2', REVIEWED.replace('ATTACKMODE HID', 'ATTACKMODE HID STORAGE'))]:
    Path('payloads', sw).mkdir(parents=True, exist_ok=True)
    Path('payloads', sw, 'payload.txt').write_text(text)

def where(line):
    word = line.split()[0]
    if line.startswith('#'):
        return 'comment'
    if word == 'ATTACKMODE':
        extra = [m for m in line.split()[1:] if m != 'HID']
        return 'USB functions: ' + ' '.join(line.split()[1:]) + (' (more than HID: stop)' if extra else '')
    if word in ('Q', 'QUACK'):
        return 'typed into the host'
    return 'runs on the Bunny'

for sw in ['switch1', 'switch2']:
    text = Path('payloads', sw, 'payload.txt').read_text()
    same = hashlib.sha256(text.encode()).hexdigest() == reviewed_hash
    print(f'{sw}: ' + ('matches the reviewed copy' if same else 'differs from the reviewed copy'))
    for line in text.splitlines():
        if not same and not line.startswith('ATTACKMODE'):
            continue
        print(f'  {line[:24]:<24} {where(line)}')
```

It printed:

```text
switch1: matches the reviewed copy
  #!/bin/bash              comment
  ATTACKMODE HID           USB functions: HID
  sleep 3                  runs on the Bunny
  Q STRING Victorious netw typed into the host
  Q ENTER                  typed into the host
switch2: differs from the reviewed copy
  ATTACKMODE HID STORAGE   USB functions: HID STORAGE (more than HID: stop)
```

`switch1` matches the reviewed copy, and the program shows the two contexts side by side: `sleep 3` runs on the Bunny, while the two `Q` lines are typed into the host. `switch2` differs, and the one line that changed asks the host to see a flash drive as well as a keyboard. That is a different exercise from the one reviewed, so the payload does not run until it is reviewed again or replaced with the reviewed copy.

## Practice

Explain where each line executes and which USB function appears to the host. Load the reviewed example through the model's documented arming process. Run it only against the practice editor and compare expected with actual text. If the device appears as an unexpected network interface, stop and inspect the actual selected payload and mode.

In arming mode, copy the `payload.txt` from the switch folder you will use and compare it with your reviewed copy, by hash or line by line, before you move the switch.

## Common mistake

A switch selecting a payload is not proof that the payload has the expected source. Inspect the actual file and device state before execution.

## Evidence to keep

A model and firmware record, reviewed source and visible output. Reading: S127, S128.
