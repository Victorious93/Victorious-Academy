---
{
  "id": 4,
  "title": "Professional practice: scope, ethics and disclosure",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the foundation of lawful security testing?",
      "options": [
        "Written authorization with defined scope",
        "Using a famous distribution",
        "Testing at night"
      ],
      "answer": 0,
      "explanation": "Authorization and scope define what is permitted."
    },
    {
      "question": "What should you do on finding personal data beyond the scope?",
      "options": [
        "Copy it for later",
        "Stop and report it to your contact",
        "Publish it"
      ],
      "answer": 1,
      "explanation": "Sensitive out-of-scope data must be handled with care and reported properly."
    },
    {
      "question": "What is the safest first step when you find a vulnerability in something you were not hired to test?",
      "options": [
        "Post it publicly",
        "Exploit it further",
        "Follow the owner's disclosure policy and report responsibly"
      ],
      "answer": 2,
      "explanation": "Coordinated disclosure protects users while allowing a fix."
    },
    {
      "question": "Does \"publicly reachable\" mean you may test it?",
      "options": [
        "No, reachable is not the same as authorized",
        "Yes, always",
        "Only on weekends"
      ],
      "answer": 0,
      "explanation": "Permission comes from the owner, not from network reachability."
    },
    {
      "question": "Why keep rules of engagement even for your own lab?",
      "options": [
        "It is legally required for home labs",
        "It builds habits that carry over to professional work",
        "It increases speed"
      ],
      "answer": 1,
      "explanation": "Practising the process makes it automatic."
    },
    {
      "question": "What is a rules-of-engagement document for?",
      "options": [
        "Setting the invoice date",
        "Listing tools",
        "Defining what testers may and may not do"
      ],
      "answer": 2,
      "explanation": "It sets boundaries and expectations."
    },
    {
      "question": "What does safe-harbour language describe?",
      "options": [
        "What the organisation will not treat as unauthorised",
        "The price of a bounty",
        "The CVE number"
      ],
      "answer": 0,
      "explanation": "It tells researchers what conduct is protected."
    }
  ]
}
---

## In plain words

The tools are only as good as the person using them. What makes someone a professional is permission, care, honest records and handling what they find responsibly.

## Learn

The tools in BlackArch are neutral. What distinguishes a security professional is the framework around them. Four pillars apply whichever distribution you use.

**Authorization.** Written permission, with defined scope, dates and contacts. For your own lab, document that you own it. For clients, a signed agreement and rules of engagement that say what is allowed (for example, no denial-of-service testing, no social engineering unless agreed, no data exfiltration beyond proof).

**Proportionality and care.** Use the lightest technique that answers the question. Do not run noisy tests against production during business hours without agreement. Stop and report if you find something dangerous or sensitive that goes beyond the scope, such as personal data.

**Evidence handling.** Capture only what you need, store it encrypted, restrict access, and delete it per contract. Never publish a client's data.

**Responsible disclosure.** If you find a vulnerability in something you were not hired to test, the safe path is to follow the organisation's published vulnerability disclosure policy or use a coordinating body, give the owner reasonable time to fix, and avoid publishing details that put users at risk. Many organisations run **bug bounty** programmes with explicit rules; those rules define what is permitted. Staying inside them keeps you legal and respected.

Legal details vary by country (for example computer misuse laws), and this course is not legal advice. When unsure, ask for written clarification before acting.

## Worked example

Write a one-page template titled "Rules of Engagement" for your own lab that lists: owner, in-scope assets, allowed techniques, forbidden actions, emergency contact, start and end dates, evidence handling, and sign-off. Use it for every exercise, even self-directed ones; the habit transfers to client work.

## Going deeper: paperwork that protects everyone

Professional engagements run on documents. A **statement of work** describes deliverables and timing, **rules of engagement** describe what testers may and may not do, a **non-disclosure agreement** protects client data, and an **authorisation letter** names the people allowed to test and the contacts to call. Testers often carry **professional liability insurance**, because mistakes happen even with care.

For bug reporting outside a contract, distinguish a **vulnerability disclosure policy (VDP)** (an invitation to report, with terms) from a **bug bounty** (a VDP that pays). Read the safe-harbour language: it describes what the organisation will and will not treat as unauthorised. Typical disclosure norms give the vendor a fixed window, commonly 90 days, to fix before details are published, and coordinate through the vendor or a body such as a CVE numbering authority. Never access more data than needed to prove an issue, never keep personal data you stumbled on, and always report in writing. When in doubt, stop and ask.

## Practice

1. Read the disclosure policy of a vendor you use and summarise it.
2. Write what you would do if a test accidentally exposed personal data on a client system.
3. Decide, for three imaginary scenarios, whether written permission would be required.

## Common mistake

Treating "it was publicly reachable" as permission. Reachable is not the same as authorised.
