---
{
  "title": "Lab: headless Pi service, room-sensor dashboard and backup/restore capstone",
  "minutes": 150
}
---

## Goal

Set up a Raspberry Pi without a monitor, run one small service under systemd, receive ESP32 room-sensor readings on a local Mosquitto broker and dashboard, and prove that you can back up and restore the config and sample data after a simulated SD card loss.

## Safety and scope

Use a Pi and card that you own and a network you control. The software steps also work on any Debian-based VM—or completely offline using the bundled sample readings below—if you have no Pi. Use the **official rated power supply** for your board, shut down cleanly (`sudo shutdown -h now`) before removing power, keep GPIO unconnected (or strictly **3.3 V** logic only), and keep all services on your **local network only**.

## Steps

1. **Image.** Use Raspberry Pi Imager to set a hostname, your own user, Wi-Fi and SSH with your public key. Write the card, boot and connect with `ssh`.
2. **Update and check.** `sudo apt update && sudo apt full-upgrade`, then `vcgencmd measure_temp`, `vcgencmd get_throttled`, and `df -h /`.
3. **Service.** Write a tiny HTTP service, for example `python3 -m http.server 8080 --directory /srv/lab`, create `/srv/lab/index.html`, and run it as a systemd unit with `User=` set to an unprivileged account and `Restart=on-failure`.
4. **Expose only what you need.** `sudo apt install ufw`, allow 22, 1883 and 8080 from your LAN subnet only, enable it, and check from another LAN computer with `curl`.
5. **Monitor.** Write a script that logs temperature, free disk and `systemctl --failed` to a file, and run it from a timer. Cap journald size with `SystemMaxUse=100M`.
6. **Back up.** Copy `/etc/mosquitto/`, custom unit files, and `/srv/room-dash/` to another computer with `rsync -av`. Write the restore steps.
7. **Restore test.** Flash a spare card (or a new VM), apply your notes and restore the data, run `systemctl daemon-reload`, and confirm the service works.
8. **Kill test.** Stop the service process with `kill`, watch systemd restart it, and read the journal with `journalctl -u`.

## Check your result

- The service survives a reboot and a killed process.
- Only LAN-scoped ports 22, 1883 and 8080 are reachable (`ss -tulpn` and `ufw status`).
- The restore on a clean card or VM works using only your notes and off-board backup.

## Clean up

Remove test services you do not need, keep broker password files private, and keep your rebuild notes and verified backup off the Pi.

## Room sensor dashboard & backup/restore capstone (Part 2 of the ESP32 → Pi → Homelab chain)

**Evidence label: desk-checked / simulated, not verified on physical Raspberry Pi hardware.** The command outputs, MQTT log and sample readings below are bundled synthetic data. Nobody ran them on a physical Raspberry Pi while writing this lab.

### Goal

Receive the ESP32 Part 1 room-sensor readings on a local Pi Mosquitto broker and dashboard, classify live vs. stale readings accurately, and complete a simulated SD-card-loss backup and restore drill.

### Offline path (no hardware)

1. **Check storage.** Inspect the simulated baseline: `df -h /` reports `15%` used, `mount` shows `(rw,noatime)`, and `journalctl --disk-usage` reports `48.0M`. Confirm `SystemMaxUse=100M` is set.
2. **Verify Mosquitto.** Review the broker config: `listener 1883 192.168.1.10`, `allow_anonymous false`, `password_file /etc/mosquitto/passwd`. Match the subscriber topic `room/sensor` (or `home/lab/esp32-01/#`).
3. **Load bundled sample readings** (handed off from ESP32 Part 1):
   - `12:00:00` — `22.4 °C`, `41 %`
   - `12:01:00` — `22.5 °C`, `41 %`
   - `12:02:00` — `22.5 °C`, `42 %`
   - `12:03:00` — `22.6 °C`, `42 %`
4. **Apply the freshness rule.** Readings arrive every `60 s`. Mark a reading **STALE** when its age exceeds `180 s` (more than 3 missed intervals). At `12:03:20` the `12:03:00` reading is `20 s` old (**LIVE**); at `12:06:30` with no newer reading it is `210 s` old (**STALE**).
5. **Run the simulated restore drill.** List the four items in your off-board backup (`/etc/mosquitto/`, `/etc/systemd/system/room-dash.service`, `/srv/room-dash/readings.jsonl`, rebuild notes), recreate user `dash`, restore ownership with `chown -R dash:dash /srv/room-dash`, run `systemctl daemon-reload`, and verify `curl http://192.168.1.10:8080`.
6. **Confirm LAN isolation.** Verify UFW allows ports `22`, `1883`, and `8080` from `192.168.1.0/24` only, and confirm zero router port forwards exist before handing off to **Part 3: Homelab**.

### Troubleshooting exercise

| # | Symptom | Your diagnosis |
|---|---|---|
| A | `mosquitto_pub` works on `localhost`, but the ESP32 on the LAN gets `Connection refused` on `192.168.1.10:1883` | ? |
| B | Dashboard shows **STALE (last seen 10 min ago)**, while `mosquitto_sub` still receives fresh readings every 60 s | ? |
| C | After restoring onto a fresh card, `systemctl start room-dash` fails with `Unit room-dash.service not found` | ? |
| D | After enabling UFW, laptop opens dashboard on `8080`, but ESP32 cannot reach MQTT on `1883` | ? |

### Answer key

- **A:** Mosquitto 2.x defaults to local-only mode. Add an explicit LAN `listener 1883` with `allow_anonymous false` and `password_file`, restart `mosquitto`, and check `ss -tulpn`.
- **B:** The sensor and broker are working; the fault is in the dashboard subscriber/writer process. Check `systemctl status room-dash`, `journalctl -u room-dash`, and write permissions on `/srv/room-dash/readings.jsonl`.
- **C:** Either the unit file was not restored to `/etc/systemd/system/` or `sudo systemctl daemon-reload` was skipped before starting the service.
- **D:** UFW is blocking port `1883`. Add `sudo ufw allow from 192.168.1.0/24 to any port 1883 proto tcp` and retest.
