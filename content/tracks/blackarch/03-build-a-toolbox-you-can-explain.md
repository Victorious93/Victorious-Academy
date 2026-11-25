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
        "The question it answers, a main command, and how to read the result",
        "Its price"
      ],
      "answer": 1,
      "explanation": "Cards force you to understand what the tool is actually for."
    },
    {
      "question": "Why snapshot before large rolling updates?",
      "options": [
        "To make updates slower",
        "Snapshots speed up scans",
        "So you can roll back if tools or dependencies break"
      ],
      "answer": 2,
      "explanation": "Rolling updates can change behaviour unexpectedly."
    },
    {
      "question": "Why might two scanners disagree?",
      "options": [
        "They use different probes, timing and logic",
        "One is broken always",
        "Disagreement is impossible"
      ],
      "answer": 0,
      "explanation": "Understanding the difference is part of professional analysis."
    },
    {
      "question": "What is a good practice for client work on a rolling system?",
      "options": [
        "Update randomly",
        "Use a stable, well-documented environment and record versions",
        "Delete notes"
      ],
      "answer": 1,
      "explanation": "Reproducibility matters in client reports."
    },
    {
      "question": "What should you do with a tool you cannot explain?",
      "options": [
        "Use it in a report anyway",
        "Install more like it",
        "Study it or remove it"
      ],
      "answer": 2,
      "explanation": "Using results you cannot interpret is risky."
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

## Practice

1. Write cards for five tools.
2. Delete (with `pacman -Rns`) any tool you cannot explain, and note why.
3. Record the date, kernel and key tool versions in your lab notes after every full update.

## Common mistake

Letting the toolbox become a museum. Review it monthly: remove what you do not use, update what you do.
