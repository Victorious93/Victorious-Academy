---
{
  "id": 2,
  "title": "VMs vs containers",
  "tier": "Beginner",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S424",
    "S427",
    "S432"
  ],
  "quiz": [
    {
      "question": "What is the key architectural difference between a virtual machine and a container?",
      "options": [
        "A VM runs its own guest OS kernel; a container shares the host OS kernel",
        "A container requires two physical CPUs; a VM uses one",
        "A VM cannot access a network; a container always requires public internet"
      ],
      "answer": 0,
      "explanation": "VMs emulate hardware and boot a full guest OS kernel, while containers isolate processes on top of the host's Linux kernel."
    },
    {
      "question": "When is a full virtual machine usually the better choice over a container?",
      "options": [
        "When you want a 20 MB web service to start in under a second",
        "When you need a different OS kernel or stronger OS-level isolation",
        "When you only want to run a single Python script"
      ],
      "answer": 1,
      "explanation": "VMs shine when you need a separate kernel (like Windows on Linux or a dedicated firewall OS) or stronger isolation."
    },
    {
      "question": "Which two traits describe Linux containers?",
      "type": "multi",
      "options": [
        "Fast startup and low RAM overhead",
        "Share the host Linux kernel via namespaces and cgroups",
        "Boot a separate BIOS and guest kernel every time",
        "Immune to all host kernel bugs"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Containers share the host kernel using Linux namespaces and cgroups, making them fast and lightweight—but they still depend on host kernel security."
    },
    {
      "question": "What Linux kernel feature isolates what a container can see (like its own PID list and network interfaces)?",
      "type": "typed",
      "answer": [
        "namespaces",
        "namespace",
        "linux namespaces"
      ],
      "explanation": "Linux namespaces isolate views of PIDs, mounts, networks, and users, while cgroups limit CPU and memory."
    },
    {
      "question": "Which layered pattern is common in a Proxmox VE homelab?",
      "options": [
        "Install Docker on a router's bootloader",
        "Run Proxmox inside a browser tab",
        "Run a clean Linux VM on Proxmox, then run your Docker containers inside that VM"
      ],
      "answer": 2,
      "explanation": "Many homelab builders run a dedicated Linux VM on Proxmox VE and host their Docker containers inside it for easy VM snapshots plus fast container updates."
    }
  ]
}
---

## Two ways to split one computer

One spare PC can safely run five separate services without tangling their files, libraries, or system packages. The two main isolation tools in a homelab are **virtual machines (VMs)** and **containers**, and knowing when to pick each saves hours of frustration.

**You'll learn** how VMs and containers differ under the hood so you pick the right one for each job. Evidence: **simulated** with bundled architecture comparisons, not verified on physical homelab hardware.

## Predict first: which starts faster?

Before looking at the table, think about what has to boot before your web dashboard can answer its first HTTP request on the LAN.

::: {.vblock data-type="predict" data-id="hl2-c2"}
You start a fresh Linux VM and a fresh nginx container on the same host. Which is ready first?

- The VM, because it skips the kernel
- The container, because it reuses the host's already-running kernel
- Both take the exact same time

```json
{
  "prompt": "You start a fresh Linux VM and a fresh nginx container on the same host. Which is ready first?",
  "options": [
    "The VM, because it skips the kernel",
    "The container, because it reuses the host's already-running kernel",
    "Both take the exact same time"
  ],
  "answer": 1,
  "why": "A VM boots a full guest kernel and OS services (tens of seconds). A container starts a single isolated process on the host kernel in under a second."
}
```
:::

## Compare VMs and containers side by side

A **hypervisor** like QEMU/KVM (used by Proxmox VE) gives each VM virtual hardware and its own guest OS kernel. A **container engine** like Docker isolates processes on the host Linux kernel using **namespaces** (what a process can see) and **cgroups** (how much CPU and RAM it can use).

::: {.vblock data-type="compare" data-id="hl2-c3"}
Compare Virtual Machine (separate guest kernel, 10-45s startup, 512 MB-2 GB+ RAM) vs Container (shared host Linux kernel, <1s startup, 10-150 MB RAM).

