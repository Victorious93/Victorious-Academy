---
{
  "id": 4,
  "title": "Test phishing-resistant controls in a tabletop",
  "tier": "Pro",
  "references": [
    "S81",
    "S173"
  ],
  "quiz": [
    {
      "question": "What property supports phishing resistance in the example?",
      "options": [
        "A familiar login color",
        "More prompts with no verifier context",
        "Authentication bound to the intended verifier"
      ],
      "answer": 2,
      "explanation": "Verifier binding constrains which service the assertion applies to."
    },
    {
      "question": "What is the acknowledgement interval?",
      "options": [
        "Four minutes",
        "Eight minutes",
        "Sixteen minutes"
      ],
      "answer": 0,
      "explanation": "10:02 to 10:06 is four minutes."
    },
    {
      "question": "What is the report-to-containment interval?",
      "options": [
        "Six minutes",
        "Twelve minutes",
        "Four minutes"
      ],
      "answer": 1,
      "explanation": "10:02 to 10:14 is twelve minutes."
    },
    {
      "question": "Which event verifies normal access recovery?",
      "options": [
        "The report has a title",
        "The owner adds a reaction to an alert",
        "An approved sign-in succeeds and is recorded"
      ],
      "answer": 2,
      "explanation": "Recovery needs a known-good behavior check."
    },
    {
      "question": "Why review recovery routes?",
      "options": [
        "A fallback may change the assurance of the overall system",
        "They share no relationship to account access",
        "A logged sign-in measures all recovery paths"
      ],
      "answer": 0,
      "explanation": "Equivalent access deserves an equivalent policy review."
    },
    {
      "question": "Which material fits the tabletop?",
      "options": [
        "Real passwords and sessions",
        "Fictional records and identities",
        "Unapproved live messages"
      ],
      "answer": 1,
      "explanation": "Synthetic exercises protect real identities and account data."
    },
    {
      "question": "What makes a future improvement verifiable?",
      "options": [
        "A generic label with no specific criterion",
        "An unsupported success claim",
        "A named owner, scheduled check, and measurable result"
      ],
      "answer": 2,
      "explanation": "Explicit responsibility and criteria make the follow-up actionable."
    }
  ]
}
---

## In plain words

Strong authentication can make a lookalike sign-in less effective. Safe reporting, independent business verification, and a recovery plan cover actions outside the sign-in screen. Practice the handoff with fictional events and record how long each step takes.

## Learn

Phishing-resistant methods can bind authentication to the intended verifier. NIST's authentication guidance describes verifier name binding. WebAuthn authenticators can use the relying party context to provide phishing resistance. Verify which enrollment, recovery, and administrative controls are allowed in the actual deployment. A strong sign-in path should be supported by a carefully reviewed recovery policy.

Set up a small offline tabletop with a reporter, a help desk role, and an identity owner. Supply an event description and synthetic times and account labels. Assign the roles specific responsibilities and define an approved reporting route. Plan an acknowledgement, a containment decision if indicated by the scenario, and a normal access recovery check. Add an independent business verification case where the requested action matters even when the identity signal looks healthy.

## Going deeper

Measure where handoffs work and where they stall. Define an acknowledgement interval from the reported event reaching the help desk to a recorded acknowledgement. Define containment delay from the report to an owner-confirmed protective action. Define recovery separately with a verified positive result for authorized access. Use a common time basis. Ask participants to identify the evidence source for each timestamp rather than relying on memory.

Include a lost-authenticator or recovery-path question. A permitted alternate route can affect the identity assurance of the whole system. Ask the identity owner to verify the approved enrollment or recovery criteria, any restrictions, and the path to independent review. In the exercise, use paper or local synthetic records and confirm which actions would be authorized in a real response. Write improvements against observable process outcomes so a future tabletop can check they worked.

## Worked example

A fictional report is received at 10:02 UTC and acknowledged at 10:06. Containment is confirmed at 10:14 and a normal approved sign-in is verified at 10:18. The acknowledgement interval is four minutes. Report to containment took twelve minutes. Report to the successful access check took sixteen minutes. A legacy recovery method remains under review by the identity owner.

For a follow-up run, keep the same simulated times and starting facts so measurement differences come from process changes. A reviewer should be able to tell whether improvements came from faster reporting, better handoff instructions, or a verified identity change.

## Practice

1. Assign the three exercise roles and choose a case from [lesson 3](#track/set/3).
2. Give each participant one responsible decision and one evidence field.
3. Compute the three intervals above and state the start and end for each metric.
4. Write a measurable test for the legacy recovery policy. Assign who would own that check, and when it should be reviewed.
5. Record one change in reporting or authentication policy and one success condition for the next tabletop.

## Common mistake

Treating the report acknowledgement as the full outcome. Track verified identity actions and approved access restoration independently.

## References

- [NIST Authentication and Authenticator Management](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
