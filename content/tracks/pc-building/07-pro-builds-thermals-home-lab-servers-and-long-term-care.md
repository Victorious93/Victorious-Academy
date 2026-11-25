---
{
  "id": 7,
  "title": "Pro builds: thermals, home-lab servers and long-term care",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why use ECC memory in a server?",
      "options": [
        "It detects and corrects single-bit memory errors",
        "It makes the CPU faster",
        "It is cheaper"
      ],
      "answer": 0,
      "explanation": "ECC protects data integrity in always-on systems."
    },
    {
      "question": "What does a UPS provide?",
      "options": [
        "More RAM",
        "Short-term power during outages and surge protection",
        "Faster internet"
      ],
      "answer": 1,
      "explanation": "It allows graceful shutdown and shields against power events."
    },
    {
      "question": "What is a benefit of a build log?",
      "options": [
        "It increases speed",
        "It replaces backups",
        "It tracks parts, firmware and baselines for future troubleshooting"
      ],
      "answer": 2,
      "explanation": "Records make maintenance and diagnosis easier."
    },
    {
      "question": "Why isolate a security lab on its own network?",
      "options": [
        "Vulnerable targets should not touch your normal devices",
        "It makes Wi-Fi faster",
        "It saves electricity"
      ],
      "answer": 0,
      "explanation": "Isolation limits the blast radius of deliberately weak systems."
    },
    {
      "question": "What does a ZFS or Btrfs checksum feature help with?",
      "options": [
        "Speeding up boot",
        "Detecting silent data corruption",
        "Cooling"
      ],
      "answer": 1,
      "explanation": "Checksums let the file system notice corrupted blocks."
    }
  ]
}
---

## In plain words

A well-kept machine is like a well-kept bike: dusted, oiled, logged and backed up. A home server deserves the care you would give a work system because someone depends on it.

## Learn

An experienced builder thinks beyond first boot. Four areas separate a one-time build from a machine you can rely on for years.

**Thermal tuning.** Cooling is about heat movement, not just fan count. Match fan curves to the case: quiet at idle, ramping smoothly on load. Check that the CPU stays below its throttling temperature during long tasks. Dust filters and a cleaning schedule every few months maintain performance. Replace thermal paste when temperatures creep up after years.

**Power and efficiency.** Efficiency matters for always-on machines. A home server that idles at 20 watts costs far less to run than one at 100 watts. Use efficient CPUs, a well-rated PSU sized for typical (not peak) load, and drive spin-down for HDDs. A small **UPS** protects against outages and surges, and a graceful shutdown signal protects the file system.

**Home-lab and server builds.** Prioritise reliability: **ECC memory** (if the CPU and board support it), a mirrored boot drive, a case with good drive cooling, and **out-of-band management** if available (IPMI or a similar remote console). Use a hypervisor such as Proxmox or KVM for virtual machines, and a file system with checksums (ZFS or Btrfs) for data you care about. For a security lab, isolate it on its own VLAN or physical network and keep vulnerable targets off your normal LAN.

**Lifecycle.** Keep a **build log**: parts, serial numbers, BIOS versions, cable routing photos, benchmark baselines. Update firmware sparingly and read release notes. Back up before changes and test restores. At end of life, wipe drives securely and recycle responsibly.

## Worked example

Plan a 4-bay home server: low-power CPU with ECC support, 32 GB ECC RAM, a mirrored pair of SSDs for the OS and VMs, four HDDs in a ZFS pool with redundancy, a UPS, and a weekly scrub schedule. Document the pool layout and the restore test you performed.

## Practice

1. Measure your PC's idle power with a plug-in meter and compute the yearly cost.
2. Create a build-log template with fields for firmware versions and baselines.
3. Write a quarterly maintenance checklist: dust, temperatures, SMART data, backups, updates.

## Common mistake

Treating a home server as a toy. If it holds data or services you depend on, give it the monitoring, backups and documentation you would give a work system.
