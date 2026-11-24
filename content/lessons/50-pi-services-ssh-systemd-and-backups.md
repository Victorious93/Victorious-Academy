---
{
  "id": 50,
  "title": "Pi services SSH systemd and backups",
  "level": 9,
  "visual": null,
  "references": [
    "S98",
    "S100",
    "S101"
  ],
  "quiz": [
    {
      "question": "Why bind the practice Pi service to loopback and use SSH forwarding?",
      "options": [
        "To provide authenticated access without broad unauthenticated exposure",
        "To avoid needing an SSH account",
        "To make HTTP itself encrypted everywhere"
      ],
      "answer": 0,
      "explanation": "The SSH tunnel protects that access path while the teaching endpoint remains local."
    },
    {
      "question": "What should a service restore test include?",
      "options": [
        "Source, configuration, identity and a known-content check",
        "Only restarting the browser",
        "Only copying its icon"
      ],
      "answer": 0,
      "explanation": "A reproducible service needs its operating prerequisites and outcome verified."
    },
    {
      "question": "Does a command in an SSH window necessarily start after reboot?",
      "options": [
        "No",
        "Yes",
        "Only on Pi 5"
      ],
      "answer": 0,
      "explanation": "Persistent supervision requires an appropriate service configuration."
    }
  ]
}
---

## Learn

Run a small service under an unprivileged account. Separate local binding from remote exposure. Test startup, failure and restore.

## Turn a demonstration into a maintainable endpoint

A service needs an execution identity, a listening address, a port, logs, persistent data and a recovery process. A command started in an SSH window may stop when the session ends and will not necessarily return after a reboot. systemd can supervise a defined service, while file permissions constrain what it can read and modify.

The included `pi/course-service.service` runs the local teaching service as a dedicated `vncourse` user. It binds to loopback by default. The bundled installer instructions create its directory and account, but you should review them before use. The service has no authentication and is intended for practice, so the default remote workflow uses an SSH local forward rather than exposing it to the entire LAN.

From your admin computer, an SSH forward maps local port 8765 to loopback port 8765 on the Pi. The service can remain bound to Pi loopback while the authenticated SSH connection carries your requests. The SSH server still needs appropriate management policy and account security.

## Worked procedure

After deploying the documented service on the Pi:

```bash
systemctl status vncourse --no-pager
journalctl -u vncourse --since today --no-pager
curl --max-time 3 http://127.0.0.1:8765/health
```

On the admin computer, replace the user and address with verified values:

```bash
ssh -N -L 8765:127.0.0.1:8765 YOUR_USER@PI_ADDRESS
```

Use another local terminal or browser to request `http://127.0.0.1:8765/health`. Keep the forwarding session open during the test. A port already in use on the admin computer requires choosing another local port and changing the local request accordingly.

## Practice

Stop and restart only this practice service, inspect its logs and verify the expected marker through the tunnel. Back up its source and unit file, then rebuild on a spare image or VM. Record whether application data needs separate backup. Do not call a copied source file a complete OS backup.

## Common mistake

Running everything as root simplifies some permission errors by granting excessive authority. Fix ownership and required access instead.

## Evidence to keep

A service unit, startup test, authenticated access path and restore record. Reading: S98, S100, S101.
