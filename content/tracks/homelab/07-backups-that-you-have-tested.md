---
{
  "id": 7,
  "title": "Backups that you have tested",
  "tier": "Intermediate",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S425",
    "S434"
  ],
  "quiz": [
    {
      "question": "Why do experienced homelab operators say an untested backup does not count?",
      "options": [
        "Because missing files, wrong permissions, or a lost encryption password only show up when you actually try to restore",
        "Because backup files delete themselves after 24 hours",
        "Because Linux cannot copy files twice"
      ],
      "answer": 0,
      "explanation": "A backup job can exit with status 0 while skipping a volume or using a key you forgot. Only a verified restore proves recovery works."
    },
    {
      "question": "What does the '1' in the 3-2-1 backup rule stand for?",
      "options": [
        "1 password reused everywhere",
        "At least 1 copy stored off-site (or physically separate from the main host)",
        "1 backup per year"
      ],
      "answer": 1,
      "explanation": "3 copies of your data, on 2 different storage media, with at least 1 copy kept separate from the primary host."
    },
    {
      "question": "Which tool creates deduplicated, encrypted backup snapshots from the Linux command line?",
      "type": "typed",
      "answer": [
        "restic"
      ],
      "explanation": "`restic` encrypts and deduplicates snapshots automatically and supports `restic check` plus `restic restore` verification."
    },
    {
      "question": "Which two items must you back up to recreate a Docker Compose homelab on a fresh host?",
      "type": "multi",
      "options": [
        "Your compose.yaml and environment/config templates",
        "The persistent data inside your named volumes (e.g., grafana_data, mosquitto_data)",
        "Every temporary log file inside /proc",
        "Public container images that can be pulled again"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Back up your Compose/config files and persistent volume data—not ephemeral containers or `/proc`."
    },
    {
      "question": "Place these steps of a tested backup-and-restore drill in the right order.",
      "type": "order",
      "items": [
        "Create an encrypted snapshot of compose.yaml and volume data",
        "Run integrity verification (restic check) on the repository",
        "Restore the snapshot into a separate temporary test directory",
        "Confirm key config and database files open cleanly before trusting the backup"
      ],
      "explanation": "Snapshot, verify repository integrity, restore into a clean test path, and inspect the restored files."
    }
  ]
}
---

## A backup only exists after you restore it

SD cards wear out, SSDs die without warning, and one mistyped command can wipe a named volume. A nightly backup script feels comforting—until the day you discover it backed up an empty folder or nobody saved the encryption passphrase outside the dead host.

**You'll learn** the 3-2-1 rule, what to back up in a Compose homelab, and how to prove a restore works. Evidence: **simulated** with bundled `restic` output, not verified on physical homelab hardware.

## Predict first: what fails most often during an emergency restore?

Before trusting any backup job, think about what actually breaks when you try to rebuild on a fresh disk.

::: {.vblock data-type="predict" data-id="hl7-c2"}
A host SSD dies. You grab last night's backup drive. What is the most common nasty surprise?

- Linux refuses to read backups on Mondays
- The backup skipped the named volume or nobody saved the encryption password separately
- YAML files expire after 30 days

```json
{
  "prompt": "A host SSD dies. You grab last night's backup drive. What is the most common nasty surprise?",
  "options": [
    "Linux refuses to read backups on Mondays",
    "The backup skipped the named volume or nobody saved the encryption password separately",
    "YAML files expire after 30 days"
  ],
  "answer": 1,
  "why": "Missing volume paths and lost passphrases are the top restore killers—both are caught immediately by one practice restore."
}
```
:::

## Follow a simulated `restic` backup and restore test

Tools like **restic** create encrypted, deduplicated snapshots so daily backups stay small and private. Here is a bundled **simulated** backup-and-verify log using synthetic lab data:

```text
$ restic -r /mnt/usb-backup/homelab backup /srv/homelab/compose.yaml /srv/homelab/vol-exports
snapshot 9a41c2e7 saved (added 14.2 MiB)
$ restic -r /mnt/usb-backup/homelab check
no errors were found
$ restic -r /mnt/usb-backup/homelab restore 9a41c2e7 --target /tmp/restore-test
restoring <Snapshot 9a41c2e7> to /tmp/restore-test
```

Restoring into `/tmp/restore-test` proves the snapshot decrypts cleanly and contains real data without touching your live services.

## Step through the 3-2-1 + test workflow

The classic **3-2-1 rule** keeps three copies of your data on two different media types, with at least one copy physically separate from your main homelab host.

::: {.vblock data-type="steps" data-id="hl7-c3"}
Steps: 1. Separate config & volumes -> 2. Follow 3-2-1 -> 3. Encrypt with a strong saved key -> 4. Practice restore into a clean folder.

```json
{
  "steps": [
    {
      "title": "1. Know what matters",
      "detail": "Back up compose.yaml, config files, and named volume exports—not disposable containers."
    },
    {
      "title": "2. Apply 3-2-1",
      "detail": "Keep 3 copies total, on 2 different media (e.g., host SSD + USB drive), with 1 copy physically separate."
    },
    {
      "title": "3. Encrypt & guard keys",
      "detail": "Use strong unique passwords for restic and store the recovery passphrase in a password manager—not only on the same host."
    },
    {
      "title": "4. Prove the restore",
      "detail": "Run restic check and restore into /tmp/restore-test to verify real files open cleanly."
    }
  ]
}
```
:::

## Quick check: order the restore proof

Walk through the exact sequence that turns a hopeful backup job into a verified recovery plan.

::: {.vblock data-type="microcheck" data-id="hl7-c4"}
Put the backup verification steps in order.

```json
{
  "type": "order",
  "question": "Put the backup verification steps in order.",
  "items": [
    "Export or stop-snapshot the named volume cleanly",
    "Run restic backup to the separate backup target",
    "Run restic check to verify repository integrity",
    "Restore into a temporary folder and inspect the files"
  ],
  "explanation": "Clean snapshot first, write to a separate target, verify integrity, then prove a real restore into a clean directory."
}
```
:::

## Restore-readiness checklist

Run through these four checks before declaring a backup schedule finished:

::: {.vblock data-type="checklist" data-id="hl7-c5"}
- compose.yaml and persistent volume data are both included.
- Backup target is separate from the host's main drive.
- Encryption passphrase is stored safely outside the homelab host.
- A test restore succeeded into a fresh folder.
:::

## Quick check: single point of failure

Where you store snapshots matters just as much as how often you take them.

::: {.vblock data-type="microcheck" data-id="hl7-c6"}
Saving your only backup on the exact same SD card as your containers fails because:

```json
{
  "type": "single",
  "question": "Saving your only backup on the exact same SD card as your containers fails because:",
  "options": [
    "If that SD card dies, both the live lab and the backup vanish together",
    "Linux forbids folders named backups",
    "Docker deletes every folder under /srv on reboot"
  ],
  "answer": 0,
  "explanation": "A copy on the same failing drive is not a real backup. Always send snapshots to separate media."
}
```
:::

## Common mistake

Backing up a live SQLite or Grafana database mid-write without pausing or using its dump command, which can produce a corrupt file. Stop the service briefly or export a consistent dump first, and keep all backup storage off the public internet.

**If you want real hardware (optional):** attach a spare USB flash drive or second disk to your Pi or VM and run one `restic` test restore into `/tmp/restore-test`. This lesson works 100% offline.
