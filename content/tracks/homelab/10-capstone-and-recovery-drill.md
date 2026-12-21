---
{
  "id": 10,
  "title": "Capstone and recovery drill",
  "tier": "Pro",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S423",
    "S425",
    "S429",
    "S434"
  ],
  "quiz": [
    {
      "question": "What two proofs define the Homelab & Self-Hosting capstone?",
      "type": "multi",
      "options": [
        "The private dashboard and service survive a host restart automatically with data intact",
        "Config and volume backups restore cleanly into a second fresh instance",
        "Every dashboard port is forwarded to the public internet",
        "All passwords are set to admin/admin for convenience"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Surviving a restart and proving a full restore into another instance are the two core reliability proofs."
    },
    {
      "question": "After restoring `grafana_data` onto a brand-new host, Grafana exits with `permission denied` opening its database. What should you check first?",
      "options": [
        "File ownership and permissions on the restored volume directory (matching the container's UID/GID)",
        "Your monitor's refresh rate",
        "Whether your router supports UPnP"
      ],
      "answer": 0,
      "explanation": "Restoring files as root often resets ownership; Grafana's non-root container UID needs read/write ownership on its restored data directory."
    },
    {
      "question": "Which command verifies a `compose.yaml` file's merged syntax and environment substitution before starting a restored instance?",
      "type": "typed",
      "answer": [
        "docker compose config"
      ],
      "explanation": "`docker compose config` validates YAML syntax and shows the resolved configuration before any container starts."
    },
    {
      "question": "Place the four capstone recovery drill stages in order.",
      "type": "order",
      "items": [
        "Confirm services recover automatically after a simulated host restart",
        "Take a restic snapshot of compose.yaml and volume exports, then run restic check",
        "Restore the snapshot onto a second clean instance and start with docker compose up -d",
        "Verify dashboard.home.arpa shows restored synthetic readings and Prometheus reports UP = 1"
      ],
      "explanation": "Prove restart survival first, back up and verify integrity, restore onto a second instance, then verify live health and restored data."
    },
    {
      "question": "Why should your recovery notes stay readable offline (for example printed or in an offline password manager) instead of only inside the homelab wiki?",
      "options": [
        "If the homelab host is down, a recovery guide stored only inside that host cannot be read when you need it most",
        "Wikis cannot store Markdown",
        "Docker refuses to read files over 1 KB"
      ],
      "answer": 0,
      "explanation": "Never store your only recovery instructions or backup passphrase inside the very server you are trying to rebuild."
    }
  ]
}
---

## Prove your lab survives a bad day

Building a dashboard is only step one; proving it survives a power cut and a dead disk is what separates a toy setup from a dependable homelab. In this capstone, you walk through a **restart-survival test** and a **restore-to-another-instance drill** using bundled synthetic outputs.

**You'll learn** to verify restart recovery, migrate backups to a fresh instance, and fix a classic restore fault. Evidence: **simulated** with bundled recovery logs, not verified on physical homelab hardware.

## Walk through the four-stage capstone drill

Every stage below builds direct evidence that your private dashboard and MQTT pipeline can recover cleanly without manual guesswork.

::: {.vblock data-type="steps" data-id="hl10-c2"}
Steps: 1. Simulate host reboot -> 2. Snapshot & check with restic -> 3. Restore to Instance B -> 4. Verify UP = 1 and restored 22.7 C synthetic reading.

```json
{
  "steps": [
    {
      "title": "1. Restart survival",
      "detail": "Reboot Instance A; verify restart: unless-stopped brings broker, collector, and dashboard back with UP = 1."
    },
    {
      "title": "2. Verified backup",
      "detail": "Export named volumes, run restic backup to separate media, and confirm restic check prints zero errors."
    },
    {
      "title": "3. Restore to Instance B",
      "detail": "On a fresh VM or second host, restore compose.yaml + volumes, check ownership, and run docker compose up -d."
    },
    {
      "title": "4. End-to-end proof",
      "detail": "Open dashboard.home.arpa over LAN or WireGuard and confirm synthetic ESP32 readings (22.7 C) and charts appear intact."
    }
  ]
}
```
:::

## Read the simulated restore-to-Instance-B log

Bundled **simulated** verification log on fresh Instance B (`192.168.50.11`, LAN-only). Notice how `docker compose config --quiet` validates syntax before starting any container:

