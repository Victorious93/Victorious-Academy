---
{
  "id": 8,
  "title": "Isolated networks and trusted remote access",
  "tier": "Pro",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S280",
    "S281",
    "S424",
    "S426",
    "S431"
  ],
  "quiz": [
    {
      "question": "Why should you NEVER forward your homelab dashboard port directly on your home router's WAN?",
      "options": [
        "Automated internet scanners probe exposed ports constantly, turning one weak login or unpatched bug into a full compromise",
        "Routers cannot forward TCP port 3000",
        "Grafana refuses to answer over IPv4"
      ],
      "answer": 0,
      "explanation": "Direct port-forwarding exposes your admin UI to the entire internet. Use a private VPN tunnel instead."
    },
    {
      "question": "How does WireGuard or Tailscale let your phone reach `192.168.50.10:3000` away from home safely?",
      "options": [
        "By disabling all passwords on the dashboard",
        "By creating an encrypted, authenticated tunnel so only your authorized devices can reach the private LAN",
        "By publishing your Grafana login page on a public search engine"
      ],
      "answer": 1,
      "explanation": "WireGuard and Tailscale encrypt and authenticate traffic with cryptographic keys so unauthenticated scanners see nothing."
    },
    {
      "question": "In Docker Compose, why put a database or MQTT broker on an `internal: true` or dedicated bridge network without publishing its port to the host?",
      "options": [
        "So only containers on that same private Compose network can reach it, shrinking the attack surface",
        "So the container runs twice as fast on Wi-Fi",
        "So anyone on the internet can query it"
      ],
      "answer": 0,
      "explanation": "Unpublished internal services cannot be reached even from other devices on the LAN unless explicitly needed."
    },
    {
      "question": "Which two practices harden remote WireGuard access to a homelab?",
      "type": "multi",
      "options": [
        "Generate a unique keypair per client device and revoke lost devices immediately",
        "Keep AllowedIPs scoped strictly to the VPN and private lab subnet",
        "Share one private key file in a group chat",
        "Expose SSH with password root login on port 22 to the WAN"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Per-device keys and least-privilege AllowedIPs limit blast radius if a phone or laptop is ever lost."
    },
    {
      "question": "What cryptographic VPN protocol runs inside the Linux kernel and also underpins Tailscale's encrypted mesh?",
      "type": "typed",
      "answer": [
        "wireguard",
        "wireguard vpn"
      ],
      "explanation": "WireGuard is a lean, modern kernel VPN protocol using public-key authentication; Tailscale builds key management and NAT traversal on top of it."
    }
  ]
}
---

## Reach your lab without exposing it

Once your private dashboard works at home, you may want to glance at room temperatures from your phone while away. The worst move is forwarding port 3000 on your home router. Instead, keep every service **LAN-only** and reach it over an encrypted **WireGuard** or **Tailscale** tunnel.

**You'll learn** to isolate container networks and compare safe remote-access options. Evidence: **simulated** with bundled topology and config checks, not verified on physical homelab hardware.

## Predict first: what happens 10 minutes after port-forwarding a dashboard?

Think about what automated scanners on the public internet do to newly opened home router ports all day long.

::: {.vblock data-type="predict" data-id="hl8-c2"}
You forward port 3000 from your router's public IP straight to your homelab dashboard. What happens next?

- Nobody can find it because you did not share the IP
- Automated bots scan your IPv4 address and probe for default logins or known vulnerabilities
- Your ISP encrypts the dashboard automatically

```json
{
  "prompt": "You forward port 3000 from your router's public IP straight to your homelab dashboard. What happens next?",
  "options": [
    "Nobody can find it because you did not share the IP",
    "Automated bots scan your IPv4 address and probe for default logins or known vulnerabilities",
    "Your ISP encrypts the dashboard automatically"
  ],
  "answer": 1,
  "why": "The entire IPv4 space is scanned continuously. Obscurity is never security—keep homelab ports off the public internet."
}
```
:::

## Explore the private VPN topology

Toggle the WireGuard tunnel link below to see how your phone reaches `dashboard` only when the authenticated VPN tunnel is up—never via a direct public-internet path. Unauthenticated scanners are silently dropped at the gateway.

::: {.vblock data-type="topology" data-id="hl8-c3"}
Topology: Phone -> WireGuard VPN Tunnel (up) -> Homelab Gateway -> Private Docker Bridge -> Dashboard. Public Scanner has no direct link to Dashboard.

