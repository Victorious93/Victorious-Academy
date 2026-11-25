---
{
  "id": 7,
  "title": "Run Kali like a professional: updates, repeatability and practice ranges",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why record tool versions in a report?",
      "options": [
        "To lengthen the report",
        "So others can reproduce and interpret your results",
        "Versions never matter"
      ],
      "answer": 1,
      "explanation": "Behaviour can differ between versions, especially on a rolling release."
    },
    {
      "question": "When should large updates be performed?",
      "options": [
        "During a client test without warning",
        "Never",
        "On a schedule with a snapshot, not mid-engagement"
      ],
      "answer": 2,
      "explanation": "Planned updates reduce the risk of breaking tools when you need them."
    },
    {
      "question": "What is a valuable habit when practising offensive techniques?",
      "options": [
        "Also identify the defensive evidence the technique leaves",
        "Ignore logs",
        "Practise only on real sites"
      ],
      "answer": 0,
      "explanation": "Understanding detection makes you more useful and reinforces learning."
    },
    {
      "question": "Why protect your own workstation carefully?",
      "options": [
        "It is faster",
        "It holds client data and tools that can be abused if compromised",
        "Kali requires it"
      ],
      "answer": 1,
      "explanation": "A compromised tester machine can expose client information."
    },
    {
      "question": "What makes a lab repeatable?",
      "options": [
        "Memory",
        "Luck",
        "Documented, scripted or exported setup"
      ],
      "answer": 2,
      "explanation": "Written steps and exports let you rebuild quickly and consistently."
    }
  ]
}
---

## In plain words

A professional keeps the workshop tidy, written down and rebuildable, because the next job will not wait while you rediscover how you set everything up last time.

## Learn

Experienced testers treat their workstation as a controlled instrument. Three practices separate them from hobbyists.

**Repeatable builds.** If your lab dies, you should be able to rebuild it from notes in under an hour. Keep a short setup script or a list of packages and settings in version control, store VM exports, and note the date and Kali release of each build. On a rolling distribution, results can change after an upgrade; record tool versions (`nmap --version`) in reports so a reader can reproduce your result.

**Update discipline.** Update on a schedule, not mid-engagement. Snapshot before large upgrades. Read release notes for tool changes, and prefer the project's own repository to unofficial sources, because a poisoned tool on a tester's machine can leak a client's data.

**Practice ranges.** Skills grow on structured, legal targets: intentionally vulnerable VMs and web apps, deliberately broken training networks, capture-the-flag events with published rules, and your own Active Directory or web lab. Pair every exercise with the defender's view: what log line proves this happened, and how would you detect it? That habit turns a tester into an engineer who can also improve security.

Finally, protect the data you collect: encrypted disks, per-client folders, no client data in public repositories, and deletion at the end of the engagement according to contract.

## Worked example

Create `lab-notes/setup.md` with: Kali version, date, installed metapackages, network adapters, snapshot names, and the three commands that verify the lab works (`ip -br addr`, `nmap -sn`, `curl` to the target). Rebuild the VM from this file and measure the time.

## Practice

1. Export the VM and document the restore steps.
2. For one exercise, write both the offensive steps and the log evidence a defender would see.
3. Write a data-handling policy for your own lab in five bullet points.

## Common mistake

Installing random tools from unverified repositories or scripts on the machine that holds client data. Your toolbox is part of your attack surface.
