---
{
  "id": 4,
  "title": "Verify remediation and close the finding",
  "tier": "Pro",
  "references": [
    "S81",
    "S169"
  ],
  "quiz": [
    {
      "question": "Which example instance stays pending?",
      "options": [
        "P-3 with an old running process",
        "P-1 after passing its checks",
        "Every instance automatically"
      ],
      "answer": 0,
      "explanation": "The active build on P-3 has not yet changed."
    },
    {
      "question": "What does a positive service check measure?",
      "options": [
        "The color of the dashboard",
        "Expected authorized application behavior",
        "An unrelated asset's role"
      ],
      "answer": 1,
      "explanation": "Application health needs its own test."
    },
    {
      "question": "What should be verified for a temporary restriction?",
      "options": [
        "Its ability to remain undocumented",
        "How many unrelated hosts it affects",
        "Its intended scope, effect, and review owner"
      ],
      "answer": 2,
      "explanation": "Controls need a bounded purpose and verification."
    },
    {
      "question": "Which evidence shows the fix is active on an instance?",
      "options": [
        "The verified build running on that instance",
        "A planned update email",
        "A different system's build"
      ],
      "answer": 0,
      "explanation": "The executing service determines the observed state."
    },
    {
      "question": "What belongs with pending status?",
      "options": [
        "A permanent closure note",
        "A next check and named owner",
        "A copied claim of verification"
      ],
      "answer": 1,
      "explanation": "Pending cases need a specific resolution path."
    },
    {
      "question": "Why use dated evidence after rollout?",
      "options": [
        "To remove the need for a service test",
        "To prove all future changes work",
        "To connect the observations to the actual change"
      ],
      "answer": 2,
      "explanation": "The timing shows that evidence is relevant to the new state."
    },
    {
      "question": "What should the reviewer be able to trace?",
      "options": [
        "Each closure claim to an evidence reference and measured scope",
        "Only the report's title",
        "A total of closed items without details"
      ],
      "answer": 0,
      "explanation": "Traceability makes closure auditable."
    }
  ]
}
---

## In plain words

Close a finding after measuring the intended correction and confirming normal service works. Keep unverified assets visible and leave a report that another reviewer can check.

## Learn

Prepare a closure checklist before the rollout. Name the affected assets, the owner, the fixed release or approved mitigation, the maintenance window, and the expected service checks. Compare the advisory and deployed settings using evidence from the running asset. For a rolling deployment, record which instances you inspected and what build each one was actually using. Include a timestamp after the change so the verification is linked to the correct rollout.

Handle temporary controls in their own record. During remediation a restriction may change who can reach a service. Verify the restriction from the agreed observation point and identify the owner who will decide when it can be removed. A normal user or service should still have an approved path where the change plan expects one. Record one positive operation and one defensive policy check that describe those two conditions.

## Going deeper

The evidence should distinguish installed software from running software. A replacement binary on disk can coexist with an older process. An isolated instance may fail to restart during a broader rollout. Validate what currently serves the relevant traffic and report gaps as pending. If an approved check fails after patching, keep the relevant case open and follow the recovery plan. Verify the corrected normal path again before claiming success.

Closure requires a decision and a reference to the measurements. Notes should include service health, scoped evidence, and how an operator can repeat or audit it. Keep histories and raw references within the authorized environment rather than pasting private data into ordinary reports. Label any accepted temporary risk with a responsible owner and a review date. Monitor the affected path for the recurrence of the original reported condition under the team's procedures.

## Worked example

The fictional gateway has P-1, P-2, and P-3. The first two run the approved fixed build and pass the service check. P-3 has the package on disk, but its running process still reports the old build. Document separate verification for P-1 and P-2. Assign P-3 a bounded restart and follow-up through the owner's approved maintenance plan.

## Practice

1. Build a three-row record containing instance, running build, health check, status, and evidence time.
2. In a separate case note, identify the next step for P-3 and who authorizes it.
3. Define one condition that would keep a temporary network restriction in place and one that would permit its owner to review removal.
4. Write what supports the verified status of the first two instances. Keep the outcome of any recovery step distinct from the scheduled patch.
5. Let a reviewer identify every open item and its planned check from the worksheet alone.

## Common mistake

Closing all instances when deployment reports a scheduled update. Check the running service and a representative approved workflow for the affected paths.

## References

- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [CISA Known Exploited Vulnerabilities data](https://github.com/cisagov/kev-data)
