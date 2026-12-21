---
{
  "id": 4,
  "title": "Compose files: services that restart",
  "tier": "Intermediate",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S423",
    "S425",
    "S426"
  ],
  "quiz": [
    {
      "question": "Why is `compose.yaml` better than typing long `docker run` commands from memory?",
      "options": [
        "It removes the need for passwords",
        "It stores services, ports, networks, and volumes in one versioned file you can recreate cleanly",
        "It automatically exposes your services to the public internet"
      ],
      "answer": 1,
      "explanation": "A Compose file documents your exact stack so `docker compose up -d` reproduces the same setup every time."
    },
    {
      "question": "What does `restart: unless-stopped` do after a power outage and host reboot?",
      "options": [
        "Deletes the container so you start fresh",
        "Automatically starts the service again unless you manually stopped it earlier",
        "Prevents the container from ever being stopped"
      ],
      "answer": 1,
      "explanation": "`unless-stopped` brings services back after a crash or host reboot, while still respecting a manual `docker compose stop`."
    },
    {
      "question": "Which Compose section keeps database or dashboard data safe when you recreate a container?",
      "type": "typed",
      "answer": [
        "volumes",
        "named volumes",
        "volume"
      ],
      "explanation": "Named `volumes` store persistent data outside the container's ephemeral writable layer."
    },
    {
      "question": "Which two practices keep a Compose stack clean and secure?",
      "type": "multi",
      "options": [
        "Put secrets in a local .env file excluded from Git, never hardcoded in shared YAML",
        "Bind published ports to your private LAN IP or 127.0.0.1",
        "Commit admin passwords into a public Git repository",
        "Use docker compose down -v every day to wipe your volumes"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Keeping secrets out of versioned YAML and restricting port bindings protects your stack; never run `down -v` unless you want to delete volumes."
    },
    {
      "question": "Order the steps to safely update a Compose service without losing its named volume.",
      "type": "order",
      "items": [
        "Back up the named volume data first",
        "Update the pinned image tag in compose.yaml",
        "Run docker compose pull to fetch the new image",
        "Run docker compose up -d to recreate only the changed container"
      ],
      "explanation": "Back up first, update the pinned tag, pull the image, and run `docker compose up -d` (never `down -v`)."
    }
  ]
}
---

## Describe your stack in one file

Typing five `docker run` commands by hand invites typos—and leaves your services dark after a power blink. **Docker Compose** defines your services, private networks, restart policies, and named **volumes** in one readable `compose.yaml` file you can back up and reuse.

**You'll learn** to read and validate a small two-service Compose file that survives a host restart. Evidence: **simulated** with a desk-checked Compose snippet, not verified on physical homelab hardware.

## Read a working two-service `compose.yaml`

```yaml
services:
  broker:
    image: eclipse-mosquitto:2.0
    restart: unless-stopped
    ports: ["192.168.50.10:1883:1883"]
    volumes:
      - mosquitto_data:/mosquitto/data
  dashboard:
    image: grafana/grafana:11.4.0
    restart: unless-stopped
    ports: ["192.168.50.10:3000:3000"]
    volumes:
      - grafana_data:/var/lib/grafana
volumes:
  mosquitto_data:
  grafana_data:
```

Both services bind strictly to the private LAN IP (`192.168.50.10`), pin image versions so upgrades never surprise you, set `restart: unless-stopped`, and store persistent state in named volumes outside the container layer.

## Predict first: what survives `docker compose down`?

Knowing which commands keep data and which ones erase it is essential before touching a live stack.

::: {.vblock data-type="predict" data-id="hl4-c2"}
You run docker compose down (without -v), then docker compose up -d. What happens to grafana_data?

- The named volume is wiped immediately
- The named volume stays intact and reattaches to the new container
- Compose deletes compose.yaml

```json
{
  "prompt": "You run docker compose down (without -v), then docker compose up -d. What happens to grafana_data?",
  "options": [
    "The named volume is wiped immediately",
    "The named volume stays intact and reattaches to the new container",
    "Compose deletes compose.yaml"
  ],
  "answer": 1,
  "why": "Plain docker compose down removes containers and networks but preserves named volumes. Adding -v deletes named volumes—use it with care."
}
```
:::

## Quick check: restart policy

A real homelab must recover cleanly after an unexpected reboot without forcing you to SSH in and start every container manually.

::: {.vblock data-type="microcheck" data-id="hl4-c3"}
Why do homelab stacks usually prefer restart: unless-stopped over restart: no?

```json
{
  "type": "single",
  "question": "Why do homelab stacks usually prefer restart: unless-stopped over restart: no?",
  "options": [
    "Services automatically come back after a crash or power-outage reboot",
    "It skips image verification",
    "It doubles container RAM"
  ],
  "answer": 0,
  "explanation": "With unless-stopped, your broker and dashboard recover automatically after a reboot unless you stopped them on purpose."
}
```
:::

## Break it & fix it: missing volume wipes dashboard

A learner edits `compose.yaml` for a new sensor dashboard. After recreating the container to apply an update, every saved chart vanishes. Inspect their service block below:

```yaml
  dashboard:
    image: grafana/grafana:11.4.0
    restart: unless-stopped
    ports: ["192.168.50.10:3000:3000"]
```

::: {.vblock data-type="fault-finder" data-id="hl4-c4"}
Fault options: 1) Port 3000 blocked by DNS, 2) No named volume mounted at /var/lib/grafana, 3) restart: unless-stopped deletes charts.

```json
{
  "prompt": "Why did recreating the dashboard container erase all saved charts?",
  "faults": [
    "Port 3000 is blocked by DNS",
    "No named volume is mounted at /var/lib/grafana, so state lived in the ephemeral layer",
    "restart: unless-stopped deletes charts on reboot"
  ],
  "answer": 1,
  "fix": "Add a named volume mapping (- grafana_data:/var/lib/grafana) and declare grafana_data under top-level volumes."
}
```
:::

## Quick check: Compose service networking

Compose automatically creates a private bridge network for the project, so services talk to each other internally by name without opening extra host ports.

::: {.vblock data-type="microcheck" data-id="hl4-c5"}
What hostname can dashboard use inside the Compose network to reach the broker service?

```json
{
  "type": "typed",
  "question": "What hostname can dashboard use inside the Compose network to reach the broker service?",
  "answer": [
    "broker"
  ],
  "explanation": "Docker Compose provides internal DNS on its project network so containers resolve each other by service name (broker)."
}
```
:::

## Common mistake

Running `docker compose down -v` when you only meant to restart a service. That `-v` flag deletes named volumes and wipes your data. Use `docker compose restart` or `docker compose up -d` instead, and keep `.env` secrets with strong unique passwords out of Git.

**If you want real hardware (optional):** run `docker compose config` on a Linux VM or Pi to validate YAML syntax before `up -d`. This lesson is 100% completable offline.
