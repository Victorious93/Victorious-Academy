---
{
  "id": 3,
  "title": "Build a toolbox you can explain",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What goes on a tool card?",
      "options": [
        "Only its logo",
        "Its price",
        "The question it answers, a main command, and how to read the result"
      ],
      "answer": 2,
      "explanation": "Cards force you to understand what the tool is actually for."
    },
    {
      "question": "Why snapshot before large rolling updates?",
      "options": [
        "So you can roll back if tools or dependencies break",
        "To make updates slower",
        "Snapshots speed up scans"
      ],
      "answer": 0,
      "explanation": "Rolling updates can change behaviour unexpectedly."
    },
    {
      "question": "Why might two scanners disagree?",
      "options": [
        "One is broken always",
        "They use different probes, timing and logic",
        "Disagreement is impossible"
      ],
      "answer": 1,
      "explanation": "Understanding the difference is part of professional analysis."
    },
    {
      "question": "What is a good practice for client work on a rolling system?",
      "options": [
        "Update randomly",
        "Delete notes",
        "Use a stable, well-documented environment and record versions"
      ],
      "answer": 2,
      "explanation": "Reproducibility matters in client reports."
    },
    {
      "question": "What should you do with a tool you cannot explain?",
      "options": [
        "Study it or remove it",
        "Use it in a report anyway",
        "Install more like it"
      ],
      "answer": 0,
      "explanation": "Using results you cannot interpret is risky."
    },
    {
      "question": "Why does pip install fail system-wide on Arch?",
      "options": [
        "Pip is banned",
        "The system Python is marked externally managed",
        "The kernel blocks it"
      ],
      "answer": 1,
      "explanation": "Using venv or pipx avoids breaking system packages."
    },
    {
      "question": "Why keep older package files from the cache?",
      "options": [
        "To save disk",
        "They speed up boot",
        "To reinstall the exact version needed to reproduce a result"
      ],
      "answer": 2,
      "explanation": "Downgrading from cache restores a known version."
    }
  ]
}
---

## In plain words

A craftsperson knows each tool well enough to explain it to an apprentice. If you cannot write what a tool is for on a small card, it has not earned a place on your bench.

## Learn

An experienced tester keeps a **small, understood toolbox** and a longer list of tools to reach for when a specific problem appears. On a rolling Arch base with a huge repository, that discipline matters more than on a curated distribution, because nothing stops you from installing everything.

Build the toolbox around questions, as in the Kali track: discovery, packet analysis, web inspection, credential auditing for authorized targets, wireless assessment of your own equipment, reverse engineering, forensics. For each tool you keep, write a **three-line card**: what question it answers, the one command you use most, and what a result means. If you cannot fill the card, you do not understand the tool well enough to rely on it in a report.

Keep the system consistent. Update the whole system together, snapshot before big updates, and record versions in your notes. Rolling updates can change tool behaviour or break dependencies; Arch's own rule about partial upgrades applies in full. Keep a second, stable machine or VM for client work if your main one is an experiment.

Compare tools by method, not by brand. Two port scanners can produce different results because they use different probes and timing; running both and explaining the difference is a skill.

## Worked example

Choose three tools from your list. For each, create a card in your notes, run it against your own lab target, and save the output. Then answer: "If two of these disagree, what would I check?" The act of preparing for disagreement is the learning.

## Going further: a tool card you can copy

Use the same small template for every tool. **Name and version.** **Question:** the one question this tool answers ("Which services respond on this host?"). **Command I use most:** one line you have actually run in your lab. **Reading the result:** two or three lines explaining the key output, and one thing that would make you distrust it. **Known limits:** what the tool cannot see (UDP, encrypted payloads, hosts behind filtering). **Legal and safe use:** where it may be run (your lab, written scope) and what it must never touch.

Review the cards monthly and prune. A toolbox of twenty cards you understand beats two thousand packages you installed once. When two tools answer the same question differently, write the disagreement in the card, because those notes become the most valuable part of your toolbox.

## Going deeper: reproducibility on a rolling system

Rolling updates mean a tool that worked last month may behave differently now. Protect your results. Record versions in your notes (`pacman -Q toolname`), and keep an **archive of the package files** you relied on for a report (`/var/cache/pacman/pkg`) so you can reinstall the same version if you need to reproduce a finding.

Python tools are a common friction: Arch marks the system Python as **externally managed**, so installing packages system-wide with `pip` is blocked to protect the system. Use the tool's own package from the repository when one exists, or isolate it in a **virtual environment** (`python -m venv .venv`) or with `pipx`. Containers are another clean option for tools with awkward dependencies. When a tool breaks after an update, check its upstream issues and the package page before assuming you did something wrong; then downgrade from the cache if you must finish a task, and note it. A toolbox that you can rebuild and re-run is the difference between a hobbyist and a professional.

## Practice

1. Write cards for five tools.
2. Delete (with `pacman -Rns`) any tool you cannot explain, and note why.
3. Record the date, kernel and key tool versions in your lab notes after every full update.

## Common mistake

Letting the toolbox become a museum. Review it monthly: remove what you do not use, update what you do.
