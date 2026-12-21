---
{
  "id": 4,
  "title": "Running services: keep a Pi secure and recoverable",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Run services under systemd with unprivileged users, readable logs, and tested backups.",
  "references": [
    "S98",
    "S100",
    "S101",
    "S217",
    "S416",
    "S417",
    "S418",
    "S422"
  ],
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

## Give every service a clean lifecycle

A headless Pi earns its keep running small services: a dashboard, broker, or DNS filter. Manage every service with **systemd** under its own **unprivileged user**, expose only needed ports, and check listening sockets with `ss -tulpn`.

**You'll learn** how to read `systemctl status` and `journalctl -u` output, harden SSH, and protect SD storage. Evidence: **simulated / desk-checked** command output; no physical Pi required.

## Try it first: read systemd status and logs

Inspect this **simulated** output from a small dashboard service after a crash and automatic restart.

::: {.vblock data-type="steps" data-id="pi4-c2s"}
1. `systemctl status room-dash.service` shows `active (running)` with `User=dash`.
2. `journalctl -u room-dash -n 20 --no-pager` shows the last 20 log lines.
3. `systemctl --failed` returns 0 loaded units listed.
4. `ss -tulpn` confirms only SSH (22) and the dashboard (8080) are listening.

```json
{"steps": [
  {"title": "1. Unit state", "detail": "systemctl status shows whether the unit is active, enabled at boot, and its main PID.", "check": "Restart=on-failure brings the service back if the process exits with an error."},
  {"title": "2. Service logs", "detail": "journalctl -u room-dash filters the systemd journal to that one unit.", "check": "Add -p warning -b to review warnings since the last boot."},
  {"title": "3. Failed units", "detail": "systemctl --failed catches any service that silently died after an update.", "check": "Run this after every package upgrade or reboot."},
  {"title": "4. Listening ports", "detail": "ss -tulpn lists open TCP and UDP sockets and the owning process.", "check": "Every open port should have a reason you can name."}
]}
```
:::

::: {.vblock data-type="predict" data-id="pi4-c2p"}
You ran `systemctl start room-dash`, and it works now. After you reboot the Pi, the dashboard does not start. Why?

- The unit was started once, but never enabled with `systemctl enable`
- `ss -tulpn` closed port 8080
- systemd deleted the unit file on reboot

```json
{"answer": 0, "why": "systemctl start launches a unit right now; systemctl enable --now starts it and links it to boot automatically."}
```
:::

## Harden SSH without locking yourself out

Test key-based login first. Keep one working SSH session open while you set `PasswordAuthentication no` in `/etc/ssh/sshd_config`, reload `ssh`, and verify a **second** key-based login before closing the first session.

::: {.vblock data-type="microcheck" data-id="pi4-c3q"}
Why keep your first SSH session open when disabling password login?

- So you can undo a mistake if your new key-based login fails
- Because SSH requires two active sessions to reload config
- To keep port 22 open through the firewall

```json
{"answer": 0, "why": "If a typo breaks sshd_config or your key is rejected, the already-open session lets you fix it immediately."}
```
:::

## Check what is listening before and after changes

Every open network socket is a door into your Pi. Run `ss -tulpn` before installing a service and again right afterward. Confirm that your new service listens only on the port you expect, under its dedicated unprivileged user (`User=dash`), rather than running as `root`.

**Takeaway:** If you cannot explain why a port is open, close or disable the service behind it.

## Protect SD cards and verify backups

MicroSD cards have limited write endurance. Chatty logs, swap and busy databases wear them down, and a full disk silently breaks services. Check `df -h`, `free -h`, and `vcgencmd get_throttled` routinely. Back up `/etc` changes and service data to another computer with `rsync`, and test a restore.

::: {.vblock data-type="fault-finder" data-id="pi4-c4f"}
Symptom: A dashboard service fails to start after running fine for months; `journalctl -u room-dash` reports "No space left on device".

```json
{
  "symptom": "Service fails with 'No space left on device'.",
  "faults": [
    "Unbounded logs or data filled the microSD root filesystem",
    "The Pi's Ethernet cable is unplugged",
    "SSH password login is disabled"
  ],
  "answer": 0,
  "fix": "Check df -h and du -sh /var/log/*, vacuum or cap journald size, rotate chatty logs, and restart the unit."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi4-c4q"}
What makes a backup trustworthy?

- Proving you can restore it onto a clean card or fresh system
- Copying it onto the same microSD card in another folder
- Running rsync once and never checking the files

```json
{"answer": 0, "why": "A copy on the same card dies with the card, and an untested backup can hide missing configs or broken permissions."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Read the simulated `systemctl` and `journalctl` steps and practice the fault checks right here.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W with its **official power supply** and a microSD card (or SSD where supported). Shut down cleanly before cutting power, keep GPIO at **3.3 V** only, and keep services on your **local network only**.

## Common mistake

Treating a microSD card as permanent storage. Cards wear out and fail without warning. Limit unnecessary writes, watch disk space, and keep a tested off-board backup.
