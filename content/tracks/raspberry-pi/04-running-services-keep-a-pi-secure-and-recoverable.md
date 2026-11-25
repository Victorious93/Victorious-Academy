---
{
  "id": 4,
  "title": "Running services: keep a Pi secure and recoverable",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Why does a microSD card wear out in a busy Pi?",
      "options": [
        "Limited write endurance and constant writes from logs, swap and databases",
        "Because of Wi-Fi",
        "Because of HDMI"
      ],
      "answer": 0,
      "explanation": "Flash cells endure a finite number of writes."
    },
    {
      "question": "What is a good way to reduce card wear?",
      "options": [
        "Add more services",
        "Boot from an SSD or reduce unnecessary writes",
        "Disable updates"
      ],
      "answer": 1,
      "explanation": "Fewer writes or better storage extends life."
    },
    {
      "question": "What makes a backup trustworthy?",
      "options": [
        "Having made it once",
        "Storing it on the same card",
        "Having tested restoring it"
      ],
      "answer": 2,
      "explanation": "Only a tested restore proves a backup works."
    },
    {
      "question": "Why run a service as its own unprivileged user?",
      "options": [
        "A compromise then has limited access",
        "It is required by systemd",
        "It speeds the CPU"
      ],
      "answer": 0,
      "explanation": "Least privilege limits the damage."
    },
    {
      "question": "Which command shows what a Pi is listening on?",
      "options": [
        "ls -l",
        "ss -tulpn",
        "uname -r"
      ],
      "answer": 1,
      "explanation": "It lists listening sockets with their processes."
    },
    {
      "question": "What should you do before disabling SSH password login?",
      "options": [
        "Delete the user",
        "Reboot twice",
        "Confirm key login works and keep a second session open"
      ],
      "answer": 2,
      "explanation": "This avoids locking yourself out."
    }
  ]
}
---

## In plain words

A service on a Pi is a small shop opening in your house. You give it its own staff badge, leave only the doors it needs unlocked, and keep a spare set of keys somewhere else.

## Learn

A Pi earns its keep running services: a file share, a DNS filter, a dashboard, a backup target. Each one follows the same lifecycle, and the habits come from the Linux track. Install from the package manager, run the service under its own **unprivileged user**, manage it with **systemd** (`systemctl enable --now name`, `journalctl -u name`), and expose only the ports you need through a firewall. Check what is listening with `ss -tulpn` before and after installing anything.

**SSH hardening** is the first job: use key authentication, disable password login once the key works (`PasswordAuthentication no` in `/etc/ssh/sshd_config`, tested with a second session open), and consider changing nothing else dramatic. Keep the Pi updated, or enable unattended security updates.

**Storage reality.** A microSD card has limited write endurance, and constant logging, swap and databases wear it out. Reduce wear: send logs to memory or a remote collector for chatty services, avoid heavy swap, choose a high-endurance card, or **boot from an SSD** on models that support it. **Back up** the configuration and data (not just the image): copy `/etc` customisations and service data to another machine with `rsync`, and periodically make a complete image of the card from another computer so you can restore in minutes. A backup you have never restored is a hope, so test one.

## Worked example

Add a small web dashboard. Install it, create a dedicated user, write a systemd unit with `User=dash` and `Restart=on-failure`, enable it, open only its port with `ufw`, and verify from another machine. Then `rsync` its data directory to your laptop on a schedule and write the restore steps in your notes.

## Going deeper: monitoring and logs

An unattended Pi needs a minimal health routine. Check temperature and throttling with `vcgencmd measure_temp` and `vcgencmd get_throttled`, disk space with `df -h`, memory with `free -h`, and service state with `systemctl --failed`. Put those four checks in a small script that runs from a timer and writes one line to a log. Review `journalctl -p warning -b` weekly: new warnings after an update are early signs of trouble. Rotate and limit logs so they cannot fill the card, since a full filesystem is one of the most common reasons a small server silently stops working.

## Practice

1. List what is listening on your Pi and justify every entry.
2. Create a service unit for a small script and kill the script to watch it restart.
3. Make a full backup image of your card and restore it onto a spare card to prove it works.

## Common mistake

Treating the SD card as permanent. Cards fail, often without warning. Assume yours will, and keep a current backup.
