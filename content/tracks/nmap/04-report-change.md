---
{
  "id": 4,
  "title": "Verify and report an exposure change",
  "tier": "Pro",
  "references": [
    "S160",
    "S162",
    "S81"
  ],
  "quiz": [
    {
      "question": "Which comparison best supports a change claim?",
      "options": [
        "Different sources with unknown targets",
        "Same source, target, protocol, and port list with recorded times",
        "One result without a baseline"
      ],
      "answer": 1,
      "explanation": "Matching methods help attribute a measured difference."
    },
    {
      "question": "What is the lab closure claim?",
      "options": [
        "All interfaces have no listeners",
        "The host passed a full security audit",
        "The fixture listener disappeared on the tested loopback TCP endpoint"
      ],
      "answer": 2,
      "explanation": "The exercise measures one bounded fixture and control."
    },
    {
      "question": "What strengthens confidence about which process changed?",
      "options": [
        "The owner's terminal or listener record",
        "The output file name alone",
        "The author's preferred scan flags"
      ],
      "answer": 0,
      "explanation": "Independent owner evidence can tie a process to a port."
    },
    {
      "question": "Why keep a positive control?",
      "options": [
        "It proves every other service works",
        "It supplies an expected measurement to check path behavior",
        "It removes the need for scope"
      ],
      "answer": 1,
      "explanation": "A control checks the method against a known result."
    },
    {
      "question": "What should an unexpected listener receive in the report?",
      "options": [
        "Automatic permanent approval",
        "A fabricated version number",
        "An owner and bounded follow-up"
      ],
      "answer": 2,
      "explanation": "Ownership and verification make the finding actionable."
    },
    {
      "question": "What belongs with reported scope?",
      "options": [
        "The observation point and scan settings",
        "A claim about every unmeasured host",
        "An edited guess with no source"
      ],
      "answer": 0,
      "explanation": "Scope and settings show what the report can establish."
    },
    {
      "question": "What should happen if the method changes?",
      "options": [
        "Compare without mentioning it",
        "Record the changed method and its limitations",
        "State that the two datasets are equivalent"
      ],
      "answer": 1,
      "explanation": "A changed route or scan method can explain changed observations."
    }
  ]
}
---

## In plain words

A baseline gives you an expected starting point. After a change, use the same observation method and check whether the result you planned actually happened. Document what another operator would need to repeat.

## Learn

Write the verification plan before changing anything. Record the purpose, the owner, the approved scope, the source, the address family, and the list of ports. Name a baseline result and an expected post-change result. For a temporary practice server, the expected change is a transition back to closed after cleanup on the exact loopback endpoint. If you change more than one variable, record each change rather than guessing which one explains the outcome.

Capture raw evidence with the UTC time and tool parameters. Keep the method consistent for a before-and-after comparison. If it changes, identify the difference and explain how it affects the conclusion. A retest against a different interface or port range may be useful as an independent measurement, but it belongs in its own record. Include an expected control that can show the measurement path still works.

## Going deeper

Interpret network results with an owner-side check. A listener moving from a local-only address to a LAN address can increase exposure without changing the port number. A firewall refusing traffic can look similar to an application change from one vantage. A process record, listener listing, or change record can help establish what actually happened. Use the security team's approved response process if an unexpected listener appears, and record an owner and next verification step.

Avoid making broad compliance claims from a single run. Conditions can change between snapshots, and measurements may cover only part of an environment. Write the observed difference, the controlled change, the supporting source, and the remaining uncertainty. Keep filenames or evidence identifiers for each raw record in the private worksheet. A reviewer needs enough provenance to see whether your conclusion followed from the scope.

## Worked example

At 14:00 both local TCP ports are closed. At 14:10 only port 18080 is open and serves the expected synthetic marker. At 14:20 both ports are closed again. A terminal note records the temporary server's start and stop within the same window. That sequence supports a narrow conclusion about the test listener on IPv4 loopback during the workshop.

## Practice

1. Use your lab output or the supplied three-run record. Write the exact source, address family, protocol, and ports in the first line of your report.
2. Describe the control observation for 18081 and the fixture changes for 18080. Explain how the independent application marker improved the finding.
3. Add one next check for an unexpected open result after cleanup. Use a process and ownership check before making further changes.
4. Write a scoped closure sentence and list what an independent reviewer could reproduce.
5. Exchange the report with a learner who has only the worksheet. Ask them to identify which findings use a measured state, which use a process record, and where the conclusion stops.

## Common mistake

Declaring a whole machine secure after one listener disappears. Write the exact endpoint and measured change in the closing result.

## References

- [Nmap XML output](https://nmap.org/book/man-output.html)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
