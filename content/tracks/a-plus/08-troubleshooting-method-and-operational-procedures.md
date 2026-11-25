---
{
  "id": 8,
  "title": "Troubleshooting method and operational procedures",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is the first step in the CompTIA troubleshooting method?",
      "options": [
        "Document findings",
        "Replace parts",
        "Identify the problem"
      ],
      "answer": 2,
      "explanation": "You cannot form a useful theory before gathering information."
    },
    {
      "question": "What should happen after testing a theory and confirming it?",
      "options": [
        "Establish a plan of action and implement it",
        "Close the ticket",
        "Reinstall Windows"
      ],
      "answer": 0,
      "explanation": "After confirmation you plan and apply the resolution."
    },
    {
      "question": "What does the 3-2-1 backup rule mean?",
      "options": [
        "Three disks, two users, one server",
        "Three copies, two media types, one off-site",
        "One copy, two days, three months"
      ],
      "answer": 1,
      "explanation": "3-2-1 gives redundancy against both device failure and site loss."
    },
    {
      "question": "Why include a rollback plan in change management?",
      "options": [
        "To delay the change",
        "To avoid approval",
        "To restore service if the change fails"
      ],
      "answer": 2,
      "explanation": "A tested way back reduces risk."
    },
    {
      "question": "What should you do for a problem you cannot solve?",
      "options": [
        "Escalate with detailed notes",
        "Ignore it",
        "Delete the ticket"
      ],
      "answer": 0,
      "explanation": "Escalation with context saves time for the next person."
    },
    {
      "question": "Which backup copies changes since the last full backup?",
      "options": [
        "Incremental",
        "Differential",
        "Synthetic"
      ],
      "answer": 1,
      "explanation": "A differential backup is relative to the last full backup."
    },
    {
      "question": "What does an SLA define?",
      "options": [
        "A printer driver",
        "A network cable type",
        "Promised response and resolution times"
      ],
      "answer": 2,
      "explanation": "A service level agreement sets expectations for service performance."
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

## Going deeper: tickets, backups, licences and scripting

Support work runs on **tickets** with a priority, an owner and a history, and often an **SLA** (service level agreement) that promises response and resolution times. Good documentation includes the customer's description, your steps, the cause, the resolution and any follow-up. Link repeated problems to a **knowledge base** article so future fixes are faster.

**Change management** records what is changing, why, who approved it, the risk, the test and the **rollback plan**. For backups, a **full** backup copies everything, an **incremental** backup copies changes since the last backup of any type (smallest and fastest to make), and a **differential** backup copies changes since the last full (faster to restore than a chain of incrementals). Follow 3-2-1 and **test restores**.

Handle regulated data carefully: **PII** (personally identifiable information), **PHI** (health information) and payment card data each carry legal duties. Respect **licensing**: a **EULA** sets terms of use, open-source licences allow use under stated conditions, and pirated software is both illegal and a malware risk.

Know scripting file types: **.bat** and **.ps1** (Windows batch and PowerShell), **.sh** (shell), **.py** (Python), and **.js**. Scripts automate repetitive tasks, but always read a script before running it. Remote access tools include **RDP**, **SSH**, **VNC** and **VPN**; use encryption and strong authentication, and never share your credentials.

## Practice

1. Recite the six steps and attach one concrete action to each.
2. Write a short, jargon-free message telling a user a repair will take longer than expected.
3. Apply the method to the last problem you fixed and see which step you skipped. Link the idea to [troubleshooting from symptom to explanation](#lesson/24).

## Common mistake

Skipping verification and documentation because the problem "seems fixed". The next technician pays for that gap.
