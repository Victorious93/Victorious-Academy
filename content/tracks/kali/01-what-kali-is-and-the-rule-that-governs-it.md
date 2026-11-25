---
{
  "id": 1,
  "title": "What Kali is, and the rule that governs it",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is Kali Linux?",
      "options": [
        "A Debian-based distribution bundling security and forensics tools",
        "A separate kernel for hacking",
        "A web browser"
      ],
      "answer": 0,
      "explanation": "Kali is a distribution built on Debian that packages tools that could be installed individually."
    },
    {
      "question": "What governs whether a scan or test is acceptable?",
      "options": [
        "Whether the tool is free",
        "Written authorization and scope",
        "How quietly it runs"
      ],
      "answer": 1,
      "explanation": "Authorization and a defined scope separate professional testing from unlawful access."
    },
    {
      "question": "Why should the default kali/kali credentials be changed?",
      "options": [
        "They expire after a day",
        "They disable sudo",
        "Anyone who can reach the machine can log in using the publicly known default"
      ],
      "answer": 2,
      "explanation": "Publicly documented defaults are the first thing an attacker tries."
    },
    {
      "question": "What command is routine on a rolling distribution like Kali?",
      "options": [
        "sudo apt update && sudo apt full-upgrade",
        "rm -rf /var",
        "passwd root"
      ],
      "answer": 0,
      "explanation": "Rolling releases change continuously, so regular full upgrades keep tools and libraries consistent."
    },
    {
      "question": "Which describes a good scope statement?",
      "options": [
        "Says \"test whatever you find\"",
        "Lists exactly which systems and techniques are permitted",
        "Is written after testing"
      ],
      "answer": 1,
      "explanation": "A scope names targets and limits in advance so everyone knows the boundaries."
    }
  ]
}
---

## In plain words

Kali is a well-stocked workshop, not a weapon. A locksmith's van is full of lock-opening tools and that is fine, but only on doors the locksmith has been asked to open.

## Learn

Kali Linux is a Debian-based distribution maintained by OffSec for security testing and digital forensics. It does not contain secret powers. It is a convenience: tools that you could install one by one are pre-selected, pre-configured and kept up to date together. That convenience is the whole product.

The rule that governs every tool in it is **authorization**. Testing a system you do not own, or have no written permission to test, is illegal in most places and is not made acceptable by good intentions. In this Academy, every exercise runs against machines you own, virtual machines you built, or systems built to be attacked for training. A professional engagement starts with a signed scope: which systems, which techniques, which dates, who to call if something breaks.

Practical facts to know on day one. Since release 2020.1 Kali uses a normal user by default instead of logging in as root, and prebuilt VM images use `kali` as both username and password, which you must change if the machine is ever reachable by others. Kali is a **rolling** distribution: updates arrive continuously, so `sudo apt update && sudo apt full-upgrade` is routine. And Kali is not designed as a daily-driver desktop or a hardened server; treat it as a workshop you open when you have work to do.

## Worked example

Write a one-paragraph **scope statement** for your own lab: "I own the VMs on my host-only network 192.168.56.0/24. I may scan and test them freely. Nothing outside that range, and nothing that touches my home router or other people's devices." Keep that sentence at the top of your lab notes. It is a habit, not a formality.

## Practice

1. Run `cat /etc/os-release` on Kali and note the version.
2. Run `id` and confirm you are a normal user in the `sudo` group.
3. Explain in two sentences why "I was only curious" is not a defence for scanning a neighbour's network.

## Common mistake

Treating the tools as the skill. The skill is deciding which question to ask, doing it within scope, and explaining the evidence. A tool run without a question produces output, not understanding.
