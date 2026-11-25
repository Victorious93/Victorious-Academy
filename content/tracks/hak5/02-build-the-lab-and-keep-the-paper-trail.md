---
{
  "id": 2,
  "title": "Build the lab and keep the paper trail",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What should you test hardware on?",
      "options": [
        "Your daily computer",
        "A colleague's laptop",
        "Disposable machines or VMs you own"
      ],
      "answer": 2,
      "explanation": "Isolation limits accidental damage."
    },
    {
      "question": "What habit turns tinkering into learning?",
      "options": [
        "Writing a prediction before running a test",
        "Skipping notes",
        "Using the biggest device"
      ],
      "answer": 0,
      "explanation": "Predictions reveal gaps in understanding."
    },
    {
      "question": "Where should firmware come from?",
      "options": [
        "Random mirrors",
        "The maker's official site, after reading release notes",
        "Messaging apps"
      ],
      "answer": 1,
      "explanation": "Unverified firmware can compromise the device."
    },
    {
      "question": "Why is a lost implant device a serious matter?",
      "options": [
        "It is just a cable",
        "It stops working",
        "It can be found and misused, causing real harm and investigations"
      ],
      "answer": 2,
      "explanation": "Devices should be controlled and tracked."
    },
    {
      "question": "What should you record after a session?",
      "options": [
        "How you restored the lab to a clean state",
        "Nothing",
        "Only the date"
      ],
      "answer": 0,
      "explanation": "Restoration keeps later experiments valid."
    }
  ]
}
---

## In plain words

A hardware lab is a chemistry lab. You separate the experiments from the rest of life, label everything, record each step and always know how to put it back as it was.

## Learn

A hardware lab protects you and your equipment. Use **disposable targets**: a spare laptop you own or a virtual machine with USB passthrough, never your daily computer or a shared one. For network devices, use a **small isolated switch** and test machines, not your home or office network. Keep the lab physically separate, powered by a labelled strip, and photographed so you can reconstruct it.

Keep a **lab notebook** (paper or text). For each session record: date, goal, device and firmware version, target machine and OS, what you ran, what you expected, what happened, and how you restored the lab to a clean state. A *prediction before you press the button* is the habit that turns tinkering into learning. Take **snapshots** of VMs before tests and restore after.

Maintain **device hygiene**. Update firmware only from the maker's official page and read release notes first. Label each device and its payload set. Store them securely: a lost implant is a real-world security incident, and one found in a public place can cause real harm and investigation. Never leave a device plugged into a computer you do not control.

Finally, keep a written **authorisation file** even for personal lab work: what you own, what is in scope, and what is not. If you ever do paid assessments, the paperwork becomes the contract, rules of engagement and emergency contact list.

## Worked example

Session record: "2026-03-02. Goal: confirm a keystroke device types a visible line into a text editor. Device: model X, firmware vY. Target: VM 'win-lab', snapshot 'clean'. Expected: the text appears, nothing else. Result: as expected, 1.2 seconds. Restored snapshot 'clean'." Notice the simple structure and the restore step.

## Practice

1. Create a notebook template with the fields above.
2. Photograph and label your lab layout.
3. Write a one-page device-handling policy: storage, labelling, firmware updates, and what to do if a device is lost.

## Common mistake

Testing on your everyday computer "just once". A payload that behaves unexpectedly can alter settings or data. Use disposable targets.
