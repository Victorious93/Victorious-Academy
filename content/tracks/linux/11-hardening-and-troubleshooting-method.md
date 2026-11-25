---
{
  "id": 11,
  "title": "Hardening and troubleshooting method",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why keep a second SSH session open while changing sshd settings?",
      "options": [
        "Sessions share bandwidth",
        "In case the new configuration locks you out, you still have a working session",
        "It is required by sshd"
      ],
      "answer": 1,
      "explanation": "A tested fallback prevents a configuration error from cutting off your own access."
    },
    {
      "question": "Which step of troubleshooting comes before changing anything?",
      "options": [
        "Reinstall the system",
        "Disable logging",
        "Gather evidence about the actual symptom"
      ],
      "answer": 2,
      "explanation": "Evidence narrows the hypotheses so the first change is informed rather than random."
    },
    {
      "question": "What is the benefit of making one change at a time?",
      "options": [
        "You can tell which change had the effect and revert it cleanly",
        "Changes are cheaper",
        "It avoids needing logs"
      ],
      "answer": 0,
      "explanation": "Stacked changes hide causes and make rollback difficult."
    },
    {
      "question": "Which is a hardening step that reduces attack surface?",
      "options": [
        "Making home directories world-readable",
        "Disabling unneeded listening services",
        "Using the same password everywhere"
      ],
      "answer": 1,
      "explanation": "Services that are not running cannot be exploited remotely."
    },
    {
      "question": "A service fails with \"No space left on device\". What check comes first?",
      "options": [
        "Changing DNS",
        "Upgrading the kernel",
        "df -h to find the full filesystem"
      ],
      "answer": 2,
      "explanation": "The error is explicit. Confirm which filesystem is full and why."
    },
    {
      "question": "What does sshd -t do?",
      "options": [
        "Tests the configuration for errors without starting a new daemon",
        "Terminates all sessions",
        "Generates new keys"
      ],
      "answer": 0,
      "explanation": "It validates sshd_config syntax so you can fix problems before reloading."
    },
    {
      "question": "What do SELinux and AppArmor provide?",
      "options": [
        "Faster networking",
        "Mandatory access control that confines services",
        "Package signing"
      ],
      "answer": 1,
      "explanation": "They restrict what a process may do regardless of ordinary permissions."
    },
    {
      "question": "What does fail2ban do?",
      "options": [
        "Encrypts the disk",
        "Updates the kernel",
        "Temporarily blocks addresses with repeated failed logins"
      ],
      "answer": 2,
      "explanation": "It reads logs and adds firewall blocks for abusive sources."
    }
  ]
}
---

## In plain words

Hardening is locking doors and windows; troubleshooting is detective work. Both depend on the same habit: know what normal looks like, change one thing, write it down.

## Learn

Professionals separate **hardening** (reducing what can go wrong) from **troubleshooting** (finding out what did). Both depend on the same discipline: know the baseline, change one thing at a time, and write down what you did.

A practical hardening checklist for a server you own:

1. **Update** everything and enable automatic security updates where appropriate.
2. **Reduce exposure:** list listeners with `ss -tulpn` and disable services you do not need. A service that is not running cannot be attacked.
3. **Lock down SSH:** use key authentication, disable password and root login in `/etc/ssh/sshd_config`, keep a second session open while testing so you cannot lock yourself out, then `sshd -t` to validate and reload.
4. **Firewall:** default-deny inbound, allow only what is needed (`ufw`, `firewalld`, or `nftables`).
5. **Least privilege:** separate service accounts, minimal sudo rules, correct file permissions.
6. **Log and watch:** ensure logs are retained and that someone or something reads them.

A repeatable troubleshooting method: **define** the symptom precisely, **gather** evidence (`systemctl status`, `journalctl`, `dmesg`, `ss`, `df`, `free -h`, `top`), **hypothesise** one cause, **test** it with the smallest safe change, and **verify** the symptom is gone. If your change did not help, revert it before trying the next idea; stacked guesses hide the real cause. Check the cheap, common causes first: disk full, out of memory, wrong permissions, expired certificate, changed DNS, a service that is not running.

## Worked example

A web service returns errors. `systemctl status app` says it exited. `journalctl -u app -n 50` shows "No space left on device". `df -h` confirms `/var` is 100% full, and `du` finds a runaway log. Rotating the log and restarting the service resolves it, and a log-rotation rule plus a disk alert prevents recurrence. Notice the order: evidence, then the smallest change, then verification, then prevention.

## Going deeper: mandatory access control, automation and audits

On top of ordinary permissions, Linux offers **mandatory access control**, policies the owner cannot override. **SELinux** is standard on Red Hat-family systems and **AppArmor** on Debian-family ones. Both confine a service to what it needs, so a compromised web server cannot read your home directory. When a service is blocked, check the denial in the logs (`ausearch -m avc` or `journalctl`) and adjust the policy; the common beginner mistake of "setenforce 0" disables protection instead of fixing the cause.

Automate the boring defences. **Unattended upgrades** can apply security updates on a schedule, and **fail2ban** watches logs and temporarily blocks addresses that repeatedly fail to log in. Neither replaces keys-only SSH and a firewall, but they cut noise and risk.

Audit regularly. `lynis audit system` produces a prioritised list of hardening suggestions; `ss -tulpn` lists listeners; `find / -perm -4000 -type f 2>/dev/null` lists setuid programs; `last` and `lastb` show logins and failures. Treat results as a to-do list with reasons, not a score to maximise. Record the baseline you reached in your change log so you can tell later whether something drifted.

## Practice

1. Write the SSH hardening change list for one VM, including how you would avoid locking yourself out.
2. Make a one-page runbook titled "Service will not start" with the first six commands you would run.
3. Break a lab service on purpose (wrong permission on its config file) and time how long it takes you to find it using only logs.

## Common mistake

Skipping the record. Without notes of what you changed, you cannot undo it, explain it to a colleague, or learn from it. Keep a short change log, even for a home lab.
