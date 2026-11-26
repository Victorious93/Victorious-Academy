---
{
  "id": 6,
  "title": "Operating systems and support tools",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which command repairs protected Windows system files?",
      "options": [
        "ping",
        "diskpart",
        "sfc /scannow"
      ],
      "answer": 2,
      "explanation": "System File Checker scans and repairs protected files."
    },
    {
      "question": "Which file system supports files larger than 4 GB and is common on removable media?",
      "options": [
        "exFAT",
        "FAT32",
        "ISO9660"
      ],
      "answer": 0,
      "explanation": "exFAT removes the FAT32 4 GB limit."
    },
    {
      "question": "Which tool shows system and application logs in Windows?",
      "options": [
        "Device Manager",
        "Event Viewer",
        "Notepad"
      ],
      "answer": 1,
      "explanation": "Event Viewer collects system, application and security events."
    },
    {
      "question": "What does gpupdate /force do?",
      "options": [
        "Updates drivers",
        "Formats the disk",
        "Reapplies group policy immediately"
      ],
      "answer": 2,
      "explanation": "It refreshes both computer and user policy."
    },
    {
      "question": "Which partition scheme is required to boot UEFI from drives larger than 2 TB?",
      "options": [
        "GPT",
        "MBR",
        "FAT"
      ],
      "answer": 0,
      "explanation": "GPT supports large disks and UEFI booting."
    },
    {
      "question": "Which Windows edition adds BitLocker and domain join?",
      "options": [
        "Home",
        "Pro",
        "S mode"
      ],
      "answer": 1,
      "explanation": "Pro includes the business features that Home lacks."
    },
    {
      "question": "When share and NTFS permissions both apply over the network, which result wins?",
      "options": [
        "The most permissive",
        "The first created",
        "The most restrictive"
      ],
      "answer": 2,
      "explanation": "The effective permission is the more restrictive of the two."
    }
  ]
}
---

## In plain words

Operating-system tools are your stethoscope and thermometer. Learn which instrument tells you about the heart, which about the lungs, and never run surgery on the registry without a backup.

## Learn

A support technician moves between **Windows**, **macOS** and **Linux**. For exams and for real work, know the file systems and the troubleshooting tools.

**File systems:** NTFS (Windows, permissions and journaling), FAT32 (broad compatibility, 4 GB file limit), exFAT (large files, removable media), ext4 (Linux), APFS (macOS).

**Windows tools:** Task Manager (processes, performance, startup), Event Viewer (logs), Device Manager (drivers), Disk Management (partitions), Services, System Configuration (`msconfig`), Resource Monitor, Registry Editor (back up before changing), and Settings or Control Panel for most configuration.

**Windows command line:** `ipconfig /all`, `ping`, `tracert`, `nslookup`, `netstat`, `sfc /scannow` (repairs protected system files), `chkdsk` (checks a disk), `gpupdate /force` (refreshes group policy), `diskpart`, `robocopy`, `net use`, and `shutdown`. Know what each does and when to use it.

**Linux and macOS basics:** `ls`, `cd`, `pwd`, `cp`, `mv`, `rm`, `chmod`, `chown`, `grep`, `sudo`, `ps`, `top`, `df`, `ip`, `man`. See the [Linux track](#track/linux/1) for depth.

Know the **installation and upgrade** paths too: clean install versus in-place upgrade, boot methods (USB, network), partition schemes (MBR versus GPT) and recovery options, including safe mode and system restore.

## Worked example

A PC boots slowly. Open Task Manager's Startup tab, sort by impact, disable an unneeded entry, reboot and compare. Then check Event Viewer for repeated errors at boot. Finish with `sfc /scannow` if system file corruption is suspected. You have moved from symptom to evidence to a change you can measure.

## Going further: a tool for every symptom

Practise matching symptom to tool until it is automatic. **Slow performance:** Task Manager (what is using CPU, memory, disk?), then Resource Monitor for detail. **Cannot connect:** `ipconfig /all`, then `ping` the gateway, then `nslookup` a name. **Program crashes:** Event Viewer's Application log, then a repair or reinstall. **Disk errors or odd file behaviour:** `chkdsk` and the drive's SMART health. **Windows misbehaves after an update:** Settings update history to uninstall, or a restore point. **Cannot sign in:** safe mode, a different admin account, or password reset using the documented process.

On Linux and macOS the same logic holds with different names: `top` or Activity Monitor for performance, `ip` or Network settings for connectivity, system logs (`journalctl` or Console) for crashes, and disk utilities for storage. The exam rewards knowing *which tool answers which question*, and so does the job. Build a one-page cheat sheet of symptom, first tool and what a bad result looks like, and keep adding to it from every real ticket you solve.

## Going deeper: editions, partitions and permissions

Windows **editions** differ in features that the exam likes: **Pro** adds BitLocker, domain join, Remote Desktop hosting and Group Policy, which **Home** lacks. A **32-bit** operating system can address about 4 GB of RAM, while **64-bit** supports far more and is required for modern software. **MBR** partitioning supports disks up to 2 TB and four primary partitions, while **GPT** supports huge disks, many partitions and UEFI booting.

On NTFS there are two layers of sharing control. **Share permissions** apply over the network, **NTFS permissions** apply locally and over the network, and when both exist, the **most restrictive** effective result wins. Use groups, not individual users, for permissions. Account types are **Administrator**, **Standard user** and **Guest**, with **UAC** prompting before elevation.

On **macOS**, know **Time Machine** (backups), **Spotlight** (search), **Keychain** (stored passwords), **Finder**, and **Disk Utility**. On Linux, know basic navigation and `sudo`. Upgrade choices: an **in-place upgrade** keeps files and apps, a **clean install** gives a fresh start, and before either you must back up data and check compatibility and drivers.

## Practice

1. Match six Windows command-line tools to a one-line purpose.
2. Explain when you would choose exFAT over FAT32 or NTFS.
3. List what each of the Windows Settings areas controls: System, Devices, Network, Accounts, Privacy.

## Common mistake

Editing the registry without a backup or restore point. A wrong change can prevent Windows from starting.