```json
{
  "items": [
    {
      "name": "Virtual Machine (VM)",
      "summary": "Virtualizes hardware so each guest runs its own full OS and kernel.",
      "specs": {
        "Kernel": "Separate guest kernel",
        "Startup": "10–45 seconds",
        "RAM overhead": "512 MB–2 GB+ per VM"
      },
      "bestFor": "Different OSes, lab sandboxes, or strong isolation boundaries"
    },
    {
      "name": "Container (Docker)",
      "summary": "Packages an app and its libraries as an isolated process on the host kernel.",
      "specs": {
        "Kernel": "Shared host Linux kernel",
        "Startup": "< 1 second",
        "RAM overhead": "10–150 MB typical"
      },
      "bestFor": "Small web dashboards, MQTT brokers, DNS, and monitoring stacks"
    }
  ]
}
```
:::

## Walk through the isolation layers

You do not have to choose only one forever. Many homelabs combine both layers: a hypervisor manages one or two clean Linux VMs with full-disk snapshots, while Docker runs lightweight services inside a VM so upgrades stay fast and reversible.

::: {.vblock data-type="steps" data-id="hl2-c4"}
Steps: 1. Physical host -> 2. VM path (KVM/QEMU hypervisor) -> 3. Container path (host kernel namespaces/cgroups) -> 4. Combined pattern (Docker inside a Proxmox Linux VM).

```json
{
  "steps": [
    {
      "title": "Physical host",
      "detail": "One spare PC or Raspberry Pi provides CPU, RAM, disk, and LAN NIC."
    },
    {
      "title": "VM path (Hypervisor)",
      "detail": "KVM/QEMU creates virtual hardware; the guest boots its own kernel and OS."
    },
    {
      "title": "Container path (Host kernel)",
      "detail": "The host Linux kernel applies namespaces and cgroups directly to the app process."
    },
    {
      "title": "Combined pattern",
      "detail": "Run one Linux VM on Proxmox for clean snapshots, then run small Docker containers inside it."
    }
  ]
}
```
:::

## Quick check: pick the right tool

When RAM is tight—like on a 4 GB Raspberry Pi—matching the workload to the lightest safe isolation layer keeps the host responsive.

::: {.vblock data-type="microcheck" data-id="hl2-c5"}
You want to run an MQTT broker, a metrics collector, and a small dashboard on a 4 GB Raspberry Pi. What fits best?

```json
{
  "type": "single",
  "question": "You want to run an MQTT broker, a metrics collector, and a small dashboard on a 4 GB Raspberry Pi. What fits best?",
  "options": [
    "Three separate full desktop VMs",
    "Three lightweight Linux containers",
    "Installing every package directly into /root with no isolation"
  ],
  "answer": 1,
  "explanation": "Three containers share the Pi's Linux kernel and easily fit in 4 GB of RAM."
}
```
:::

## Quick check: security boundary

Because containers share the host kernel, Docker Engine security guidance stresses keeping the host patched and avoiding extra capabilities unless truly required.

::: {.vblock data-type="microcheck" data-id="hl2-c6"}
Because containers share the host kernel, what security practice from Docker Engine docs still matters?

```json
{
  "type": "single",
  "question": "Because containers share the host kernel, what security practice from Docker Engine docs still matters?",
  "options": [
    "Keep the host kernel updated and avoid running untrusted containers with --privileged",
    "Disable all host firewall rules",
    "Give every container access to the host's /dev directory"
  ],
  "answer": 0,
  "explanation": "Shared-kernel isolation relies on a patched host kernel and least-privilege container settings—never --privileged by default."
}
```
:::

## Common mistake

Assuming a container is a complete security sandbox like a hardware-isolated VM. Containers separate files and processes cleanly, but a `--privileged` container or an unpatched host kernel weakens that boundary. Keep services LAN-only, least-privilege, and protected with strong unique passwords.

**If you want real hardware (optional):** try Proxmox VE on a spare x86 PC or QEMU on a laptop. No extra hardware is needed to finish this lesson offline.
