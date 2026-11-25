---
{
  "id": 8,
  "title": "Troubleshooting method and operational procedures",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is the first step in the CompTIA troubleshooting method?",
      "options": [
        "Identify the problem",
        "Document findings",
        "Replace parts"
      ],
      "answer": 0,
      "explanation": "You cannot form a useful theory before gathering information."
    },
    {
      "question": "What should happen after testing a theory and confirming it?",
      "options": [
        "Close the ticket",
        "Establish a plan of action and implement it",
        "Reinstall Windows"
      ],
      "answer": 1,
      "explanation": "After confirmation you plan and apply the resolution."
    },
    {
      "question": "What does the 3-2-1 backup rule mean?",
      "options": [
        "Three disks, two users, one server",
        "One copy, two days, three months",
        "Three copies, two media types, one off-site"
      ],
      "answer": 2,
      "explanation": "3-2-1 gives redundancy against both device failure and site loss."
    },
    {
      "question": "Why include a rollback plan in change management?",
      "options": [
        "To restore service if the change fails",
        "To delay the change",
        "To avoid approval"
      ],
      "answer": 0,
      "explanation": "A tested way back reduces risk."
    },
    {
      "question": "What should you do for a problem you cannot solve?",
      "options": [
        "Ignore it",
        "Escalate with detailed notes",
        "Delete the ticket"
      ],
      "answer": 1,
      "explanation": "Escalation with context saves time for the next person."
    }
  ]
}
---

## In plain words

The troubleshooting method is a recipe for staying calm: ask, guess, test, fix, check, write down. It stops you from changing six things at once and having no idea which one worked.

## Learn

The most reusable exam and workplace skill is the **CompTIA troubleshooting methodology**. Memorise the order and understand why each step exists:

1. **Identify the problem.** Gather information, question the user, identify symptoms, determine what changed, and duplicate the problem if possible. Back up first if data is at risk.
2. **Establish a theory of probable cause.** Question the obvious; consider multiple approaches.
3. **Test the theory** to confirm. If it is not confirmed, form a new theory or escalate.
4. **Establish a plan of action** to resolve the problem and implement the solution.
5. **Verify full system functionality** and, if applicable, implement preventive measures.
6. **Document findings, actions and outcomes.**

Operational procedures surround this: **documentation** (tickets, knowledge base articles, network diagrams, asset inventory), **change management** (request, risk analysis, approval, testing, rollback plan, record), **backups** (follow 3-2-1: three copies, two media types, one off-site; test restores), **safety** (ESD wrist straps, disconnect power before opening, lift with your legs, proper disposal of batteries and toner, MSDS/SDS sheets for chemicals), and **professionalism** (be punctual, avoid jargon, listen actively, do not interrupt, set expectations, follow up, protect customer privacy and confidentiality).

Support requests also teach **prioritisation**: severity (how bad) and urgency (how soon) decide the order, and **escalation** sends what you cannot solve to the right person with your notes attached.

## Worked example

Ticket: "Laptop will not connect to Wi-Fi." Identify: only this laptop, started after a driver update, other devices fine. Theory: bad driver. Test: roll back the driver. Plan and implement: rollback and set the driver to not auto-update. Verify: connection works over a day. Document: cause, fix, preventive step. Compare with how a guess-and-click fix would have left you with nothing reusable.

## Practice

1. Recite the six steps and attach one concrete action to each.
2. Write a short, jargon-free message telling a user a repair will take longer than expected.
3. Apply the method to the last problem you fixed and see which step you skipped. Link the idea to [troubleshooting from symptom to explanation](#lesson/24).

## Common mistake

Skipping verification and documentation because the problem "seems fixed". The next technician pays for that gap.
