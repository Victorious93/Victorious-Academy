---
{
  "id": 11,
  "title": "Room dashboard 4: backup and restore drill",
  "tier": "Pro",
  "format": "cards",
  "hook": "Back up your broker config, systemd units and readings, then prove a clean restore works.",
  "references": [
    "S99",
    "S422",
    "S416",
    "S417"
  ],
  "quiz": [
    {
      "question": "Where must a useful backup of your Raspberry Pi dashboard live?",
      "options": [
        "Off the Pi—on another computer, NAS, or separate drive",
        "In /tmp on the same microSD card",
        "Inside /var/log on the same microSD card",
        "Only in your browser cache"
      ],
      "answer": 0,
      "explanation": "If the microSD card fails, any backup stored on that same card is lost with it."
    },
    {
      "type": "multi",
      "question": "Which three items should you include in a minimal, fast room-dashboard backup?",
      "options": [
        "Mosquitto configuration in /etc/mosquitto/",
        "Custom systemd unit files in /etc/systemd/system/",
        "Dashboard app and sample readings in /srv/room-dash/",
        "The entire /proc virtual filesystem"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Backing up broker config, custom unit files, and service data lets you rebuild on a fresh OS image in minutes; /proc is virtual kernel state."
    },
    {
      "type": "order",
      "question": "Put these steps in order for a simulated SD-card-loss restore drill.",
      "items": [
        "Copy /etc/mosquitto, unit files, and /srv/room-dash off the Pi with rsync",
        "Prepare a fresh Pi OS image (or clean test directory/VM) and install mosquitto",
        "Restore the backed-up configs, unit files, and readings with matching ownership",
        "Run systemctl daemon-reload, enable --now the services, and verify the dashboard serves restored readings"
      ],
      "explanation": "Back up off-board, build a clean target, restore files and ownership, reload systemd, and verify live behavior."
    },
    {
      "type": "typed",
      "question": "Which command tells systemd to re-read restored unit files before starting them (two words)?",
      "answer": [
        "systemctl daemon-reload"
      ],
      "explanation": "After copying unit files into /etc/systemd/system/, systemctl daemon-reload reloads systemd's unit definitions."
    },
    {
      "question": "After restoring `/srv/room-dash/` onto a fresh Pi, `room-dash.service` fails with `Permission denied`. What is the most likely cause?",
      "options": [
        "The restored files are owned by root instead of the unprivileged dash user",
        "Port 1883 is used by SSH",
        "The sample readings are older than 180 seconds",
        "rsync deleted systemd"
      ],
      "answer": 0,
      "explanation": "Restoring files without preserving ownership (or before creating the dash user) leaves files unreadable or unwritable by User=dash."
    }
  ]
}
---

## Treat the SD card as disposable

Cards fail. The goal of a **backup and restore drill** is simple: if your Pi's microSD card dies today, you can rebuild the broker and dashboard from your notes and backup in minutes.

**You'll learn** what to back up, how `rsync` copies it off-board, and how to verify a restore onto a fresh instance. Evidence: **simulated / desk-checked** drill; no physical Pi required.

## Try it first: walk through the backup and restore drill

Follow this **simulated** recovery after an SD card failure.

::: {.vblock data-type="steps" data-id="pi11-c2s"}
1. Back up off-board: `rsync -av labpi:/etc/mosquitto/ ./backup/mosquitto/` and `rsync -av labpi:/srv/room-dash/ ./backup/room-dash/` (plus custom unit files).
2. Flash a fresh card (or open a clean Linux VM) and install `mosquitto`.
3. Recreate user `dash`, copy back configs, units, and `readings.jsonl`, and fix ownership (`chown -R dash:dash /srv/room-dash`).
4. Run `sudo systemctl daemon-reload && sudo systemctl enable --now mosquitto room-dash`.
5. Verify `curl http://192.168.1.10:8080` returns the restored sample readings.

```json
{"steps": [
  {"title": "1. Off-board copy", "detail": "Pull configs, unit files, and /srv/room-dash to your laptop or another machine with rsync.", "check": "Never store your only backup on the same microSD card."},
  {"title": "2. Clean target", "detail": "Simulate card loss with a spare microSD card or a clean test container/VM.", "check": "Testing on a clean target catches forgotten packages or users."},
  {"title": "3. Restore + ownership", "detail": "Copy files back and ensure User=dash owns /srv/room-dash.", "fail": "Skipping chown causes Permission denied when the unit starts."},
  {"title": "4. Reload systemd", "detail": "Run systemctl daemon-reload so systemd sees the restored unit files.", "check": "Then enable and start both mosquitto and room-dash."},
  {"title": "5. Prove it works", "detail": "Fetch the dashboard page and confirm the 12:00:00–12:03:00 readings appear.", "check": "A restore is only real once you verify output."}
]}
```
:::

## Keep secrets safe inside backups

Your Mosquitto backup includes `/etc/mosquitto/passwd`, which holds hashed broker credentials. Store backup folders on a machine you control with tight file permissions (`chmod 700`), and never push password files, SSH private keys, or Wi-Fi credentials to a public repository. Keep a separate plain-text rebuild checklist for package names and firewall rules.

**Takeaway:** Backups should be easy for you to restore and impossible for strangers to read.

## Back up what matters, not the whole OS

Full-card raw images are huge and slow. Backing up **config + unit files + data + a short package list** takes seconds and restores cleanly onto a newer OS image.

::: {.vblock data-type="checklist" data-id="pi11-c3c"}
Tick every item your room-dashboard backup bundle must include:

- `/etc/mosquitto/` (broker config and password file, stored privately)
- `/etc/systemd/system/room-dash.service` (custom unit file)
- `/srv/room-dash/readings.jsonl` and dashboard script
- Short rebuild notes (packages installed, user `dash`, UFW rules)
:::

::: {.vblock data-type="microcheck" data-id="pi11-c3q"}
Why is backing up `/etc/mosquitto/`, custom systemd units, and `/srv/room-dash/` often better than only keeping an old full-card image?

- It is tiny, fast to run regularly, and restores cleanly onto a fresh patched OS
- Full-card images cannot include files in /etc
- rsync automatically repairs broken microSD hardware

```json
{"answer": 0, "why": "Small config-and-data backups run in seconds and let you restore onto an up-to-date OS without carrying old clutter."}
```
:::

## Catch restore mistakes early

::: {.vblock data-type="fault-finder" data-id="pi11-c4f"}
Symptom: After restoring onto a fresh Pi, `systemctl start room-dash` prints `Unit room-dash.service not found.`

```json
{
  "symptom": "systemctl start room-dash says Unit room-dash.service not found after restore.",
  "faults": [
    "You copied the unit file into /etc/systemd/system/ without running systemctl daemon-reload (or forgot to copy the unit file)",
    "The ESP32 is asleep",
    "UFW is blocking port 8080"
  ],
  "answer": 0,
  "fix": "Confirm /etc/systemd/system/room-dash.service exists, run sudo systemctl daemon-reload, then systemctl enable --now room-dash."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi11-c4q"}
When is a backup strategy actually proven?

- After you restore it onto a clean target and verify the service serves the data
- The moment `rsync` finishes with exit code 0
- When you zip the folder on the same SD card

```json
{"answer": 0, "why": "An untested backup often hides missing dependencies, users, or file permissions until an emergency."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Walk through the simulated 5-step restore drill, checklist, and fault finder right here on your phone.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W, its **official power supply**, and a spare microSD card for the restore test. Shut down cleanly before swapping cards, keep GPIO at **3.3 V** only, and keep backups containing password files private on your **local network only**.

## Common mistake

Assuming a backup works because the copy command succeeded. Always run at least one clean restore drill and fix every missing step in your notes.