```text
$ restic -r /mnt/usb-backup/homelab restore latest --target /srv/homelab-b
$ docker compose -f /srv/homelab-b/compose.yaml config --quiet && echo OK
OK
$ docker compose -f /srv/homelab-b/compose.yaml up -d
$ docker ps --format '{{.Names}} {{.Status}}'
broker Up 9 seconds | collector Up 9 seconds | dashboard Up 8 seconds
CHECK: dashboard.home.arpa -> 22.7 C (restored synthetic history intact, UP=1)
```

## Predict first: what breaks if `.env` was skipped?

Keeping credentials out of shared YAML is great security hygiene, as long as your recovery checklist remembers to restore them.

::: {.vblock data-type="predict" data-id="hl10-c3"}
You restored compose.yaml and the volumes onto Instance B, but forgot to recreate your local .env credentials file. What happens?

- Docker invents matching passwords automatically
- Compose warns about unset variables and the collector fails MQTT authentication
- Instance A boots automatically

```json
{
  "prompt": "You restored compose.yaml and volumes onto Instance B, but forgot your local .env credentials file. What happens?",
  "options": [
    "Docker invents matching passwords automatically",
    "Compose warns about unset variables and the collector fails MQTT authentication",
    "Instance A boots automatically"
  ],
  "answer": 1,
  "why": "Keeping secrets out of Git is good practice, which means you must recreate .env from your offline password manager during a restore."
}
```
:::

## Break it & fix it: `permission denied` after restore

On Instance B, `dashboard` enters a restart loop. Running `docker logs dashboard` prints `GF_PATHS_DATA='/var/lib/grafana' is not writable: permission denied`. Read that message carefully before changing anything.

::: {.vblock data-type="fault-finder" data-id="hl10-c4"}
Fault options: 1) DNS suffix is wrong, 2) Restored volume files are owned by root instead of Grafana's container UID (472), 3) WireGuard is off.

```json
{
  "prompt": "Why did the restored dashboard fail to write to /var/lib/grafana on Instance B?",
  "faults": [
    "The local DNS suffix home.arpa is invalid",
    "Restored volume files are owned by root instead of Grafana's non-root container UID (472)",
    "WireGuard blocked local disk writes"
  ],
  "answer": 1,
  "fix": "Set ownership on the restored Grafana data directory to the container's UID/GID (472:472), then restart with docker compose up -d."
}
```
:::

## Capstone sign-off checklist

Verify every box below before marking your Homelab & Self-Hosting capstone complete:

::: {.vblock data-type="checklist" data-id="hl10-c5"}
- All services restart automatically after a simulated reboot (restart: unless-stopped).
- Named volumes survive docker compose down (without -v).
- restic check passed and restore succeeded on a second clean instance.
- Every service stays LAN-only or behind WireGuard/Tailscale with strong unique passwords.
- Synthetic ESP32/Pi readings load cleanly and stale data is flagged.
:::

## Quick check: offline recovery runbook

Good recovery documentation stays accessible even when your entire homelab host refuses to boot.

::: {.vblock data-type="microcheck" data-id="hl10-c6"}
Where should your `restic` passphrase and one-page restore steps live?

```json
{
  "type": "single",
  "question": "Where should your restic passphrase and one-page restore steps live?",
  "options": [
    "In an offline password manager or printed sheet outside the homelab host",
    "Only inside a wiki container running on the same homelab host",
    "Posted in a public forum"
  ],
  "answer": 0,
  "explanation": "Your recovery keys and runbook must remain reachable even when the homelab host is completely dead."
}
```
:::

## Quick check: final safety gate

Never skip the final exposure check when bringing up a restored instance on a new IP address.

::: {.vblock data-type="microcheck" data-id="hl10-c7"}
Before calling Instance B ready, what quick check confirms nothing leaked onto the public internet?

```json
{
  "type": "single",
  "question": "Before calling Instance B ready, what quick check confirms nothing leaked onto the public internet?",
  "options": [
    "Confirm compose.yaml binds ports to private LAN IPs only and router has zero WAN port forwards",
    "Enable UPnP on the router so ports open automatically",
    "Disable all container passwords for faster testing"
  ],
  "answer": 0,
  "explanation": "Private IP bindings plus zero WAN port forwards keep your restored lab safely off the public internet."
}
```
:::

## Common mistake

Treating a homelab as 'done' the first time the dashboard loads—without ever pulling the plug on a test restart or restoring to a clean instance. Run the offline capstone lab next to cement the full recovery habit.

**If you want real hardware (optional):** test this restore drill from a Raspberry Pi backup into a fresh Linux VM on your laptop. Everything here works 100% offline.
