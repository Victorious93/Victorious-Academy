---
{
  "id": 1,
  "title": "Recognize impersonation and report the request",
  "tier": "Beginner",
  "references": [
    "S81",
    "S174"
  ],
  "quiz": [
    {
      "question": "Which contact is appropriate for verifying a vendor payment change?",
      "options": [
        "The reply address in the new message alone",
        "An address guessed from its display name",
        "The independently verified contact in the existing vendor record"
      ],
      "answer": 2,
      "explanation": "Previously trusted records supply an independent verification route."
    },
    {
      "question": "Which clue most directly concerns the business workflow?",
      "options": [
        "The request changes the normal payment approval process",
        "The message uses a familiar visual theme",
        "The sender has a profile photo"
      ],
      "answer": 0,
      "explanation": "Compare the requested action with the expected process."
    },
    {
      "question": "What should the recipient report about their own behavior?",
      "options": [
        "An assumed toolkit name only",
        "The actual interaction and when it occurred",
        "A claim that everyone received the same message"
      ],
      "answer": 1,
      "explanation": "Actual behavior informs the response scope."
    },
    {
      "question": "Which item needs special protection?",
      "options": [
        "The event time",
        "The broad requested action",
        "A live password or recovery code"
      ],
      "answer": 2,
      "explanation": "Authentication secrets should stay outside ordinary reports."
    },
    {
      "question": "Why report an impersonation attempt after confirming it is unexpected?",
      "options": [
        "Responders can investigate related activity and protect others",
        "It makes the attempted change authorized",
        "It removes the need for an independent contact"
      ],
      "answer": 0,
      "explanation": "Reporting is an input to coordinated response."
    },
    {
      "question": "What should an independent route come from?",
      "options": [
        "A contact supplied only by the request",
        "A record or service known before the suspicious request",
        "A guessed account address"
      ],
      "answer": 1,
      "explanation": "The verification route needs independent provenance."
    },
    {
      "question": "Who should review possible sign-in exposure?",
      "options": [
        "The suspicious sender",
        "A random chat participant",
        "The identity or authorized incident owner"
      ],
      "answer": 2,
      "explanation": "The responsible owner can inspect provider events and decide response actions."
    }
  ]
}
---

## In plain words

An unexpected message can appear to come from a familiar person. Focus on what it asks you to do and verify unusual requests through a channel you already trust. Report what happened with enough detail to help someone else respond.

## Learn

The Social-Engineer Toolkit is an assessment framework associated with social engineering. This track studies defensive decisions using synthetic events. It asks what action was requested, where the request came from, what the person actually did, and who can verify or contain the outcome. These questions fit email, messaging, phone calls, unusual sign-in prompts, and other routes.

Look for a change to an established process. An unexpected request might involve payment details, identity approval, documents, or access. Visual branding and a sender display name can be imitated. Check the trusted business record and use a known contact or portal to verify the claimed change. Keep that verification independent of the contact or link supplied by the suspicious message. Preserve the result and any action already taken.

## Going deeper

Independent verification and security reporting have separate purposes. Verification determines whether the business action is valid. Reporting lets the response team review connected cases and protect other recipients. A report should identify the route, time, claimed identity, requested action, and observed recipient behavior. A person who viewed a message has a different possible exposure from someone who entered a secret or approved an unexpected prompt. Give the response owner enough information to decide which path to take.

Avoid collecting actual passwords, recovery codes, or personal conversations in a regular incident note. Use the team's established reporting procedure for the original message or screenshot when required and keep sensitive items in approved storage. Before proceeding with a financial or account change, coordinate with the owner of that workflow. In a classroom or home lab, use fictional records and a defined exercise contact.

## Worked example

A fictional invoice message requests an unexpected change to a vendor's payment details. The recipient visits the existing procurement portal through a bookmarked address and contacts the verified phone number from the vendor record. The real vendor confirms the requested change is unexpected. The recipient pauses the payment change and reports the observed message, its timing, and the independent verification result.

## Practice

1. Identify the requested action, claimed identity, and regular approval path in the example.
2. Write down an external verification route that preceded the message and explain how you would reach it independently.
3. Draft a short report with the time, recipient action, and verification result.
4. Write a second version in which the recipient reports an unexpected sign-in approval prompt. Name the identity owner who should review the possible exposure and the evidence they would need.
5. Define a safe handoff channel for the exercise and identify the private data that stays out of shared notes.

## Common mistake

Checking a suspicious request only by replying to the sender. Use an existing verified contact or owner-operated service.

## References

- [FTC guidance on phishing recognition](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
