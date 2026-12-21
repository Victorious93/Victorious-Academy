---
{
  "title": "Private Dashboard, Restart Survival & Restore-to-Another-Instance Drill",
  "minutes": 40
}
---

## Goal

Complete the **Homelab & Self-Hosting** capstone 100% offline on your phone or computer—no spare PC, server, or Raspberry Pi required. You will verify:

1. A private, LAN-only Docker Compose stack (`broker`, `collector`, `dashboard`) configured to survive a host restart with named volumes intact.
2. End-to-end ingestion of synthetic **ESP32 → Raspberry Pi → Homelab** sensor readings (`home/lab/esp32-01/temperature`).
3. A tested `restic` backup and full restore of config plus volume data into a clean second instance (**Instance B**).
4. A four-part troubleshooting drill using bundled logs.

**Evidence label:** **desk-checked / simulated, not verified on physical homelab hardware.** All command outputs and sensor readings below are bundled synthetic fixtures.

## Safety and scope

If you also run these steps on your own Linux VM, Raspberry Pi, or spare PC:

- Keep every service strictly **LAN-only**—never forward dashboard, Grafana, Prometheus, Pi-hole, or MQTT ports on your home router's WAN.
- Use **strong unique passwords** in a local `.env` file excluded from Git, and keep remote access behind **WireGuard** or **Tailscale**.
- Use **synthetic sample data only** during practice and restore drills.

## Bundled sample stack (`compose.yaml`)

```yaml
services:
  broker:
    image: eclipse-mosquitto:2.0
    restart: unless-stopped
    ports: ["192.168.50.10:1883:1883"]
    volumes: [mosquitto_data:/mosquitto/data]
  collector:
    image: local/sensor-collector:1.0
    restart: unless-stopped
    env_file: [.env]
    volumes: [sensor_data:/data]
  dashboard:
    image: grafana/grafana:11.4.0
    restart: unless-stopped
    ports: ["192.168.50.10:3000:3000"]
    volumes: [grafana_data:/var/lib/grafana]
volumes:
  mosquitto_data:
  sensor_data:
  grafana_data:
```

## Bundled sample outputs (Instance A → Instance B)

```text
# Stage 1: Restart survival on Instance A (192.168.50.10)
$ docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
NAMES       STATUS          PORTS
broker      Up 42 seconds   192.168.50.10:1883->1883/tcp
collector   Up 41 seconds
dashboard   Up 40 seconds   192.168.50.10:3000->3000/tcp

# Stage 2: Synthetic ESP32/Pi stream + backup check
12:10:01 MQTT RX  home/lab/esp32-01/temperature  {"c":22.7,"ts":"2026-12-21T12:10:01Z"}
$ restic -r /mnt/usb-backup/homelab backup /srv/homelab/compose.yaml /srv/homelab/vol-exports
snapshot 9a41c2e7 saved (added 14.2 MiB)
$ restic -r /mnt/usb-backup/homelab check
no errors were found

# Stage 3: Restore onto fresh Instance B (192.168.50.11)
$ restic -r /mnt/usb-backup/homelab restore 9a41c2e7 --target /srv/homelab-b
$ docker compose -f /srv/homelab-b/compose.yaml config --quiet && echo VALID
VALID
$ docker compose -f /srv/homelab-b/compose.yaml up -d
CHECK: dashboard.home.arpa -> 22.7 C (restored synthetic history intact, Prometheus UP=1)
```

## Steps

1. **Verify restart & LAN-only rules:** Inspect `compose.yaml` above and confirm every service sets `restart: unless-stopped`, binds only to `192.168.50.10` (never `0.0.0.0`), and uses named volumes.
2. **Verify internal isolation:** Confirm `collector` publishes zero host ports because it talks to `broker` over Compose's private bridge network.
3. **Verify backup & restore proof:** Trace Stage 2 (`restic backup` + `restic check`) into Stage 3 (`restic restore` onto `/srv/homelab-b`, `docker compose config`, and `up -d`).
4. **Complete the 4-part troubleshooting drill below** on paper before reading the answer key.

## 4-part troubleshooting drill

- **Fault 1 (Reboot wipe):** After running `docker compose down -v && docker compose up -d`, all saved Grafana dashboards vanished. Why, and what command should have been used?
- **Fault 2 (Local name fails on phone):** `dig @192.168.50.2 dashboard.home.arpa` returns `192.168.50.10`, but a phone browser on the same Wi-Fi shows `NXDOMAIN`. What setting is bypassing Pi-hole?
- **Fault 3 (Blank sensor chart):** `broker` is `UP=1` and receives `home/lab/esp32-01/temperature`, but `collector` logs `MQTT auth failed: bad username or password` on Instance B. What was missed during restore?
- **Fault 4 (Crash loop after restore):** On Instance B, `dashboard` exits with `GF_PATHS_DATA='/var/lib/grafana' is not writable: permission denied`. What is the cause and fix?

## Answer key

- **Fault 1:** The `-v` flag deleted the named volumes (`grafana_data`, `sensor_data`, `mosquitto_data`). Use `docker compose restart` or `docker compose up -d` (without `-v`) to preserve volumes.
- **Fault 2:** The phone or browser has **Private DNS / DNS-over-HTTPS (DoH)** pointed at a public resolver, bypassing the LAN Pi-hole (`192.168.50.2`).
- **Fault 3:** The local `.env` credentials file (kept out of Git) was not recreated or had a mismatched MQTT password on Instance B. Recreate `.env` from your offline password manager and run `docker compose up -d`.
- **Fault 4:** Restoring volume files as `root` left them unwritable by Grafana's non-root container UID (`472`). Fix ownership to `472:472` on the restored Grafana data directory and restart the stack.

## Check your result

- `compose.yaml` sets `restart: unless-stopped`, binds every published port to a private LAN IP (`192.168.50.10`), and stores state in named volumes.
- `restic check` reports `no errors were found` and the restore to `/srv/homelab-b` validates cleanly with `docker compose config`.
- `dashboard.home.arpa` displays the restored synthetic `22.7 C` reading with Prometheus reporting `UP=1`, and all four troubleshooting answers match the answer key.

## Clean up

If you ran the optional drill on your own Linux VM or Raspberry Pi, stop the temporary Instance B stack with `docker compose -f /srv/homelab-b/compose.yaml down` and remove `/tmp/restore-test` when finished so your spare disk stays tidy.
