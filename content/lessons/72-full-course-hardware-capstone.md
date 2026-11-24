---
{
  "id": 72,
  "title": "Full course hardware capstone",
  "level": 12,
  "visual": "18-evidence",
  "references": [
    "S79",
    "S84",
    "S115",
    "S147"
  ],
  "quiz": [
    {
      "question": "What should an unavailable hardware test be marked?",
      "options": [
        "Physically passed",
        "Pending or simulated with clear limits",
        "Unnecessary to mention"
      ],
      "answer": 1,
      "explanation": "Evidence labels should match what actually occurred."
    },
    {
      "question": "What makes the final project stronger than connecting all tools?",
      "options": [
        "Using every default password",
        "The greatest number of LEDs",
        "A clear purpose and reproducible acceptance tests"
      ],
      "answer": 2,
      "explanation": "Each component should satisfy a requirement and have a tested operating path."
    },
    {
      "question": "What must be corrected before a physical capstone passes?",
      "options": [
        "Only the project title",
        "Critical isolation or electrical failures",
        "Only the cover color"
      ],
      "answer": 1,
      "explanation": "A numerical score cannot compensate for a failed essential boundary or compatibility check."
    }
  ]
}
---

## Learn

Combine networking, a bounded assessment and optional hardware. Present a complete evidence package. Identify remaining uncertainty without hiding it.

## Choose a real goal with a controlled scope

Extend the core capstone with one hardware path and one assessment. For example, use a Pi as an authenticated management endpoint, an ESP32 as a non-sensitive health source and Kali to verify the intended service exposure. Add a Plunder Bug or Packet Squirrel to compare capture viewpoints if available. A Pineapple observation or a receive-only HackRF analysis can be a separate optional branch.

Do not connect every device merely to demonstrate a large inventory. Each component needs a purpose, supported power and interfaces, a management boundary and a recovery path. You can finish a strong project with one board and the software lab. Unavailable products remain study topics, not fabricated physical experience.

Define acceptance tests: correct service content, denied unintended access, visible disconnected state, a controlled incident, successful recovery and removal of temporary access. For a USB branch, the only automated host action is the reviewed visible text marker. For an RF branch, retain the synthetic or receive-only scope and documented receiver limits.

## Final submission

Submit your requirements, topology, IP/VLAN plan, device inventory, source versions, firmware references, power and connector checks, permitted-flow matrix, reviewed payloads, bounded captures, application tests, incident report and recovery instructions. Include the source of each claim. Label simulated data, vendor-documented capability and physically observed behavior separately.

The hardware extension is scored out of 100: 20 for correct device identification and compatibility, 20 for network and management boundaries, 25 for reproducible positive and negative tests, 20 for failure and recovery, and 15 for evidence and explanation. A critical electrical or isolation failure must be corrected before the physical project passes, regardless of total score.

## Practice

Ask another person to rebuild or review the project from your instructions. Note every missing prerequisite and ambiguous step. Update the documentation, rerun affected tests and create a release record. This final review is where a collection of commands becomes a course project someone else can learn from.

## Level 12 gate

Complete the final assessment, core capstone and a clearly labeled hardware or simulated extension. Keep a list of the next three skills you want to deepen: advanced wireless engineering, routing at scale, embedded security, RF measurement, cloud networking or network automation. The next step should follow demonstrated needs rather than a claim that one course exhausts the field. Reading: S79, S84, S115, S147.
