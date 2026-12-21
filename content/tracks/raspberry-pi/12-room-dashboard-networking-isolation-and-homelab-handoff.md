---
{
  "id": 12,
  "title": "Room dashboard 5: networking, isolation and Homelab handoff",
  "tier": "Pro",
  "format": "cards",
  "hook": "Keep the Pi dashboard LAN-only with UFW and SSH hygiene, then hand off to Homelab.",
  "references": [
    "S98",
    "S101",
    "S217",
    "S278",
    "S421",
    "S415"
  ],
  "quiz": [
    {
      "question": "Why should your Pi's Mosquitto broker (1883) and local dashboard (8080) stay LAN-only instead of port-forwarded to the public internet?",
      "options": [
        "Port forwarding exposes unencrypted local services to constant internet-wide scanning and attacks",
        "Home routers cannot forward TCP port 8080",
        "Mosquitto stops working if a router has internet access",
        "LAN-only services use less microSD space"
      ],
      "answer": 0,
      "explanation": "Keeping lab services off the public internet removes direct internet attack surface; if you ever need remote access later, use a VPN."
    },
    {
      "type": "multi",
      "question": "Which three controls keep a local Raspberry Pi dashboard safely isolated on a home LAN?",
      "options": [
        "Allow only SSH (22), MQTT (1883), and dashboard (8080) from your LAN subnet in UFW",
        "Verify open sockets with ss -tulpn and disable unused services",
        "Keep router port forwarding disabled and use SSH keys instead of passwords",
        "Put the Pi in the router's DMZ so every port is open to the internet"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Default-deny firewall rules scoped to the LAN, socket audits, key-based SSH, and zero router port forwards keep the Pi private."
    },
    {
      "type": "order",
      "question": "Order these steps to lock down the Pi's firewall safely over SSH.",
      "items": [
        "Inspect listening ports with ss -tulpn",
        "Add the UFW allow rule for SSH (port 22) BEFORE enabling UFW",
        "Add LAN-only allow rules for MQTT (1883) and dashboard (8080)",
        "Enable UFW and test SSH and the dashboard from another LAN device"
      ],
      "explanation": "Always allow SSH before enabling a default-deny firewall so you do not lock yourself out."
    },
    {
      "type": "typed",
      "question": "Which Linux command lists listening TCP and UDP sockets along with the process using each port (with -tulpn flags)?",
      "answer": [
        "ss -tulpn"
      ],
      "explanation": "ss -tulpn displays TCP (-t) and UDP (-u) listening (-l) sockets with numeric ports (-n) and process names (-p)."
    },
    {
      "question": "How does this Raspberry Pi dashboard hand off to Part 3 (Homelab) of the cross-track chain?",
      "options": [
        "The Pi's LAN-only MQTT stream, systemd lifecycle, and backup/restore habits become the foundation for self-hosted homelab services",
        "The Homelab track deletes the ESP32 and Pi projects completely",
        "You must publish your Pi dashboard publicly to start Homelab",
        "Homelab replaces Linux with a microcontroller"
      ],
      "answer": 0,
      "explanation": "Part 3 (Homelab) builds directly on the LAN-only Pi dashboard, service recovery, and backup/restore discipline you proved here."
    }
  ]
}
---

## Keep the dashboard private on your LAN

Your Pi now receives ESP32 readings over Mosquitto, displays live vs. stale status, and survives a restore drill. The last step before handing off to **Homelab (Part 3)** is **isolation**: keep every lab port on your local network and off the public internet.

**You'll learn** how to audit listening sockets, scope UFW rules to your LAN, and hand off cleanly to Homelab. Evidence: **simulated / desk-checked** network topology and firewall rules.

## Try it first: inspect the LAN-only topology

Tap the links in this **simulated** home lab topology. Notice the ESP32 and your laptop reach the Pi on the LAN, while inbound public internet traffic stops at the router.

::: {.vblock data-type="topology" data-id="pi12-c2t"}
Tap any link to disconnect or reconnect it, and verify local paths stay private.

```json
{
  "title": "LAN-only Pi dashboard topology",
  "instructions": "Tap any link to disconnect or reconnect it, then watch which paths stay reachable.",
  "nodes": [
    {"id": "esp32", "label": "ESP32 Sensor", "zone": "LAN"},
    {"id": "ap", "label": "LAN Switch / AP", "zone": "LAN"},
    {"id": "pi", "label": "Pi Broker + Dash", "zone": "LAN"},
    {"id": "laptop", "label": "Your Laptop", "zone": "LAN"},
    {"id": "router", "label": "Router (No Port Fwd)", "zone": "WAN"}
  ],
  "links": [
    {"id": "esp-ap", "from": "esp32", "to": "ap", "label": "Wi-Fi LAN", "up": true},
    {"id": "ap-pi", "from": "ap", "to": "pi", "label": "1883 / 8080", "up": true},
    {"id": "ap-lap", "from": "ap", "to": "laptop", "label": "SSH 22 / HTTP 8080", "up": true},
    {"id": "ap-rtr", "from": "ap", "to": "router", "label": "Outbound updates only", "up": true}
  ],
  "tests": [
    {"label": "ESP32 → Pi Broker (LAN)", "from": "esp32", "to": "pi"},
    {"label": "Laptop → Pi Dashboard (LAN)", "from": "laptop", "to": "pi"}
  ]
}
```
:::

## Why LAN-only beats port forwarding

Home routers block unsolicited inbound internet traffic by default through NAT and their built-in firewall. The moment you add a router **port forward** for port `1883` or `8080`, automated scanners across the internet find it within minutes. Keeping the Pi strictly **LAN-only** means only devices on your own local network can talk to the broker and dashboard.

**Takeaway:** Default router isolation is your strongest first wall—do not punch holes in it.

## Audit ports and apply LAN-only UFW rules

First list every listening socket with `ss -tulpn`. Then configure **UFW** with default deny incoming and LAN-scoped allow rules—always allowing SSH **before** enabling UFW:

```bash
sudo ufw default deny incoming
sudo ufw allow from 192.168.1.0/24 to any port 22 proto tcp
sudo ufw allow from 192.168.1.0/24 to any port 1883 proto tcp
sudo ufw allow from 192.168.1.0/24 to any port 8080 proto tcp
sudo ufw enable
```

::: {.vblock data-type="microcheck" data-id="pi12-c3q"}
Why must you add the SSH allow rule **before** running `sudo ufw enable`?

- Otherwise default-deny incoming can lock you out of your headless Pi
- Because UFW requires port 22 to be listed first alphabetically
- Because Mosquitto uses port 22 for MQTT

```json
{"answer": 0, "why": "Enabling a default-deny firewall without an SSH allow rule drops new SSH connections."}
```
:::

## Catch isolation mistakes

::: {.vblock data-type="fault-finder" data-id="pi12-c4f"}
Symptom: After enabling UFW with `allow from 192.168.1.0/24 to any port 8080`, your laptop at `192.168.1.25` opens the dashboard, but the ESP32 at `192.168.1.42` cannot connect to MQTT on port 1883.

```json
{
  "symptom": "Dashboard works on 8080, but ESP32 cannot reach MQTT on 1883 after enabling UFW.",
  "faults": [
    "Port 1883 was not allowed in UFW for the LAN subnet",
    "The microSD card is full",
    "SSH keys expired"
  ],
  "answer": 0,
  "fix": "Run sudo ufw status, add sudo ufw allow from 192.168.1.0/24 to any port 1883 proto tcp, and retest."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi12-c4q"}
What is the safest way to access a private home-lab dashboard while away from home later?

- Over a private VPN such as WireGuard—never by port-forwarding plain HTTP or MQTT
- By putting the Pi in the router's DMZ
- By changing port 8080 to port 8081 and port-forwarding it

```json
{"answer": 0, "why": "Port-forwarding plain local services exposes them to the whole internet; a VPN keeps them private."}
```
:::

## Handoff to Part 3: Homelab

You have completed **Part 2** of the cross-track chain: ESP32 sensor → **Raspberry Pi broker, local dashboard, backup/restore, and LAN isolation** → **Homelab** (Part 3), where you expand into multi-service self-hosting, restart resilience, and containerised dashboards.

**Offline path & optional hardware:** Complete this isolation check offline here, or apply it on a Pi 5 / Pi Zero 2 W with its **official power supply**, clean shutdowns, **3.3 V** GPIO only, and **local network only**.

## Common mistake

Port-forwarding a home lab dashboard on your router "just to test from your phone." Internet scanners find exposed ports in minutes. Keep lab services LAN-only, and use a VPN when you need remote access.
