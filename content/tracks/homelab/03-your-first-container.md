---
{
  "id": 3,
  "title": "Your first container",
  "tier": "Beginner",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S314",
    "S424",
    "S426"
  ],
  "quiz": [
    {
      "question": "In `docker run -d --name lab-web -p 127.0.0.1:8080:80 nginx:1.27-alpine`, what does `127.0.0.1:8080:80` do?",
      "options": [
        "Publishes the container's port 80 only on the host's loopback port 8080",
        "Opens port 8080 to the entire public internet",
        "Deletes the container after 80 seconds"
      ],
      "answer": 0,
      "explanation": "Prefixing the publish flag with 127.0.0.1 (or your private LAN IP) binds the port locally instead of on every interface."
    },
    {
      "question": "Which command shows the stdout/stderr output of a running or stopped container named `lab-web`?",
      "type": "typed",
      "answer": [
        "docker logs lab-web",
        "docker logs"
      ],
      "explanation": "`docker logs lab-web` prints the container's log stream so you can see startup errors without guessing."
    },
    {
      "question": "What happens to files written inside a container's writable layer when you run `docker rm lab-web`?",
      "options": [
        "They are permanently backed up to the host desktop",
        "They are deleted along with the container unless stored in a volume or bind mount",
        "They automatically copy into the image"
      ],
      "answer": 1,
      "explanation": "A container's writable layer is ephemeral. Persistent data belongs in a named volume (covered in Lesson 4)."
    },
    {
      "question": "Place these container lifecycle actions in the cleanest troubleshooting order.",
      "type": "order",
      "items": [
        "Check running and stopped containers with docker ps -a",
        "Read error output with docker logs <name>",
        "Inspect port bindings and IP with docker inspect <name>",
        "Fix the bad flag, then recreate the container cleanly"
      ],
      "explanation": "Check status first, read logs for the error, inspect config if needed, then recreate cleanly."
    },
    {
      "question": "Which two flags make `docker run` safer and easier to manage?",
      "type": "multi",
      "options": [
        "Pinning a specific image tag like nginx:1.27-alpine instead of guessing",
        "Binding -p to 127.0.0.1 or a private LAN IP rather than exposing externally",
        "Adding --privileged to every web server",
        "Running unknown images downloaded from random forums"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Pinning image tags and restricting port bindings keep behavior predictable and LAN-only."
    }
  ]
}
---

## Start, inspect, and stop one service

A **container image** is a read-only template; a **container** is a running instance of that image. Once you know five core commands—`run`, `ps`, `logs`, `inspect`, and `stop`—you can start local services and diagnose almost any startup failure without guessing.

**You'll learn** to read simulated container terminal output and spot a bad port binding. Evidence: **simulated** with bundled terminal output, not verified on physical homelab hardware.

## Simulated terminal: launch and inspect

Here is a bundled **simulated** session starting a local web container bound strictly to loopback (`127.0.0.1`) so it stays off the public internet. Notice the pinned version tag (`1.27-alpine`) and the readable container name (`lab-web`):

```text
$ docker run -d --name lab-web -p 127.0.0.1:8080:80 nginx:1.27-alpine
8f3c2a19d4e0...
$ docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
NAMES     STATUS          PORTS
lab-web   Up 12 seconds   127.0.0.1:8080->80/tcp
$ docker logs --tail 2 lab-web
/docker-entrypoint.sh: Configuration complete; ready for start up
127.0.0.1 - - [21/Dec/2026:12:00:05 +0000] "GET / HTTP/1.1" 200 615
```

## Predict first: what if you omit the IP in `-p 8080:80`?

Port publishing is where beginners accidentally expose a private test service to every interface on the host.

::: {.vblock data-type="predict" data-id="hl3-c2"}
By default in Docker, what does -p 8080:80 (with no IP prefix) bind to?

- Only 127.0.0.1 (localhost)
- All host interfaces (0.0.0.0), which can also bypass some host firewall chains
- No interfaces until you reboot

```json
{
  "prompt": "By default in Docker, what does -p 8080:80 (with no IP prefix) bind to?",
  "options": [
    "Only 127.0.0.1 (localhost)",
    "All host interfaces (0.0.0.0), which can also bypass some host firewall chains",
    "No interfaces until you reboot"
  ],
  "answer": 1,
  "why": "Docker publishes to 0.0.0.0 by default. Prefixing 127.0.0.1: or your private LAN IP keeps the service strictly where you intend."
}
```
:::

## Quick check: read the `docker ps` line

In Docker port syntax, the host side always sits on the left of the colon and the container's internal port sits on the right.

::: {.vblock data-type="microcheck" data-id="hl3-c3"}
In 127.0.0.1:8080->80/tcp, which port number do you open on the host?

```json
{
  "type": "typed",
  "question": "In 127.0.0.1:8080->80/tcp, which port number do you open on the host?",
  "answer": [
    "8080"
  ],
  "numeric": true,
  "explanation": "The left side (8080) is the host port; the right side (80) is the container's internal port."
}
```
:::

## Break it & fix it: container exits immediately

A simulated container `lab-api` vanishes from `docker ps`. Running `docker ps -a` shows `Exited (1) 3 seconds ago`, and `docker logs lab-api` prints `Error: bind: address already in use (:8080)`. Always read logs before recreating a container.

::: {.vblock data-type="fault-finder" data-id="hl3-c4"}
Fault options: 1) Host kernel lacks TCP, 2) Another service on the host is already using port 8080, 3) Image has no /tmp folder.

```json
{
  "prompt": "Why did lab-api exit immediately?",
  "faults": [
    "The host Linux kernel does not support TCP",
    "Another service on the host is already using port 8080",
    "The container image has no /tmp folder"
  ],
  "answer": 1,
  "fix": "Publish lab-api on a free host port (for example 127.0.0.1:8081:8080) or stop the conflicting service first."
}
```
:::

## Core five-command cheatsheet

Keep these five read-and-control commands handy whenever a local container misbehaves. Together they cover status, errors, configuration, clean shutdown, and cleanup without touching other services on the host:

::: {.vblock data-type="cheatsheet" data-id="hl3-c5"}
- `docker ps -a` — list running **and** exited containers.
- `docker logs <name>` — read startup errors and request logs.
- `docker inspect <name>` — view mounts, IP, and exact port mappings.
- `docker stop <name>` — send SIGTERM for a clean shutdown.
- `docker rm <name>` — remove a stopped container (ephemeral layer is deleted).
:::

## Quick check: ephemeral storage

Containers are meant to be disposable so upgrades stay painless, which means any file written inside the container itself is temporary.

::: {.vblock data-type="microcheck" data-id="hl3-c6"}
You edit a config file inside a running container, then remove and recreate the container. What happens to your edit?

```json
{
  "type": "single",
  "question": "You edit a config file inside a running container, then remove and recreate the container. What happens to your edit?",
  "options": [
    "It is lost unless the path was mounted to a volume or host file",
    "Docker emails you a copy",
    "It overwrites the upstream image automatically"
  ],
  "answer": 0,
  "explanation": "Changes inside a container's writable layer disappear on removal. Always store data and config outside the container."
}
```
:::

## Common mistake

Running `docker ps` without `-a` and thinking a crashed container never existed. Crashed containers stay visible under `docker ps -a`, and `docker logs` tells you why they stopped. Never expose test containers directly to the public internet, and protect any login with a strong unique password.

**If you want real hardware (optional):** install Docker Engine on a Linux VM or Raspberry Pi and test `nginx:1.27-alpine` on `127.0.0.1:8080`. The bundled logs above let you complete this lesson offline.
