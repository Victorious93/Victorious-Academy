---
{
  "id": 50,
  "title": "Pi services SSH systemd and backups",
  "level": 9,
  "visual": null,
  "references": [
    "S98",
    "S100",
    "S101",
    "S339"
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
    },
    {
      "question": "What does NoNewPrivileges=true prevent?",
      "options": [
        "The service reading its own files",
        "The process and its children gaining new privileges through execve()",
        "The service listening on a port"
      ],
      "answer": 1,
      "explanation": "It blocks privilege gains such as a setuid program (reference S100)."
    },
    {
      "question": "systemd-analyze verify reported nothing, yet the vncourse user did not exist. What does that show?",
      "options": [
        "The user is created automatically",
        "verify proves the service starts",
        "A clean verify does not prove the service will start"
      ],
      "answer": 2,
      "explanation": "verify checks directives, dependencies and the ExecStart executable, not every path or account (reference S339)."
    },
    {
      "type": "typed",
      "question": "What overall exposure level did systemd-analyze security give the hardened copy? Give the number.",
      "answer": [
        "4.5"
      ],
      "explanation": "It fell from 8.3 EXPOSED to 4.5 OK."
    },
    {
      "question": "Why was the direct request from the client refused while the tunnelled one worked?",
      "options": [
        "The service listens only on 127.0.0.1 on the server",
        "The router drops port 8765",
        "The service needs a password"
      ],
      "answer": 0,
      "explanation": "Through the tunnel the request arrives as a local connection on the server."
    },
    {
      "question": "What does a high systemd-analyze security score prove?",
      "options": [
        "That the service has a vulnerability",
        "Nothing about the code; it estimates how little sandboxing systemd applies",
        "That systemd will refuse to start it"
      ],
      "answer": 1,
      "explanation": "It is a heuristic about systemd's own sandboxing only (reference S339)."
    },
    {
      "type": "multi",
      "question": "Which did the lab's restore test check?",
      "options": [
        "The archive's checksum",
        "That the restored tree matched the source tree",
        "That the Pi's operating system was backed up",
        "That a cut-short copy is detected"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The backup covered the service only, not the OS, host keys or data."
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

## Read what the unit file promises

A **unit file** is systemd's description of something it manages, and `[Service]` lines in it set how the process runs. The course's `pi/course-service.service`, which the kit README installs as `vncourse.service`, uses these settings from the systemd execution manual (reference S100):

- **User= and Group=:** the UNIX user and group the process runs as, here the dedicated `vncourse` account rather than root.
- **NoNewPrivileges=true:** the process and its children can never gain new privileges through `execve()`, so a setuid program cannot lift them back to root.
- **ProtectSystem=strict:** the whole file system is mounted read-only for the service, apart from the kernel's API file systems.
- **ProtectHome=true:** `/home`, `/root` and `/run/user` are made empty and inaccessible to it.
- **PrivateTmp=true:** the service cannot see other programs' temporary files.

Two `systemd-analyze` commands check a unit without starting it (reference S339). `verify` reports unknown sections and directives, missing dependencies and `ExecStart=` commands that are missing or not executable. `security` gives an **exposure** estimate from 0.0 to 10.0, where a high number means little sandboxing. Its manual is clear that this is a heuristic: it only looks at the sandboxing that systemd itself provides, and a high score does not prove the service is vulnerable. With `--offline=yes` it reads the unit file directly instead of asking the running systemd.

## Worked example

No Raspberry Pi was available when this lesson was revised, so the course checked the unit file with `systemd-analyze` on the lab VM and ran the service in the course's network namespaces, with `vn-server` playing the Pi. Run this as root in the disposable VM from the `labkit` directory. The first block checks the unit and a hardened copy of it. The hardened copy adds seven lines after `PrivateTmp=true` and is only written to `/tmp`:

```sh
cp pi/course-service.service /tmp/vncourse.service
systemd-analyze verify /tmp/vncourse.service && echo "verify: no problems reported"
systemd-analyze security --offline=yes /tmp/vncourse.service | tail -1
sed '/^PrivateTmp=true/a PrivateDevices=true\nProtectKernelTunables=true\nProtectKernelModules=true\nProtectControlGroups=true\nRestrictAddressFamilies=AF_INET AF_INET6\nCapabilityBoundingSet=\nUMask=0077' pi/course-service.service > /tmp/vncourse-hardened.service
systemd-analyze verify /tmp/vncourse-hardened.service && echo "verify: no problems reported"
systemd-analyze security --offline=yes /tmp/vncourse-hardened.service | tail -1
rm /tmp/vncourse.service /tmp/vncourse-hardened.service
```

When this was run for the course, with systemd 255, it printed:

```text
Binding to IPv6 address not available since kernel does not support IPv6.
verify: no problems reported
→ Overall exposure level for vncourse.service: 8.3 EXPOSED :-(
Binding to IPv6 address not available since kernel does not support IPv6.
verify: no problems reported
→ Overall exposure level for vncourse-hardened.service: 4.5 OK :-)
```

The two lines about IPv6 come from the lab VM's kernel, which has no IPv6; a Pi with IPv6 will not print them. `verify` reported nothing for either file, even though the lab VM had no `vncourse` user and no `/opt/vn-course` directory. It checked that `/usr/bin/python3` exists and is executable, but not the script path in its arguments, so a clean `verify` does not prove the service will start. The exposure estimate fell from 8.3 to 4.5. Each added line removes something the service never needs: hardware devices, kernel tunables and modules, the control-group file system, socket types other than IPv4 and IPv6, every capability, and world-readable new files. The hardened copy was only scored, not run, because the lab VM has no running systemd. Try it on your Pi with `systemctl restart` and a health request before you keep it.

The second block runs the teaching service bound to loopback on the stand-in Pi, tries it directly from the client, and then reaches it through an SSH local forward. The SSH server uses a throwaway host key and client key:

```sh
python3 labs/netlab.py up
K=$PWD; W=$(mktemp -d /root/vn-ssh.XXXX)
ssh-keygen -q -t ed25519 -N '' -f $W/host_ed25519
ssh-keygen -q -t ed25519 -N '' -f $W/client_key
cp $W/client_key.pub $W/authorized_keys
printf 'ListenAddress 10.20.0.10\nHostKey %s/host_ed25519\nPidFile %s/sshd.pid\nPasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\nAuthorizedKeysFile %s/authorized_keys\n' $W $W $W > $W/sshd_config
ip netns exec vn-server /usr/sbin/sshd -f $W/sshd_config
ip netns exec vn-server python3 $K/labs/local_service.py --host 127.0.0.1 --port 8765 >/dev/null 2>&1 & SVC=$!
sleep 1
ip netns exec vn-client ssh-keyscan -t ed25519 10.20.0.10 2>/dev/null > $W/known_hosts
echo "--- listening sockets on the server"
ip netns exec vn-server ss -ltnH | awk '{print $4}' | sort
echo "--- direct request from the client"
ip netns exec vn-client curl --noproxy "*" -sS -m 3 http://10.20.0.10:8765/health || echo "curl exit $?"
echo "--- the same request through an SSH local forward"
ip netns exec vn-client ssh -i $W/client_key -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$W/known_hosts -o ExitOnForwardFailure=yes -N -L 8765:127.0.0.1:8765 root@10.20.0.10 & FWD=$!
sleep 2
ip netns exec vn-client curl --noproxy "*" -sS -m 3 http://127.0.0.1:8765/health
kill $FWD $SVC $(cat $W/sshd.pid); rm -rf $W
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
--- listening sockets on the server
10.20.0.10:22
127.0.0.1:8765
--- direct request from the client
curl: (7) Failed to connect to 10.20.0.10 port 8765 after 0 ms: Couldn't connect to server
curl exit 7
--- the same request through an SSH local forward
{"status": "victorious-course-ok", "uptime_seconds": 3.07}
```

The listening sockets explain the rest. SSH listens on the server's network address, but the service listens only on `127.0.0.1`, so the direct request was refused (curl exit 7). Through the tunnel, the same request reached the service as a local connection on the server and returned the course marker. Nothing about the service changed between the two requests; only the path did.

The third block makes a backup of the service's source and unit file, proves it by restoring into an empty directory, and then shows what a damaged copy looks like:

```sh
python3 labs/netlab.py up
K=$PWD; W=$(mktemp -d /root/vn-backup.XXXX); cd $W
mkdir -p pi/opt/vn-course pi/etc/systemd/system
cp $K/labs/local_service.py pi/opt/vn-course/
cp $K/pi/course-service.service pi/etc/systemd/system/vncourse.service
tar -C pi --sort=name --owner=0 --group=0 --mtime=2026-01-01 -czf backup.tar.gz opt etc
sha256sum backup.tar.gz > backup.sha256
echo "--- archive contents"
tar -tzf backup.tar.gz
echo "--- restore test into an empty directory"
sha256sum -c backup.sha256
mkdir restore && tar -C restore -xzf backup.tar.gz
diff -r pi restore && echo "restored tree matches the source tree"
echo "--- a copy of the backup that was cut short"
head -c 600 backup.tar.gz > short.tar.gz
tar -tzf short.tar.gz >/dev/null 2>&1 || echo "tar -tzf on the short copy failed, exit status $?"
cd $K; rm -rf $W
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
--- archive contents
opt/
opt/vn-course/
opt/vn-course/local_service.py
etc/
etc/systemd/
etc/systemd/system/
etc/systemd/system/vncourse.service
--- restore test into an empty directory
backup.tar.gz: OK
restored tree matches the source tree
--- a copy of the backup that was cut short
tar -tzf on the short copy failed, exit status 2
```

A backup is only proven by a restore. Here the checksum matched, the restored tree was identical to the source tree, and a copy cut short at 600 bytes was caught by `tar -tzf`, which failed with exit status 2. This backup covers the service, not the Pi: it has no operating system, no SSH host keys and no application data.

## Practice

Stop and restart only this practice service, inspect its logs and verify the expected marker through the tunnel. Back up its source and unit file, then rebuild on a spare image or VM. Record whether application data needs separate backup. Do not call a copied source file a complete OS backup.

On your Pi, run `systemd-analyze security vncourse.service` and keep the overall line with your service record. If you try the hardened lines, record the score before and after and the health request that showed the service still works.


## Common mistake

Running everything as root simplifies some permission errors by granting excessive authority. Fix ownership and required access instead.

## Evidence to keep

A service unit, startup test, authenticated access path and restore record. Reading: S98, S100, S101. Further reading: S339.