```json
{
  "nodes": [
    {
      "id": "phone",
      "label": "Your Phone (Away)"
    },
    {
      "id": "scanner",
      "label": "Public Scanner"
    },
    {
      "id": "gw",
      "label": "WireGuard / Tailscale"
    },
    {
      "id": "dash",
      "label": "LAN Dashboard"
    }
  ],
  "links": [
    {
      "id": "vpn",
      "from": "phone",
      "to": "gw",
      "label": "Encrypted WireGuard tunnel",
      "up": true
    },
    {
      "id": "lan",
      "from": "gw",
      "to": "dash",
      "label": "Private LAN / Docker bridge",
      "up": true
    },
    {
      "id": "wan",
      "from": "scanner",
      "to": "gw",
      "label": "Dropped (no valid key)",
      "up": false
    }
  ],
  "tests": [
    {
      "from": "phone",
      "to": "dash",
      "label": "Phone reaches LAN Dashboard via VPN"
    },
    {
      "from": "scanner",
      "to": "dash",
      "label": "Public Scanner blocked from Dashboard"
    }
  ]
}
```
:::

## Compare remote-access approaches

Both self-hosted WireGuard and Tailscale use WireGuard encryption under the hood; they differ mainly in whether you manage one UDP port and key files yourself or rely on a coordinated mesh that works even behind carrier-grade NAT.

::: {.vblock data-type="compare" data-id="hl8-c4"}
Compare Direct Port Forwarding (unsafe), Self-hosted WireGuard (1 UDP port, silent drop to unknown peers), and Tailscale (WireGuard mesh, no open router ports).

```json
{
  "items": [
    {
      "name": "Direct Port Forwarding",
      "summary": "Exposes your dashboard login directly to the public internet.",
      "specs": {
        "Open WAN ports": "TCP 80/443/3000",
        "Unauth visibility": "Visible to every scanner",
        "Safety": "Avoid for homelabs"
      },
      "bestFor": "Not recommended for private homelab services"
    },
    {
      "name": "Self-Hosted WireGuard",
      "summary": "Minimal kernel VPN; silently drops packets without a valid public key.",
      "specs": {
        "Open WAN ports": "1 UDP port (e.g. 51820)",
        "Unauth visibility": "Silent drop",
        "Safety": "Strong, fully self-hosted"
      },
      "bestFor": "Full control when you have a public home IP"
    },
    {
      "name": "Tailscale Mesh",
      "summary": "WireGuard tunnels with automatic NAT traversal and per-device ACLs.",
      "specs": {
        "Open WAN ports": "0 router ports needed",
        "Unauth visibility": "Private tailnet only",
        "Safety": "Strong, works behind CGNAT"
      },
      "bestFor": "Fast setup on phones and laptops without touching router ports"
    }
  ]
}
```
:::

## Quick check: isolate internal containers

Inside Docker Compose, only publish ports that LAN clients actually need; keep internal databases and metric stores on a private Compose network so other devices on your Wi-Fi cannot touch them directly.

::: {.vblock data-type="microcheck" data-id="hl8-c5"}
Your Prometheus container only needs to be queried by Grafana in the same Compose file. Should you publish Prometheus port 9090 on the host?

```json
{
  "type": "single",
  "question": "Your Prometheus container only needs to be queried by Grafana in the same Compose file. Should you publish Prometheus port 9090 on the host?",
  "options": [
    "No—leave it unpublished so only Grafana can reach it over the private Compose network",
    "Yes—publish it on 0.0.0.0:9090 and forward it on the router",
    "Yes—disable Docker networking completely"
  ],
  "answer": 0,
  "explanation": "Keeping internal services unpublished shrinks your attack surface even inside the LAN."
}
```
:::

## Quick check: key hygiene

Strong remote access depends on giving every phone and laptop its own identity so revoking one device never disrupts the rest of your lab.

::: {.vblock data-type="microcheck" data-id="hl8-c6"}
If you lose your phone, why is giving each device its own WireGuard keypair so important?

```json
{
  "type": "single",
  "question": "If you lose your phone, why is giving each device its own WireGuard keypair so important?",
  "options": [
    "You can revoke only that phone's public key without breaking your laptop or other devices",
    "WireGuard refuses to connect more than one device total",
    "It automatically erases your router firmware"
  ],
  "answer": 0,
  "explanation": "Per-device keys let you remove one lost peer cleanly in seconds."
}
```
:::

## Common mistake

Enabling UPnP on your home router or forwarding SSH port 22 'just for a weekend' and forgetting about it. Keep UPnP off, keep services LAN-only, use strong unique passwords, and rely on WireGuard or Tailscale for remote access.

**If you want real hardware (optional):** pair your phone and a Linux VM or Pi with WireGuard (`wg(8)`) or Tailscale on your own network. Everything in this lesson works 100% offline.
