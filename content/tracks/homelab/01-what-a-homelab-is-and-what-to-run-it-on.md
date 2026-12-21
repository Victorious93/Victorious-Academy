---
{
  "id": 1,
  "title": "What a homelab is and what to run it on",
  "tier": "Beginner",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S427",
    "S432",
    "S433"
  ],
  "quiz": [
    {
      "question": "What is the main purpose of a beginner homelab?",
      "options": [
        "Hosting public commercial websites from your home router",
        "Running private local services safely on your own LAN to learn and automate",
        "Replacing your ISP's backbone switches"
      ],
      "answer": 1,
      "explanation": "A homelab runs private services on your own local network for learning, dashboards, and automation—not public internet hosting."
    },
    {
      "question": "Which hardware option uses the least wall power while still running small always-on services?",
      "options": [
        "A Raspberry Pi or tiny low-wattage single-board computer",
        "A dual-GPU gaming desktop running at full load",
        "A retired rack server with twin 750 W power supplies"
      ],
      "answer": 0,
      "explanation": "A Raspberry Pi or low-power mini PC draws only a few watts, making 24/7 operation quiet and inexpensive."
    },
    {
      "question": "Which two safety rules apply to every homelab lesson in this track?",
      "type": "multi",
      "options": [
        "Keep services off the public internet",
        "Use strong unique passwords and synthetic sample data",
        "Forward port 80 and port 22 directly to your router's WAN IP",
        "Reuse your email password on every local dashboard"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Always keep lab services LAN-only, protect them with strong unique passwords, and use synthetic data for practice."
    },
    {
      "question": "If you have zero spare hardware today, how can you still practice homelab workflows on your existing computer?",
      "type": "typed",
      "answer": [
        "vm",
        "a vm",
        "virtual machine",
        "a virtual machine"
      ],
      "explanation": "A virtual machine (VM) lets you practice Linux services and recovery safely on your existing computer with zero extra hardware."
    },
    {
      "question": "Place these steps in order before turning on a new homelab host.",
      "type": "order",
      "items": [
        "Pick the first small service you actually want to run",
        "Choose hardware (Pi, spare PC, or VM) that fits its RAM and storage",
        "Confirm the host stays LAN-only with strong unique passwords",
        "Record power draw and baseline uptime before adding more services"
      ],
      "explanation": "Start from the workload, size the host to match, lock down LAN-only access and passwords, then measure a baseline."
    }
  ]
}
---

## Start small on your own LAN

A **homelab** is a private computer on your home network where you run services you control—like a room-sensor dashboard, local DNS, or a home-automation hub such as Home Assistant. Running them locally teaches real Linux and networking skills without cloud bills.

**You'll learn** to compare a spare PC, a Raspberry Pi, and a virtual machine (VM) so you pick the right host for your first service. Evidence: **simulated** with bundled power and resource specs, not verified on physical homelab hardware.

## Predict first: what usually breaks a first homelab?

::: {.vblock data-type="predict" data-id="hl1-c2"}
A beginner buys a noisy used rack server for one tiny dashboard. What problem hits first?

- The server cannot run Linux
- Noise, heat, and 24/7 electricity cost make them turn it off
- Dashboards refuse to run on x86 CPUs

```json
{
  "prompt": "A beginner buys a noisy used rack server for one tiny dashboard. What hits first?",
  "options": [
    "The server cannot run Linux",
    "Noise, heat, and 24/7 electricity cost make them turn it off",
    "Dashboards refuse to run on x86 CPUs"
  ],
  "answer": 1,
  "why": "Idle power draw and fan noise kill more beginner homelabs than missing CPU cores. A quiet low-wattage host stays on."
}
```
:::

## Compare the three starter hosts

Every starter host trades off wall power, RAM headroom, and cost. Proxmox VE runs cleanly on an x86 spare PC or mini PC, QEMU runs local VMs on an existing laptop, and a Raspberry Pi handles lightweight always-on tasks quietly.

::: {.vblock data-type="compare" data-id="hl1-c3"}
Compare a Raspberry Pi (3-8 W, 2-8 GB RAM), a spare mini PC (8-25 W, 8-32 GB RAM), and a local QEMU VM (0 W extra, shared RAM).

```json
{
  "items": [
    {
      "name": "Raspberry Pi",
      "summary": "Silent, tiny, and draws roughly 3–8 W at idle.",
      "specs": {
        "Power": "3–8 W",
        "RAM": "2–8 GB",
        "Storage": "microSD or SSD"
      },
      "bestFor": "Always-on MQTT broker, local DNS, or small sensor dashboard"
    },
    {
      "name": "Spare PC / Mini PC",
      "summary": "Quiet x86 box with room for SSDs, multiple VMs, and containers.",
      "specs": {
        "Power": "8–25 W idle",
        "RAM": "8–32 GB",
        "Storage": "NVMe / SATA SSD"
      },
      "bestFor": "Running Proxmox VE, multiple containers, and Home Assistant"
    },
    {
      "name": "Local VM (QEMU)",
      "summary": "Zero extra hardware; runs inside your existing computer.",
      "specs": {
        "Power": "0 W extra",
        "RAM": "Shared with host",
        "Storage": "Virtual disk file"
      },
      "bestFor": "Testing configs, snapshots, and restore drills safely"
    }
  ]
}
```
:::

## Quick check: match the host to the job

::: {.vblock data-type="microcheck" data-id="hl1-c4"}
You want to practice Docker and backups tonight without buying anything. Which starter option fits best?

```json
{
  "type": "single",
  "question": "You want to practice Docker and backups tonight without buying anything. Which starter option fits best?",
  "options": [
    "A local VM on your existing computer",
    "A 2U enterprise rack server",
    "Opening your home router to the public internet"
  ],
  "answer": 0,
  "explanation": "A local VM costs nothing, supports snapshots, and lets you test safely on your own machine."
}
```
:::

## Safety rules before you plug anything in

Keep every homelab service **LAN-only**—never expose dashboards directly to the public internet. Protect every admin login with a **strong unique password**, and use **synthetic sample data** while learning so configuration mistakes never leak private records.

::: {.vblock data-type="checklist" data-id="hl1-c5"}
- Every service stays bound to the local network (no router port forwarding).
- Every admin account uses a strong, unique password.
- Sample logs and readings use synthetic data only.
- You know how to shut down and restart the host cleanly.
:::

## Quick check: spot the unsafe habit

::: {.vblock data-type="microcheck" data-id="hl1-c6"}
Which choice violates our homelab safety baseline?

```json
{
  "type": "single",
  "question": "Which choice violates our homelab safety baseline?",
  "options": [
    "Binding the dashboard to your private LAN IP only",
    "Port-forwarding your dashboard directly to your router's public IP",
    "Testing with synthetic temperature readings"
  ],
  "answer": 1,
  "explanation": "Port-forwarding exposes your lab directly to internet scanners. Keep services LAN-only and use a VPN later."
}
```
:::

## Plan your first workload before shopping

Write down the one small service you want running first—for example, the local dashboard that receives your ESP32 and Raspberry Pi room readings. Check how much RAM and storage it needs, then choose the quietest host that leaves at least 30% headroom for logs and backups.

## Common mistake

Buying expensive hardware before choosing one real service. Start with the workload—like the ESP32 and Raspberry Pi room dashboard—then pick the quietest, lowest-power host that fits it comfortably.

**If you want real hardware (optional):** any spare laptop, used mini PC, or Raspberry Pi works great. Everything in this track still runs 100% offline on your phone using bundled outputs.
