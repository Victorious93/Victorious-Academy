---
{
  "title": "Lab: a headless Pi service with a backup and a restore test",
  "minutes": 120
}
---

## Goal

Set up a Raspberry Pi without a monitor, run one small service under systemd, and prove that you can back it up and restore it.

## Safety and scope

Use a Pi and card that you own and a network you control. The software steps also work on any Debian-based VM if you have no Pi. Use a proper power supply and keep GPIO unconnected for this lab.

## Steps

1. **Image.** Use Raspberry Pi Imager to set a hostname, your own user, Wi-Fi and SSH with your public key. Write the card, boot and connect with `ssh`.
2. **Update and check.** `sudo apt update && sudo apt full-upgrade`, then `vcgencmd measure_temp` and `vcgencmd get_throttled` (on a Pi).
3. **Service.** Write a tiny HTTP service, for example `python3 -m http.server 8080 --directory /srv/lab`, create `/srv/lab/index.html`, and run it as a systemd unit with `User=` set to an unprivileged account and `Restart=on-failure`.
4. **Expose only what you need.** `sudo apt install ufw`, allow 22 and 8080, enable it, and check from another computer with `curl`.
5. **Monitor.** Write a script that logs temperature, free disk and `systemctl --failed` to a file, and run it from a timer.
6. **Back up.** Copy `/etc` changes and `/srv/lab` to your computer with `rsync -av`. Write the restore steps.
7. **Restore test.** Flash a spare card (or a new VM), apply your notes and restore the data, and confirm the service works.
8. **Kill test.** Stop the service process with `kill`, watch systemd restart it, and read the journal.

## Check your result

- The service survives a reboot and a killed process.
- Only ports 22 and 8080 are reachable.
- The restore on a clean card works using only your notes and backup.

## Clean up

Remove test services you do not need and keep the notes and backup.
