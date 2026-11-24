---
{
  "id": 69,
  "title": "Key Croc Screen Crab and observation boundaries",
  "level": 12,
  "visual": null,
  "references": [
    "S139",
    "S140",
    "S141"
  ],
  "quiz": [
    {
      "question": "Do keyboard observation and video observation capture the same boundary?",
      "options": [
        "Only with HDMI",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Input events and displayed pixels provide different evidence."
    },
    {
      "question": "What is appropriate test material for Screen Crab?",
      "options": [
        "An unrelated private account",
        "Every screen on a work LAN",
        "A static non-sensitive timestamped lab slide"
      ],
      "answer": 2,
      "explanation": "Known content makes compatibility and output review possible without unrelated data."
    },
    {
      "question": "Does a blank video capture identify one certain cause?",
      "options": [
        "No",
        "Only if power is on",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Power, negotiation, compatibility and content protection can produce similar symptoms."
    }
  ]
}
---

## Learn

Separate keyboard-event and video observation. Use visible practice material. Plan storage, access control and cleanup for recorded data.

## Match the tool to the signal

Key Croc is associated with keyboard interaction and programmable behavior; Screen Crab observes a video path. They operate at different boundaries. Neither is a substitute for a full network capture or a guarantee of decrypting an application session. A screen image can reveal displayed information without revealing every underlying packet, and a keyboard event does not prove which application accepted it.

For Key Croc, use a spare USB keyboard and an owned practice host with an editor displaying only a deliberately typed marker. Read the exact device's arming and storage workflow. Disable or remove unrelated payloads and inspect what the reviewed practice configuration records. Do not use an everyday login session containing actual passwords for this demonstration.

For Screen Crab, use a practice computer and compatible video path showing a static test slide. Verify the supported connectors, resolution and power requirements from the actual device documentation. Protected-content behavior is a limitation to respect, not an invitation to bypass it. Check whether insertion changes the negotiated display mode.

## Worked project

The test slide contains a large timestamp and `VICTORIOUS LAB ONLY`. Capture a bounded sample through the documented Screen Crab workflow and compare it with the displayed slide. A blank image can reflect signal compatibility, negotiation, power or content protection; it does not identify one universal failure cause. Record the source display settings and appliance configuration.

## Practice

For the keyboard activity, type a known non-sensitive phrase and compare the recorded or observed result with the expected phrase. For the video activity, use only the test slide and verify the saved output. Inventory files afterward, retain only the required teaching evidence and remove temporary recordings through the documented workflow.

## Common mistake

Observation hardware can collect sensitive information simply by remaining connected. End the experiment deliberately and restore the ordinary cable path.

## Evidence to keep

A data-boundary diagram, a visible marker and a bounded retention record. Reading: S139, S140, S141.
