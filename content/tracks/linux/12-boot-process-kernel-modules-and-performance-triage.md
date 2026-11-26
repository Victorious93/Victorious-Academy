---
{
  "id": 12,
  "title": "Boot process, kernel modules and performance triage",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the initramfs for?",
      "options": [
        "A temporary early root filesystem holding drivers needed to find the real root",
        "Storing user documents",
        "Replacing the bootloader"
      ],
      "answer": 0,
      "explanation": "The kernel uses it to load storage drivers and mount the real root filesystem."
    },
    {
      "question": "What normally runs as PID 1 on a modern distribution?",
      "options": [
        "bash",
        "systemd (or another init system)",
        "the browser"
      ],
      "answer": 1,
      "explanation": "PID 1 is the init process that starts and supervises all other services."
    },
    {
      "question": "High load average with an idle CPU most likely indicates what?",
      "options": [
        "A broken monitor",
        "Too little RAM only",
        "Processes waiting on disk or network I/O"
      ],
      "answer": 2,
      "explanation": "Load counts waiting tasks as well as running ones, so I/O saturation can produce high load with little CPU use."
    },
    {
      "question": "What does the USE method check for each resource?",
      "options": [
        "Utilisation, Saturation and Errors",
        "Users, Sessions and Events",
        "Uptime, Speed and Entropy"
      ],
      "answer": 0,
      "explanation": "USE gives a systematic checklist across CPU, memory, disk and network."
    },
    {
      "question": "How do you usually repair a system that will not boot using a live USB?",
      "options": [
        "Replace the CPU",
        "Mount its filesystems and chroot into it",
        "Delete /etc"
      ],
      "answer": 1,
      "explanation": "Chrooting into the installed system lets you run its own tools to repair it."
    },
    {
      "question": "What does strace help you see?",
      "options": [
        "Its network cable",
        "Its source code licence",
        "The system calls a program makes, such as files it opens"
      ],
      "answer": 2,
      "explanation": "Tracing shows missing files and permission errors directly."
    },
    {
      "question": "Why save logs and process lists before restarting a failing service?",
      "options": [
        "Restarting can erase the clues",
        "Restarting is forbidden",
        "Logs speed up the service"
      ],
      "answer": 0,
      "explanation": "Evidence captured first lets you diagnose after recovery."
    }
  ]
}
---

## In plain words

Booting is a relay race, with firmware handing the baton to the bootloader, then the kernel, then the init system. When the machine stops, the question is simply which runner dropped it.

## Learn

Knowing how a machine starts tells you where to look when it will not. On a modern PC the sequence is: **firmware** (UEFI, or legacy BIOS) initialises hardware and finds a boot entry; a **bootloader** (GRUB or systemd-boot) loads the **kernel** and an **initramfs** (a tiny temporary root filesystem holding the drivers needed to find the real one); the kernel mounts the real root filesystem and starts **PID 1**, usually systemd, which brings up services in dependency order until the system reaches its **target** (for example `multi-user.target` or `graphical.target`).

Each stage has its own failure signature. Nothing displayed: firmware or hardware. A bootloader prompt: missing or broken boot configuration. Kernel panic or "cannot mount root": missing driver in the initramfs or wrong root device. A boot that hangs on a service: read `journalctl -b` and `systemd-analyze blame`. Rescue by booting a live USB, mounting the broken system, and using `chroot` to repair it from inside.

**Kernel modules** are drivers loaded on demand. `lsmod` lists them, `modinfo name` describes one, and `dmesg` shows kernel messages, including hardware detection and driver errors.

For **performance triage**, use the USE method: for each resource (CPU, memory, disk, network) check **Utilisation**, **Saturation** and **Errors**. Tools: `uptime` (load average), `top`/`htop`, `free -h`, `vmstat 1`, `iostat -x 1` (from sysstat), `ss -s`. High load with idle CPU often means processes waiting on disk or network, not computing.

## Worked example

A server feels slow. `uptime` shows load 12 on a 4-core machine. `top` shows CPU mostly idle but many processes in state D (uninterruptible I/O wait). `iostat -x 1` shows the disk at 100% utilisation with a long queue. The bottleneck is storage, not CPU, so adding CPU would have wasted money. Finding the process generating the I/O (for example with `iotop`) gives the actual fix.

## Going deeper: boot repair and tracing a misbehaving program

Boot parameters are edited at the bootloader prompt (press `e` in GRUB) for one boot only; permanent settings live in `/etc/default/grub` and are applied with `grub-mkconfig` (or the distribution's wrapper). To reach a repair shell, add `systemd.unit=rescue.target` or `emergency.target` to the kernel line. Read kernel messages with timestamps using `dmesg -T` or `journalctl -k`.

When one program misbehaves, trace it. `strace -f -e trace=file command` shows which files and calls it touches, which quickly reveals missing config files or permission errors. `lsof -p PID` lists its open files and sockets, and `lsof -i :80` shows who is using a port. For memory, `ps -o pid,rss,cmd --sort=-rss | head` shows who holds the most, and `vmstat 1` shows whether the system is swapping or waiting on I/O.

A good habit is to capture evidence before you restart anything: `journalctl -u service -n 200 > evidence.txt`, `ss -tulpn > listeners.txt`, `ps auxf > procs.txt`. Restarting fixes the symptom and erases the clues; saving first lets you do both.

## Practice

1. Run `systemd-analyze blame | head` and identify the slowest boot step.
2. List loaded kernel modules and read `modinfo` for one you do not recognise.
3. Describe, step by step, how you would recover a system that drops to an initramfs prompt after a disk change.

## Common mistake

Treating load average as CPU use. Load counts processes that are running or waiting, including waiting on disk. Always pair it with CPU, memory and I/O numbers before deciding what is slow.
