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
        "It is required by sshd",
        "In case the new configuration locks you out, you still have a working session"
      ],
      "answer": 2,
      "explanation": "A tested fallback prevents a configuration error from cutting off your own access."
    },
    {
      "question": "Which step of troubleshooting comes before changing anything?",
      "options": [
        "Gather evidence about the actual symptom",
        "Reinstall the system",
        "Disable logging"
      ],
      "answer": 0,
      "explanation": "Evidence narrows the hypotheses so the first change is informed rather than random."
    },
    {
      "question": "What is the benefit of making one change at a time?",
      "options": [
        "Changes are cheaper",
        "You can tell which change had the effect and revert it cleanly",
        "It avoids needing logs"
      ],
      "answer": 1,
      "explanation": "Stacked changes hide causes and make rollback difficult."
    },
    {
      "question": "Which is a hardening step that reduces attack surface?",
      "options": [
        "Making home directories world-readable",
        "Using the same password everywhere",
        "Disabling unneeded listening services"
      ],
      "answer": 2,
      "explanation": "Services that are not running cannot be exploited remotely."
    },
    {
      "question": "A service fails with \"No space left on device\". What check comes first?",
      "options": [
        "df -h to find the full filesystem",
        "Changing DNS",
        "Upgrading the kernel"
      ],
      "answer": 0,
      "explanation": "The error is explicit. Confirm which filesystem is full and why."
    },
    {
      "question": "What does sshd -t do?",
      "options": [
        "Terminates all sessions",
        "Tests the configuration for errors without starting a new daemon",
        "Generates new keys"
      ],
      "answer": 1,
      "explanation": "It validates sshd_config syntax so you can fix problems before reloading."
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

## Practice

1. Write the SSH hardening change list for one VM, including how you would avoid locking yourself out.
2. Make a one-page runbook titled "Service will not start" with the first six commands you would run.
3. Break a lab service on purpose (wrong permission on its config file) and time how long it takes you to find it using only logs.

## Common mistake

Skipping the record. Without notes of what you changed, you cannot undo it, explain it to a colleague, or learn from it. Keep a short change log, even for a home lab.
