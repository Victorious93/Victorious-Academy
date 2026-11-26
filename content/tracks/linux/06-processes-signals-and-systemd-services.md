---
{
  "id": 6,
  "title": "Processes, signals and systemd services",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which signal can a process NOT catch or ignore?",
      "options": [
        "SIGTERM",
        "SIGKILL",
        "SIGHUP"
      ],
      "answer": 1,
      "explanation": "SIGKILL is handled by the kernel directly, so the process gets no chance to clean up."
    },
    {
      "question": "What does systemctl enable ssh do?",
      "options": [
        "Starts the service now only",
        "Deletes the service",
        "Configures it to start at boot"
      ],
      "answer": 2,
      "explanation": "enable creates the boot-time link. Use start to run it immediately, or enable --now for both."
    },
    {
      "question": "Which command shows logs for one systemd unit?",
      "options": [
        "journalctl -u ssh",
        "cat /dev/ssh",
        "ps -u ssh"
      ],
      "answer": 0,
      "explanation": "journalctl -u filters the journal to a given unit."
    },
    {
      "question": "Why try kill (SIGTERM) before kill -9?",
      "options": [
        "-9 is not allowed for normal users",
        "TERM lets the program clean up and exit properly",
        "TERM is always faster"
      ],
      "answer": 1,
      "explanation": "A graceful exit flushes data and releases locks. KILL skips that."
    },
    {
      "question": "What does Ctrl+Z do in a terminal?",
      "options": [
        "Quits the shell",
        "Clears the screen",
        "Suspends the foreground job"
      ],
      "answer": 2,
      "explanation": "It sends a stop signal. Use bg to continue it in the background or fg to bring it back."
    },
    {
      "question": "What must you run after creating or editing a systemd unit file?",
      "options": [
        "systemctl daemon-reload",
        "reboot twice",
        "apt update"
      ],
      "answer": 0,
      "explanation": "systemd needs to re-read unit definitions from disk."
    },
    {
      "question": "What does a cron schedule of */5 * * * * mean?",
      "options": [
        "At 5 a.m. daily",
        "Every five minutes",
        "Once every five hours"
      ],
      "answer": 1,
      "explanation": "The step value */5 in the minute field runs the job every five minutes."
    }
  ]
}
---

## In plain words

A process is a worker doing a job, a signal is a note you pass to that worker, and systemd is the shift manager who starts the night staff, restarts anyone who collapses and keeps a logbook.

## Learn

A **process** is a running program with a PID, an owner, memory and open files. `ps aux` lists them, `top` or `htop` shows them live, and `pgrep name` finds PIDs by name. Every process except the first has a **parent**, which forms a tree you can see with `ps -ef --forest`.

You control processes with **signals**. `SIGTERM` (15) politely asks a process to exit and is the default of `kill PID`. `SIGKILL` (9) cannot be caught and removes the process immediately without cleanup. `SIGHUP` (1) traditionally asks a daemon to reload configuration. Use TERM first; reach for KILL only when TERM fails, because KILL skips the program's chance to flush data and remove lock files. In a terminal, Ctrl+C sends SIGINT and Ctrl+Z suspends a job (`bg` and `fg` resume it).

Most modern distributions use **systemd** to start and supervise background services, called **units**. `systemctl status ssh`, `start`, `stop`, `restart`, `enable` (start at boot) and `disable` manage them, and `journalctl -u ssh` reads their logs. Service names differ by distribution (`ssh` on Debian-family, `sshd` on many others).

## Worked example

```bash
sleep 300 &            # start a background job
jobs                   # list it
pgrep sleep            # its PID
kill $(pgrep sleep)    # SIGTERM
systemctl status systemd-journald --no-pager   # inspect a real service
```

## Going further: reading process state

`ps` and `top` show a one-letter **state** for each process, and it tells you what the process is doing. **R** is running or ready to run. **S** is sleeping, waiting for an event, which is the normal state of most processes. **D** is uninterruptible sleep, usually waiting on disk or network I/O, and many processes stuck in D point to a storage or mount problem. **T** is stopped (by a signal or by Ctrl+Z). **Z** is a **zombie**: a finished process whose parent has not collected its exit status yet. A few zombies are harmless; thousands signal a buggy parent.

**Priority** matters too. `nice` values range from -20 (high priority) to 19 (low); start a background job politely with `nice -n 10 command`, change a running one with `renice`. For services, systemd can set limits in a unit file (such as `MemoryMax=` and `CPUQuota=`), which stops one misbehaving service from starving the machine. When a service keeps dying, `systemctl status` shows the last exit code and `journalctl -u name -b` shows why; do not just keep restarting it.

## Going deeper: writing a service and scheduling work

A systemd service is a short text file, normally in `/etc/systemd/system/`:

```ini
[Unit]
Description=Lab health check
After=network-online.target

[Service]
ExecStart=/usr/local/bin/health-check.sh
User=healthcheck
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

After creating or editing a unit run `sudo systemctl daemon-reload`, then `enable --now`. `Restart=on-failure` restarts a crashing service, and `User=` runs it unprivileged, which is good hygiene. To run something on a schedule, use either **cron** (`crontab -e`, with five time fields such as `*/5 * * * *` for every five minutes) or a systemd **timer**, which integrates with the journal and can catch up after downtime.

For long jobs over SSH, a dropped connection kills ordinary shell jobs. Use `nohup command &` for simple cases, or a terminal multiplexer such as `tmux`, which keeps sessions alive and lets you reattach. Remember: a background job you cannot see is a job you forget, so list them with `jobs` and `systemctl list-timers`.

## Practice

1. Find the process using the most memory with `ps aux --sort=-%mem | head -5`.
2. Start `sleep 1000`, suspend it with Ctrl+Z, resume it in the background with `bg`, then terminate it.
3. List enabled services: `systemctl list-unit-files --state=enabled`. Which ones do you not recognise? Look each up before changing anything.

## Common mistake

Reaching for `kill -9` first. A force-killed database or editor can leave corrupted or locked files. Try `kill` (TERM), wait, check, and only then escalate.
