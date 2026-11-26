---
{
  "id": 7,
  "title": "Pro deployments: power loss, watchdogs and fleets",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does a hardware watchdog do?",
      "options": [
        "Resets the board if software stops kicking the timer",
        "Speeds up the CPU",
        "Encrypts storage"
      ],
      "answer": 0,
      "explanation": "It recovers a system that has hung."
    },
    {
      "question": "Why use a read-only root filesystem on an unattended Pi?",
      "options": [
        "It makes Wi-Fi faster",
        "It resists corruption from sudden power loss",
        "It removes the need for updates"
      ],
      "answer": 1,
      "explanation": "No ordinary writes means little to corrupt when power drops."
    },
    {
      "question": "What is a golden image?",
      "options": [
        "A photo of the Pi",
        "A backup of the router",
        "A known-good prepared system image used to provision devices consistently"
      ],
      "answer": 2,
      "explanation": "It makes new devices identical and rebuildable."
    },
    {
      "question": "Why use unique credentials per device?",
      "options": [
        "A single compromise does not expose the whole fleet",
        "It is shorter to type",
        "It reduces storage"
      ],
      "answer": 0,
      "explanation": "Shared secrets turn one breach into many."
    },
    {
      "question": "What is the safest way to manage a remote fleet?",
      "options": [
        "Open SSH to the internet on every device",
        "Over a VPN with staged updates and rollback",
        "Never update"
      ],
      "answer": 1,
      "explanation": "Controlled access and staged rollout limit risk."
    },
    {
      "question": "What is the point of a UPS HAT?",
      "options": [
        "Add Wi-Fi",
        "Increase GPIO pins",
        "Allow a graceful shutdown during a power loss"
      ],
      "answer": 2,
      "explanation": "A clean shutdown prevents filesystem corruption."
    }
  ]
}
---

## In plain words

A Pi that must run for years is like a lighthouse: it has to cope with power cuts and storms alone, and recover by itself without anyone climbing the stairs.

## Learn

A Pi on a desk is a hobby; a Pi that must run unattended for years is an engineering project. The enemies are **power loss**, **storage corruption**, **hangs** and **drift**, and each has a standard defence.

**Power.** Sudden power cuts corrupt writable filesystems. Use a quality supply, add a **UPS HAT** or small battery for graceful shutdown where outages are likely, and design for the supply's inrush and peak current when peripherals start.

**Storage.** Make the root filesystem **read-only** (or use an overlay so changes live in RAM) and keep a small separate writable partition for the data that must persist. Use an SSD or high-endurance card for write-heavy work, and consider an external log collector.

**Hangs.** The SoC includes a hardware **watchdog**: a timer that resets the board unless software keeps "kicking" it. Enable it through systemd (`RuntimeWatchdogSec=`) so a frozen system recovers by itself. Pair it with service-level checks (`Restart=on-failure`, health scripts) and remote monitoring that alerts you if the device goes quiet.

**Drift and scale.** Configuration should come from code, not hand edits. Use scripts or a tool such as Ansible to provision devices identically, build a **golden image** you can write to new cards, and keep a record of which version each device runs. Plan **updates** with a staged rollout and a rollback, remote access through a VPN rather than open ports, and unique credentials per device, never a shared one. Finally, document the **recovery path**: how a person with no expertise replaces a failed unit in ten minutes.

## Worked example

Design a remote weather and camera node on a roof: read-only root with a data partition, UPS HAT for clean shutdown, watchdog enabled, a systemd unit for the collector, a WireGuard tunnel for management, health pings every five minutes to a monitor, and a spare pre-written card in a drawer. Estimate yearly failure points and what each recovery step costs.

## Going deeper: update and rollback strategy

Plan updates like a release. Keep **two** copies of your system image: the current version and the last known good. Apply an update to one test unit first, run a short acceptance checklist (boots, joins the network, collectors running, health endpoint answering), and only then update the rest. Keep configuration in version control and apply it with a script so every device is identical. For devices you cannot reach, a **dual-partition** layout or a recovery card on site lets a non-expert swap in a good system. Record the version of each device in a simple inventory so you always know what is running where.

## Practice

1. List five failure modes for a remote Pi and the control for each.
2. Write the provisioning steps as a script rather than from memory.
3. Define how you would roll back a bad update on a device you cannot physically reach.

## Common mistake

Designing for the first day. Reliability is about month eighteen, when the card is worn, the supply has sagged and nobody remembers the setup.
