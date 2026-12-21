---
{
  "id": 8,
  "title": "Room dashboard 1: storage and SD card health",
  "tier": "Pro",
  "format": "cards",
  "hook": "Keep a Pi's microSD card healthy before it collects sensor logs around the clock.",
  "references": [
    "S06",
    "S97",
    "S99",
    "S415",
    "S418"
  ],
  "quiz": [
    {
      "question": "Why do microSD cards wear out faster on an unattended Pi running chatty services?",
      "options": [
        "Flash cells have a finite number of write/erase cycles, and constant logs or swap exhaust them",
        "Reading files once a minute erases the boot partition",
        "SSH connections overheat the card slot",
        "MicroSD cards automatically expire after 30 days"
      ],
      "answer": 0,
      "explanation": "MicroSD flash memory has limited write endurance; heavy logging, swap and frequent small writes speed up wear."
    },
    {
      "type": "multi",
      "question": "Which two habits help protect a Raspberry Pi's microSD card from corruption and early wear?",
      "options": [
        "Shut down cleanly with sudo shutdown -h now before unplugging power",
        "Cap systemd journal size and reduce unnecessary disk writes",
        "Pull the power plug while services are writing logs",
        "Fill the root partition to 99% to prevent fragmentation"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Clean shutdowns flush pending writes safely, and capping journald or log writes reduces flash wear and prevents full disks."
    },
    {
      "type": "order",
      "question": "Put these storage health checks in a sensible troubleshooting order when a service fails to write.",
      "items": [
        "Run df -h to see if the root filesystem is full",
        "Run lsblk and mount to confirm partitions are mounted read-write",
        "Inspect journalctl -p warning -b for I/O or disk-full errors",
        "Free space or cap logs, then restart the affected service"
      ],
      "explanation": "Check free space first, confirm mount state (read-only vs read-write), read kernel/journal warnings, then remediate."
    },
    {
      "type": "typed",
      "question": "Which Linux command shows human-readable free and used disk space on mounted filesystems (two-word command with flag)?",
      "answer": [
        "df -h"
      ],
      "explanation": "df -h prints filesystem disk space usage in human-readable units (MB/GB)."
    },
    {
      "question": "A Pi's root filesystem remounts read-only (`ro`) after a sudden power loss. What is the safest next step?",
      "options": [
        "Stop writing, copy off critical configs if readable, and inspect or replace the card after a clean shutdown",
        "Ignore it because read-only mode makes databases faster",
        "Unplug and replug the power cable ten times until it clears",
        "Delete /etc to free space"
      ],
      "answer": 0,
      "explanation": "Linux remounts a damaged filesystem read-only to prevent further corruption; preserve what you can and inspect or replace the card."
    }
  ]
}
---

## Prepare storage before collecting sensor data

This is **Part 2** of the cross-track project: your Raspberry Pi receives readings from the ESP32 room sensor (Part 1) and prepares them for a local dashboard. Before storing anything, keep the microSD card healthy.

**You'll learn** why SD cards wear out, how to inspect space and mounts, and how to shut down safely. Evidence: **simulated / desk-checked** command output, not run on physical Pi hardware.

## Try it first: read simulated storage checks

Step through four commands from a healthy Pi before you install the broker.

::: {.vblock data-type="steps" data-id="pi8-c2s"}
1. `df -h /` → `/dev/mmcblk0p2  29G  4.1G  24G  15% /`
2. `lsblk -f` → shows `bootfs` (vfat) and `rootfs` (ext4)
3. `mount | grep ' on / '` → `... (rw,noatime)`
4. `journalctl --disk-usage` → `Archived and active journals take up 48.0M`

```json
{"steps": [
  {"title": "1. Free space (df -h)", "detail": "15% used leaves plenty of headroom. A root disk above 90% risks sudden service failures.", "check": "Check df -h before adding any logging service."},
  {"title": "2. Partitions (lsblk -f)", "detail": "Shows the microSD device (mmcblk0) and its boot and root partitions.", "check": "Useful for spotting an extra USB drive or SSD later."},
  {"title": "3. Mount flags (mount)", "detail": "rw means read-write and noatime avoids writing access timestamps on every file read.", "fail": "If you ever see ro on /, the kernel detected filesystem trouble."},
  {"title": "4. Journal size", "detail": "journalctl --disk-usage shows how much space systemd logs consume.", "check": "Cap journal size with SystemMaxUse=100M in /etc/systemd/journald.conf."}
]}
```
:::

## Read the numbers that warn you early

Three numbers tell you most of what you need to know about Pi storage health:

| Check | Healthy sign | Warning sign |
|---|---|---|
| `df -h /` | Under 80% used | Above 90% used |
| `mount` on `/` | `rw,noatime` | `ro` (read-only) |
| `journalctl --disk-usage` | Capped (e.g. under 100M) | Growing unbounded |

Run these checks once a week or from a lightweight health timer so a full card never surprises you mid-project.

**Takeaway:** Catching a filling disk early is far easier than recovering a full one.

## Why microSD cards wear out

Flash memory cells survive only a finite number of write and erase cycles. Constant debug logging, swap files, and sudden power cuts wear a card down fast.

::: {.vblock data-type="compare" data-id="pi8-c3c"}
Compare two storage habits on an always-on Pi.

```json
{"items": [
  {"title": "Unbounded writes + power yank", "summary": "High wear and corruption risk.", "pros": ["Zero setup"], "cons": ["Debug logs fill /var/log", "Cutting power mid-write corrupts ext4", "Card fails without warning"]},
  {"title": "Capped logs + clean shutdown", "summary": "Predictable, long-lived SD card.", "pros": ["SystemMaxUse caps journald", "tmpfs or light logging cuts writes", "sudo shutdown -h now flushes buffers"], "cons": ["Takes five minutes to configure"]}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="pi8-c3q"}
Which setting in `/etc/systemd/journald.conf` keeps systemd logs from filling the microSD card?

- `SystemMaxUse=100M`
- `PasswordAuthentication=yes`
- `EnableSwap=16G`

```json
{"answer": 0, "why": "SystemMaxUse caps total disk space used by persistent journald logs."}
```
:::

## Safe shutdowns and read-only faults

Always run `sudo shutdown -h now` (or `sudo poweroff`) and wait for the activity LED to stop before unplugging power.

::: {.vblock data-type="fault-finder" data-id="pi8-c4f"}
Symptom: After a breaker tripped, the Pi boots but `touch /tmp/test` and service writes fail with "Read-only file system".

```json
{
  "symptom": "Filesystem reports 'Read-only file system' after sudden power loss.",
  "faults": [
    "Linux remounted the damaged ext4 partition read-only to stop further corruption",
    "The Wi-Fi password expired",
    "Mosquitto is using port 1883"
  ],
  "answer": 0,
  "fix": "Copy any readable configs off the Pi, shut down cleanly, check or replace the microSD card, and restore from backup."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi8-c4q"}
What should you run before unplugging power from a running Raspberry Pi?

- `sudo shutdown -h now` and wait for the board to halt
- `rm -rf /var/log`
- Nothing—unplugging immediately is identical

```json
{"answer": 0, "why": "Shutting down cleanly stops services and flushes cached writes to the card."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Read the simulated `df -h`, `lsblk`, and `journalctl` outputs above and practice the fault drill on your phone.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W, the **official rated power supply**, and a high-endurance microSD card. Shut down cleanly before cutting power, keep GPIO at **3.3 V** only, and keep the Pi on your **local network only**.

## Common mistake

Unplugging a Pi like a lamp. Sudden power loss mid-write is the fastest way to corrupt an SD card. Always run a clean shutdown first, and keep backups off the card.
