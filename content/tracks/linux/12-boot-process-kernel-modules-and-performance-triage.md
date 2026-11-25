---
{
  "id": 12,
  "title": "Boot process, kernel modules and performance triage",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the initramfs for?",
      "options": [
        "Storing user documents",
        "Replacing the bootloader",
        "A temporary early root filesystem holding drivers needed to find the real root"
      ],
      "answer": 2,
      "explanation": "The kernel uses it to load storage drivers and mount the real root filesystem."
    },
    {
      "question": "What normally runs as PID 1 on a modern distribution?",
      "options": [
        "systemd (or another init system)",
        "bash",
        "the browser"
      ],
      "answer": 0,
      "explanation": "PID 1 is the init process that starts and supervises all other services."
    },
    {
      "question": "High load average with an idle CPU most likely indicates what?",
      "options": [
        "A broken monitor",
        "Processes waiting on disk or network I/O",
        "Too little RAM only"
      ],
      "answer": 1,
      "explanation": "Load counts waiting tasks as well as running ones, so I/O saturation can produce high load with little CPU use."
    },
    {
      "question": "What does the USE method check for each resource?",
      "options": [
        "Users, Sessions and Events",
        "Uptime, Speed and Entropy",
        "Utilisation, Saturation and Errors"
      ],
      "answer": 2,
      "explanation": "USE gives a systematic checklist across CPU, memory, disk and network."
    },
    {
      "question": "How do you usually repair a system that will not boot using a live USB?",
      "options": [
        "Mount its filesystems and chroot into it",
        "Replace the CPU",
        "Delete /etc"
      ],
      "answer": 0,
      "explanation": "Chrooting into the installed system lets you run its own tools to repair it."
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

## Practice

1. Run `systemd-analyze blame | head` and identify the slowest boot step.
2. List loaded kernel modules and read `modinfo` for one you do not recognise.
3. Describe, step by step, how you would recover a system that drops to an initramfs prompt after a disk change.

## Common mistake

Treating load average as CPU use. Load counts processes that are running or waiting, including waiting on disk. Always pair it with CPU, memory and I/O numbers before deciding what is slow.
