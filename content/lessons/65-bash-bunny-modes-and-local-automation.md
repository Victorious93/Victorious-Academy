---
{
  "id": 65,
  "title": "Bash Bunny modes and local automation",
  "level": 11,
  "visual": null,
  "references": [
    "S127",
    "S128"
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

## Practice

Explain where each line executes and which USB function appears to the host. Load the reviewed example through the model's documented arming process. Run it only against the practice editor and compare expected with actual text. If the device appears as an unexpected network interface, stop and inspect the actual selected payload and mode.

## Common mistake

A switch selecting a payload is not proof that the payload has the expected source. Inspect the actual file and device state before execution.

## Evidence to keep

A model and firmware record, reviewed source and visible output. Reading: S127, S128.
