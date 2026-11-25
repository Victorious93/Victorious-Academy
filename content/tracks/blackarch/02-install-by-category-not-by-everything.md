---
{
  "id": 2,
  "title": "Install by category, not by everything",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "How should you install BlackArch tools?",
      "options": [
        "Everything at once on any machine",
        "Never",
        "By category group, as needed"
      ],
      "answer": 2,
      "explanation": "Category groups keep the system small and understandable."
    },
    {
      "question": "What should you do before running a downloaded repository setup script?",
      "options": [
        "Read it and verify its source as instructed",
        "Run it as root immediately",
        "Rename it"
      ],
      "answer": 0,
      "explanation": "A setup script adds trust anchors, so you must understand it."
    },
    {
      "question": "Which command lists the packages in a pacman group?",
      "options": [
        "pacman -Qdt",
        "pacman -Sg groupname",
        "pacman -Rns"
      ],
      "answer": 1,
      "explanation": "-Sg lists groups and, with a name, their member packages."
    },
    {
      "question": "Why should groups be listed on your own system?",
      "options": [
        "Groups never change",
        "Lists are secret",
        "Names and categories change over time"
      ],
      "answer": 2,
      "explanation": "The live repository is the source of truth."
    },
    {
      "question": "What is a risk of a third-party repository?",
      "options": [
        "Its maintainers can supply code that runs as root during updates",
        "It makes the kernel smaller",
        "It disables updates"
      ],
      "answer": 0,
      "explanation": "Repository trust is trust in everything it ships."
    }
  ]
}
---

## In plain words

Do not carry the whole warehouse home. Fetch the aisle you need, learn the tools in it, and only then go back for more.

## Learn

BlackArch organises packages into **groups**, so you install the families you need instead of the entire repository. The groups are named `blackarch` (everything) and `blackarch-<category>` for categories such as scanners, web applications, wireless, forensics and so on. List them on your own system with the command below rather than relying on a written list, because categories change.

The project provides an installation script and signing information on its website. The safe workflow when adding any third-party repository is: read the project's current instructions, **download the script and read it before running it**, verify any published checksum or signature as the instructions describe, and understand which keys you are trusting. Adding a repository means trusting its maintainers with code that runs as root on every update.

After the repository is added, treat it like Arch: refresh and upgrade the whole system together with `sudo pacman -Syu`, then install packages. Search with `pacman -Ss name`, inspect with `pacman -Si name`, and list the group contents with `pacman -Sg groupname`. Install a few tools in one category, learn them, and add more when you have a question that needs them.

## Worked example

```bash
pacman -Sg | grep -i blackarch        # list BlackArch groups
pacman -Sg blackarch-scanner | head   # what is in one group (name may vary)
pacman -Si nmap                        # inspect a package before installing
```

Pick one group, read its package descriptions, and install only two tools from it.

## Going further: a safe habit for any third-party source

Whenever you add a repository, a key or a script, run the same four-question routine. **Who** publishes it, and is that the project's own documented channel? **What** exactly does it change on the system: packages, keys, services, scheduled tasks? **How** can I verify it, through a published checksum, signature or fingerprint obtained over a separate channel? **When** I want to undo it, what are the steps: remove the repository entry, remove the key, remove the packages? Write the answers in your lab notes before you proceed.

Keep the repository's footprint visible: `pacman -Sl blackarch | wc -l` counts available packages, `pacman -Qm` lists packages not from your enabled sync repositories, and `pacman -Ql` shows what a given package installed. If a tool needs to run as root, read how it works first. A repository is a standing instruction to your system to run whatever its maintainers publish, which is a trust relationship, not a download.

## Practice

1. Record the disk space used before and after installing one group (`df -h`).
2. Find which repository provides a given tool with `pacman -Si` (the Repository line).
3. Write your policy for adding third-party repositories in three bullet points.

## Common mistake

Installing the whole `blackarch` group on a small VM. It can consume a very large amount of disk space and slows every update. Install by need.
