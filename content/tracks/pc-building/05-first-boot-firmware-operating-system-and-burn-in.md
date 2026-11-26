---
{
  "id": 5,
  "title": "First boot, firmware, operating system and burn-in",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does POST stand for?",
      "options": [
        "Primary operating system tool",
        "Power-on self-test",
        "Processor output signal test"
      ],
      "answer": 1,
      "explanation": "The firmware checks core hardware at startup."
    },
    {
      "question": "Why verify the OS image checksum?",
      "options": [
        "To speed up installation",
        "To rename the file",
        "To confirm the download is intact and authentic"
      ],
      "answer": 2,
      "explanation": "A checksum detects corruption or tampering."
    },
    {
      "question": "What does enabling XMP or EXPO do?",
      "options": [
        "Runs RAM at its rated speed",
        "Overclocks the GPU",
        "Installs drivers"
      ],
      "answer": 0,
      "explanation": "Memory profiles apply the speeds and timings the kit is rated for."
    },
    {
      "question": "Why run a burn-in test?",
      "options": [
        "To install updates",
        "To expose faults that appear under sustained load",
        "To reduce heat"
      ],
      "answer": 1,
      "explanation": "Stress tests reveal weak RAM, cooling or power delivery."
    },
    {
      "question": "What key combination commonly enters the firmware setup?",
      "options": [
        "Ctrl+Alt+Del after boot",
        "Alt+F4",
        "Delete or F2 during boot"
      ],
      "answer": 2,
      "explanation": "The exact key depends on the board; check the manual."
    },
    {
      "question": "How can you check that RAM runs at its rated speed on Linux?",
      "options": [
        "sudo dmidecode -t memory",
        "ls /dev",
        "uname -r"
      ],
      "answer": 0,
      "explanation": "dmidecode reports configured memory speed."
    },
    {
      "question": "What does a CPU that throttles within minutes suggest?",
      "options": [
        "A good build",
        "A cooler mounting or cooling problem",
        "A bad monitor"
      ],
      "answer": 1,
      "explanation": "Rapid thermal limits indicate poor heat transfer."
    }
  ]
}
---

## In plain words

First boot is the moment the engine turns over. A burn-in is a long test drive, and finding a fault now costs nothing compared with finding it in the middle of an important job.

## Learn

The first power-on sequence has a name: **POST** (power-on self-test). The firmware (**UEFI**, still often called the BIOS) checks the CPU, RAM and basic hardware, then looks for a boot device. If POST passes you will see the firmware logo or setup screen. Enter setup (usually Delete or F2 at boot) and verify four things: the **CPU and RAM amounts** are correct, the **boot mode** is UEFI, the **SSD is detected**, and the **RAM profile** (XMP or EXPO) is enabled if you bought faster-than-default memory.

Create installation media on another computer: download the OS image from the vendor, check its **checksum** or signature, and write it to a USB drive with the vendor's tool. Boot from it using the boot menu (often F11 or F12) and install. For Linux, many distributions let you try a live session first; use that to verify hardware before committing.

After installation: install **all updates**, then **drivers** (GPU and chipset where needed), then run a **burn-in** to expose faults: a memory test (MemTest86 or the OS equivalent) overnight, a CPU stress test, a GPU stress test, and a disk SMART check. Watch **temperatures** during the load; idle should be modest and load should settle below the vendor's maximum (look up your CPU's limit). Fix problems now, while the return window is open.

## Worked example

You boot, install Linux, and run a stress tool for 30 minutes while watching sensors. The CPU reaches its maximum temperature in two minutes and throttles. You reseat the cooler, replace paste, and the problem disappears. The burn-in turned a future crash into a fixed mount.

## Going deeper: verification and stability

After your first boot, confirm that the system sees what you installed: in the firmware setup and again in the operating system (Task Manager on Windows, `lscpu` and `free -h` and `lsblk` on Linux). Check that the RAM is actually running at its rated speed (`sudo dmidecode -t memory` on Linux) rather than a slow default. Update the BIOS only if there is a reason, and never interrupt an update; use a stable power source.

For stability, run a **memory test** such as MemTest86 for at least one full pass, then a combined CPU stress test for 30 minutes while watching temperatures, then a GPU load test. Temperatures vary by chip, but a CPU hitting its throttle limit within minutes signals a mounting or cooling problem, while a stable plateau well below the limit is healthy. Set **fan curves** for quiet idle and a steady ramp under load. Keep screenshots or notes of the idle and load temperatures; they are your baseline when something changes in a year.

## Practice

1. Find how to enter the firmware setup and boot menu on your board's manual.
2. Verify a downloaded ISO's checksum.
3. Record idle and load temperatures in your build log.

## Common mistake

Skipping the burn-in because the machine boots. Intermittent faults (RAM, power, heat) often appear only under sustained load.
