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
    "S147",
    "S365",
    "S372",
    "S379",
    "S389",
    "S392"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many points does the hardware rubric give reproducible positive and negative tests?",
      "answer": [
        "25"
      ],
      "explanation": "The criteria are 20, 20, 25, 20 and 15, which add to 100."
    },
    {
      "question": "A project scores 83 but has a critical isolation failure. What is the result?",
      "options": [
        "It passes",
        "It does not pass until the failure is fixed",
        "It passes with a warning"
      ],
      "answer": 1,
      "explanation": "A critical electrical or isolation failure must be corrected first, regardless of total score."
    },
    {
      "type": "multi",
      "question": "Which labels does the final submission ask you to use for claims?",
      "options": [
        "Simulated",
        "Vendor-documented",
        "Physically observed",
        "Assumed safe"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "The submission separates simulated data, documented capability and observed behavior."
    },
    {
      "question": "Which of these is a negative test?",
      "options": [
        "The lab page returns the marker",
        "The Turtle boots",
        "The practice laptop gets no address while the Squirrel is in JAIL"
      ],
      "answer": 2,
      "explanation": "A negative test checks that something is refused."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Add the sample points 18, 17, 20, 16 and 12. What is the total?",
      "answer": [
        "83"
      ],
      "explanation": "18 + 17 + 20 + 16 + 12 = 83."
    },
    {
      "question": "Which capstone is stronger?",
      "options": [
        "Six devices and no negative tests",
        "One board with a refused connection and a recovery someone else repeated",
        "Every product in the catalog connected at once"
      ],
      "answer": 1,
      "explanation": "Each component needs a purpose, and boundaries need negative tests."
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

## Assemble the hardware evidence

Each Level 12 lesson leaves an artifact the capstone can reuse. Lesson 67 gives a mode table and a bounded capture with the tap muted. Lesson 68 gives a management checklist with no module enabled at boot. Lesson 69 gives a MATCH rule for your own marker, the capture settings and a deletion record. Lesson 70 gives a resolved device card and a reviewed payload. Lesson 71 gives a private server record and a removal test. Use only the ones you actually did, and label each claim as simulated, vendor-documented or observed, the three labels the final submission asks for.

Write the acceptance tests as pass or fail statements before you run them, for example: "the lab page at 10.20.0.10:8080 returns the marker through the bridge", "the practice laptop gets no address while the Squirrel is in JAIL", "the Turtle starts no module at boot", and "turtle-01 no longer checks in after removal". A negative test matters as much as a positive one, because a boundary exists only if something is refused. Write down the documented fact each test rests on, such as the JAIL description (reference S365) or the default Turtle address (reference S372), so a reviewer can check the expectation as well as the result.

## Worked example

The rubric in the final submission can be applied mechanically. This program holds the five criteria and their maximum points, checks that they add to 100, and grades three sample projects with the same points: one clean, one with a critical electrical or isolation failure, and one with a claim that has no label.

```python
# Victorious capstone scorer: the Lesson 72 hardware-extension rubric, applied to two sample projects.
RUBRIC = {   # criterion: maximum points
    "device identification and compatibility": 20,
    "network and management boundaries": 20,
    "reproducible positive and negative tests": 25,
    "failure and recovery": 20,
    "evidence and explanation": 15,
}
assert sum(RUBRIC.values()) == 100

def grade(name, points, critical_failure, claims):
    total = sum(points.values())
    assert all(0 <= points[k] <= RUBRIC[k] for k in RUBRIC)
    unlabeled = [c for c, label in claims if label not in ("simulated", "vendor-documented", "observed")]
    if critical_failure:
        verdict = "not passed: fix the electrical or isolation failure first"
    elif unlabeled:
        verdict = f"not passed: {len(unlabeled)} claim(s) lack a label"
    else:
        verdict = "passed"
    print(f"{name}: {total}/100, {verdict}")

claims = [("Turtle draws about 1 W", "vendor-documented"),
          ("marker typed once", "observed"),
          ("C2 redeploy list", "simulated")]
a = dict(zip(RUBRIC, (18, 17, 20, 16, 12)))
grade("project A", a, False, claims)
grade("project B", a, True, claims)
grade("project C", a, False, claims + [("tap adds no delay", "")])
```

It printed:

```text
project A: 83/100, passed
project B: 83/100, not passed: fix the electrical or isolation failure first
project C: 83/100, not passed: 1 claim(s) lack a label
```

All three score 83, and only project A passes. The critical-failure rule holds whatever the total. This course also sends back an unlabeled claim, and "tap adds no delay" is exactly the kind a reviewer should return: it may be true, but nobody measured it.

## Practice

Ask another person to rebuild or review the project from your instructions. Note every missing prerequisite and ambiguous step. Update the documentation, rerun affected tests and create a release record. This final review is where a collection of commands becomes a course project someone else can learn from.

Give the reviewer the rubric program's output for your own points, and the list of claims with their labels.

## Common mistake

Treating the inventory as the result. A capstone with six devices and no negative tests is weaker than one board with a clear boundary, a refused connection, and a recovery that someone else repeated from your notes.

## Level 12 gate

Complete the final assessment, core capstone and a clearly labeled hardware or simulated extension. Keep a list of the next three skills you want to deepen: advanced wireless engineering, routing at scale, embedded security, RF measurement, cloud networking or network automation. The next step should follow demonstrated needs rather than a claim that one course exhausts the field. Reading: S79, S84, S115, S147.
