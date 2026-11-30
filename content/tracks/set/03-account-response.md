---
{
  "id": 3,
  "title": "Respond to possible identity exposure",
  "tier": "Advanced",
  "references": [
    "S81",
    "S173",
    "S174"
  ],
  "quiz": [
    {
      "question": "Which fact is most important to record from the user report?",
      "options": [
        "The logo they saw by itself",
        "The exact action they took and its time",
        "The estimated brand of the toolkit"
      ],
      "answer": 1,
      "explanation": "Use the user's action to determine the possible exposure."
    },
    {
      "question": "Who should verify provider session actions?",
      "options": [
        "The sender of the unexpected request",
        "A person with no access to audit records",
        "The authorized identity administrator"
      ],
      "answer": 2,
      "explanation": "The responsible owner can inspect the correct system records."
    },
    {
      "question": "Why review sessions independently of a password change?",
      "options": [
        "Session access can have its own control path",
        "Sessions are identical to passwords",
        "Every password change is impossible to verify"
      ],
      "answer": 0,
      "explanation": "The intended access state requires a check of each relevant control."
    },
    {
      "question": "Which two sources can corroborate sign-in concerns?",
      "options": [
        "The desktop wallpaper and browser icon",
        "The user's report and authorized identity logs",
        "Only the suspicious sender"
      ],
      "answer": 1,
      "explanation": "Firsthand testimony and event records answer connected questions."
    },
    {
      "question": "What data should remain outside ordinary notes?",
      "options": [
        "The response owner's role",
        "The reported event time",
        "Actual passwords, tokens, and recovery codes"
      ],
      "answer": 2,
      "explanation": "Secrets require controlled handling during incident response."
    },
    {
      "question": "What can a positive recovery check show?",
      "options": [
        "A normal approved access path works with the expected account state",
        "Every earlier activity is understood",
        "The original request was genuine"
      ],
      "answer": 0,
      "explanation": "Recovery testing checks current intended behavior."
    },
    {
      "question": "What may remain open after containment is verified?",
      "options": [
        "Whether the response owner exists",
        "Which earlier actions or data might have been affected",
        "Whether a timeline can include multiple sources"
      ],
      "answer": 1,
      "explanation": "Historical impact needs its own evidence."
    }
  ]
}
---

## In plain words

Find out what happened before choosing an account action. An observed message, an opened link, a submitted secret, and an approved sign-in each give the response team a different starting point.

## Learn

Use the known reporting route. Record the time, account or device identifiers allowed by policy, source, requested action, and what the person actually did. Label uncertainty about any download, sign-in, or approval. Avoid asking the person to paste secrets into a regular report. Have an incident or identity owner verify the affected systems and choose actions according to the organization's approved procedures.

For an account exposure, the identity administrator can consider recent sign-ins, registered authenticators, active sessions, and changes to recovery or granted app access. A password change and session revocation can affect different access paths. Check the specific actions the organization intends and verify their results in the provider's authorized interface or audit records. Use an independent management path when appropriate.

## Going deeper

Combine a firsthand account with aligned system evidence. A person can report when they interacted. An identity service can show the associated sign-in and session outcomes. An endpoint owner can review an approved device scope if a download or process was involved. Match the right time window and account before connecting these records. Record the evidence's coverage so unanswered historical questions remain visible.

Containment is about current and future access. An investigation of previous activity asks what earlier data or systems could have been affected. The same case can have verified containment and an open impact question. In the recovery plan include one positive check with an approved account path. Verify that intended account and session changes took effect and that normal authorized access is possible when the owner restores it. Handle raw captures and private session data under the approved retention process.

## Worked example

A fictional employee reports entering a password after an unexpected sign-in request at 09:40 UTC. The help desk records the report at 09:42. The identity owner checks the designated sign-in and session events, completes the approved account containment steps, and records their verification. The initial report describes possible credential exposure and leaves earlier account activity to a scoped review.

## Practice

1. Create four cases for viewed, opened, entered, and approved actions. Give each one a next question for the responsible operator.
2. Build a timeline for the synthetic example, using source and time for each row.
3. Identify the expected evidence for a known-good recovery check and what a pending impact question would look like.
4. Write a minimal safe handoff for the identity owner. Include the affected event window and avoid including any actual secret.
5. Explain why a help desk acknowledgement, containment, and restored normal access each need their own status in the incident record.

## Common mistake

Closing an account case when one reset appears in the help desk record. Verify the intended access state with the authorized owner.

## References

- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST Authentication and Authenticator Management](https://pages.nist.gov/800-63-4/sp800-63b.html)
