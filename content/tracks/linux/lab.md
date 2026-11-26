---
{
  "title": "Lab: build and harden a practice Linux server",
  "minutes": 90
}
---

## Goal

Build a small Linux server in a virtual machine, secure remote access, run a scheduled service, and prove each change with evidence. You practise the Linux track end to end.

## Safety and scope

Use a **new virtual machine that you own** (Debian or Ubuntu Server, NAT or host-only network). Do not run these steps on your daily computer or on a machine you do not own. Take a snapshot called `clean-install` before you start.

## Steps

1. **Baseline.** Run `hostnamectl`, `ip -br addr`, `ss -tulpn`, `df -h` and save the output to `~/baseline.txt`.
2. **Users.** Create a normal user `opsuser` with `sudo adduser opsuser`, add it to the `sudo` group, and log in as that user.
3. **Keys.** On your host run `ssh-keygen -t ed25519` and `ssh-copy-id opsuser@VM-ADDRESS`. Confirm key login works.
4. **Harden SSH.** Keep a second session open. Set `PasswordAuthentication no` and `PermitRootLogin no` in `/etc/ssh/sshd_config`, run `sudo sshd -t`, then `sudo systemctl reload ssh`. Test a new login before closing the old one.
5. **Firewall.** `sudo apt install ufw`, then `sudo ufw default deny incoming`, `sudo ufw allow 22/tcp`, `sudo ufw enable`.
6. **Scheduled job.** Write `/usr/local/bin/health.sh` (using `set -euo pipefail`) that appends the date, `df -h /` and `uptime` to `/var/log/health.log`. Run it from a systemd timer or cron every five minutes.
7. **Break and fix.** Change the script's permission to 000, wait for the next run, find the failure with `journalctl` or `grep CRON /var/log/syslog`, and repair it.
8. **Final audit.** Run `ss -tulpn` again and compare with the baseline.

## Check your result

- Password login to SSH is refused; key login works.
- `sudo ufw status verbose` shows default deny incoming and only port 22 allowed.
- `/var/log/health.log` has at least three timestamped entries.
- You can state, with log evidence, what went wrong in step 7 and how you fixed it.

## Clean up

Keep the VM if you want to reuse it. Otherwise revert to the `clean-install` snapshot or delete the VM, and keep your notes.
