---
{
  "id": 1,
  "title": "What Linux is: kernel, distribution and shell",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the Linux kernel responsible for?",
      "options": [
        "Managing hardware, memory, processes and file access for programs",
        "Providing the desktop and web browser",
        "Installing packages from the internet"
      ],
      "answer": 0,
      "explanation": "The kernel is the core that mediates between programs and hardware. Desktops, browsers and package managers are separate software built on top of it."
    },
    {
      "question": "Which statement about Kali Linux is correct?",
      "options": [
        "It is a separate kernel written from scratch",
        "It is a Debian-based distribution that bundles security tools",
        "It can only run inside Windows"
      ],
      "answer": 1,
      "explanation": "Kali is a distribution built on Debian. It uses the Linux kernel like every other distribution."
    },
    {
      "question": "Which file normally tells you which distribution and version you are running?",
      "options": [
        "/bin/bash",
        "/var/log/kernel",
        "/etc/os-release"
      ],
      "answer": 2,
      "explanation": "/etc/os-release is a standard file that records distribution name and version on most modern distributions."
    },
    {
      "question": "What is the difference between a terminal and a shell?",
      "options": [
        "The terminal is the window; the shell is the program inside it that interprets commands",
        "They are the same program",
        "The shell is only used on servers"
      ],
      "answer": 0,
      "explanation": "A terminal emulator draws text and takes keystrokes. The shell, for example Bash, interprets what you type."
    },
    {
      "question": "Why does a good bug report name the distribution as well as the kernel?",
      "options": [
        "Kernels never differ between machines",
        "Distributions decide package names, config locations and update behaviour",
        "Distribution names are required by law"
      ],
      "answer": 1,
      "explanation": "The same kernel can sit under very different tooling. The fix for one distribution often fails on another."
    },
    {
      "question": "Which statement about Ubuntu LTS releases is correct?",
      "options": [
        "They appear every week",
        "They have no security updates",
        "They appear every two years with long standard security support"
      ],
      "answer": 2,
      "explanation": "LTS releases are designed for stability, with five years of standard support."
    },
    {
      "question": "Why do shell commands like ls and grep exist on both Linux distributions and many other systems?",
      "options": [
        "They come from the GNU userland, not the kernel",
        "The kernel contains them",
        "They are web services"
      ],
      "answer": 0,
      "explanation": "GNU tools make up much of the everyday command environment around the kernel."
    }
  ]
}
---

## In plain words

Think of Linux as an engine, a distribution as the whole car built around that engine, and the shell as the steering wheel and pedals. Different car makers build very different cars around the same engine, which is why you always say which car you are driving.

## Learn

"Linux" strictly names one thing: the **kernel**, the program that talks to your hardware and decides which process gets the CPU, memory and disk at any moment. Everything you actually touch is built on top of that kernel by other people. A **distribution** (distro) bundles the kernel with a package manager, an init system, default settings and thousands of programs. Ubuntu, Debian, Fedora, Arch, Kali and BlackArch are all distributions. They run the same kernel family but differ in how they install software, how often they update, and what they assume about you.

The **shell** is the program that reads the commands you type. On most distributions the default is **Bash**. The terminal window is only a display; the shell inside it does the work. Learning Linux is mostly learning to ask the shell precise questions and read precise answers, which is why this track starts there.

Why does this matter for the rest of the Academy? Kali, Arch and BlackArch are not magic operating systems. Kali is a Debian-based distribution that ships security tools. Arch is a minimal distribution you assemble yourself. BlackArch is a large repository of security tools that sits on top of Arch. If you understand the kernel, distro and shell, each of those becomes "the same system with different defaults" instead of a mystery.

## Worked example

Open a terminal and run these four commands. Predict the output of each before pressing Enter.

```bash
uname -r        # kernel release
cat /etc/os-release   # which distribution and version
echo $SHELL     # your login shell
whoami          # your user name
```

`uname -r` shows the kernel. `/etc/os-release` shows the distribution. They are different facts, and an exam, a bug report or a forum question usually needs both.

## Going deeper: the distribution families

Most distributions descend from a few roots, and knowing the family tells you the package tool and the habits. The **Debian family** (Debian, Ubuntu, Kali, Linux Mint) uses `apt` and `.deb` packages. Ubuntu publishes long-term support (LTS) releases every two years, each with five years of standard security updates, which suits servers. The **Red Hat family** (Fedora, RHEL, Rocky Linux, AlmaLinux) uses `dnf` and `.rpm` packages; Fedora moves fast, while RHEL and its rebuilds favour long stability. **Arch** and its relatives are rolling releases using `pacman`. **Alpine** is tiny and uses the `musl` C library, which is why it is popular for containers.

Another useful fact: much of what you type every day (`ls`, `cp`, `grep`, Bash itself) comes from the **GNU** project, not the kernel, which is why some people write "GNU/Linux". Android also uses the Linux kernel but a very different user space, so Android is "Linux" and yet none of your shell habits apply there unchanged.

When you choose a distribution, ask three questions: how long are updates supported, how current is the software I need, and how much do I want to assemble myself? Stability, freshness and control pull in different directions, and every distribution is a different compromise among them.

## Practice

1. Record the kernel release and distribution name on your machine or VM.
2. Run `man ls`, find the option that sorts by modification time, and use it. Press `q` to leave the manual.
3. Run `type cd` and `type ls`. One is a shell built-in and one is a separate program. Which is which, and why might `cd` have to be built in?

## Common mistake

Saying "I run Linux" when you mean a distribution. When something breaks, the distribution decides where the config lives and what the fix is. Always state the distro and version first.
