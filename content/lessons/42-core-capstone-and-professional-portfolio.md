---
{
  "id": 42,
  "title": "Core capstone and professional portfolio",
  "level": 7,
  "visual": null,
  "references": [
    "S79",
    "S81",
    "S84"
  ],
  "quiz": [
    {
      "question": "Which capstone evidence is essential for isolation?",
      "options": [
        "Only the number of firewall rules",
        "A denied unintended flow as well as allowed flows",
        "Only the topology drawing"
      ],
      "answer": 1,
      "explanation": "Negative tests verify boundaries that successful traffic alone cannot demonstrate."
    },
    {
      "question": "What does a reproducible rebuild establish?",
      "options": [
        "The system can never fail",
        "The documented setup can recreate the tested state",
        "Every possible device was tested"
      ],
      "answer": 1,
      "explanation": "Rebuilding tests instructions and assumptions within the documented scope."
    },
    {
      "question": "How should untested physical behavior be reported?",
      "options": [
        "Omitted from the evidence limits",
        "As a successful simulation of all hardware",
        "Explicitly unverified"
      ],
      "answer": 2,
      "explanation": "Honest boundaries keep a software result from becoming a false hardware claim."
    }
  ]
}
---

## Learn

Integrate addressing, policy, services and operations. Demonstrate a working outcome and its limitations. Present evidence another person can review.

## Build the small network completely

Your core capstone connects a user segment, an IoT segment and a service segment. A PC or Pi provides the practice application. Management access is limited to an admin source. The design must support a documented IPv4 plan and an IPv6 plan or an explicit, tested explanation of its unavailable lab support. DNS naming, service checks and recovery are part of the project.

Submit a requirements sheet, topology, addressing table, VLAN or namespace mapping, permitted-flow matrix, configuration files, test results, incident exercise and recovery procedure. Use the bundled topology for a no-purchase implementation. Physical switches and radios can be optional extensions; do not label a drawing as a completed physical deployment.

Your positive tests include a client fetching known content and the intended telemetry or service flow. Negative tests include a denied management attempt from the wrong source and an unavailable dependency producing a clear failure. A broken route must be diagnosed with evidence, repaired and retested. Recreate the lab from clean state to verify that instructions are sufficient.

Keep the report understandable. Explain why each component exists and identify what remains unverified. A polished diagram is useful, but it should match actual configuration and evidence. Include versions and a short change record. Remove keys and sensitive addresses before sharing outside the practice environment.

## Rubric out of 100

| Area | Points | Required evidence |
| --- | --- | --- |
| Requirements and design | 15 | Measurable goals and justified topology |
| Addressing and routing | 20 | Correct non-overlapping plan and both path directions |
| Policy and identity | 20 | Positive and negative authorization tests |
| Services and monitoring | 15 | Known-content checks and useful logs |
| Troubleshooting and recovery | 20 | Controlled failure, explanation and clean rebuild |
| Documentation | 10 | Reproducible steps and honest verification limits |

## Practice

Run the core capstone first. After completing the hardware levels, extend it with one physical device you own and one bounded assessment. Score the core and extension separately. If you cannot reproduce a result from your notes, improve the notes or rerun the experiment before presenting it as verified.

## Level 7 gate

Present a complete, reproducible core capstone with at least 80 points and passing required policy tests. A failed isolation test must be corrected even if the numerical score would otherwise pass. Reading: S79, S81, S84.
