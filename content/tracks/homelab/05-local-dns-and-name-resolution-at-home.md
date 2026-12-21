---
{
  "id": 5,
  "title": "Local DNS and name resolution at home",
  "tier": "Intermediate",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S211",
    "S216",
    "S323",
    "S428"
  ],
  "quiz": [
    {
      "question": "Why give homelab services local DNS names like `dashboard.home.arpa` instead of memorizing IP addresses?",
      "options": [
        "Local DNS automatically opens your services to the public internet",
        "Browsers refuse to connect to IPv4 addresses",
        "Names stay stable even if a host moves to a new LAN IP, and are far easier to read"
      ],
      "answer": 2,
      "explanation": "Updating one local A record moves every client cleanly to a new IP without editing bookmarks on every device."
    },
    {
      "question": "Which domain suffix is reserved by the IETF specifically for home networks so it never collides with public domains?",
      "type": "typed",
      "answer": [
        "home.arpa",
        ".home.arpa"
      ],
      "explanation": "`home.arpa` is reserved for residential local networks and avoids both public domain and mDNS collisions."
    },
    {
      "question": "Why should you avoid inventing `.local` for unicast local DNS records in Pi-hole?",
      "options": [
        "`.local` is reserved for mDNS (multicast DNS), so mixing it with unicast DNS causes flaky lookups",
        "`.local` only works on Windows 98",
        "Pi-hole cannot resolve names longer than 4 letters"
      ],
      "answer": 0,
      "explanation": "Operating systems send `.local` queries to multicast DNS (mDNS), which conflicts with a unicast local DNS server."
    },
    {
      "question": "Which two tools let you verify which DNS server answered a local lookup on Linux?",
      "type": "multi",
      "options": [
        "dig dashboard.home.arpa",
        "resolvectl query dashboard.home.arpa",
        "chmod +x dashboard.home.arpa",
        "fdisk -l"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "`dig` and `resolvectl query` show the resolved IP, TTL, and which DNS resolver answered."
    },
    {
      "question": "Order the path of a LAN client looking up `dashboard.home.arpa` with a local Pi-hole DNS server.",
      "type": "order",
      "items": [
        "Client checks its own cache and /etc/hosts",
        "Client sends a DNS A query to the LAN Pi-hole resolver (192.168.50.2)",
        "Pi-hole matches its Local DNS record and returns 192.168.50.10",
        "Client connects directly to 192.168.50.10 on the local network"
      ],
      "explanation": "The client checks local cache first, asks Pi-hole, gets the private LAN IP back, and connects directly on the LAN."
    }
  ]
}
---

## Stop memorizing IP addresses

Typing `192.168.50.10:3000` on a phone gets old fast, and every bookmark breaks if you move the service to a new host. A **local DNS resolver**—such as Pi-hole running on your LAN—maps clean private names like `dashboard.home.arpa` to private LAN IPs without publishing anything to the public internet.

**You'll learn** how local DNS records work, why `home.arpa` beats `.local`, and how to read a simulated lookup. Evidence: **simulated** with bundled `dig` output, not verified on physical homelab hardware.

## Predict first: what if your phone uses public DNS?

Think about which server actually holds your private `home.arpa` records before opening the link on your phone.

::: {.vblock data-type="predict" data-id="hl5-c2"}
Your phone uses public DNS (1.1.1.1) instead of your LAN Pi-hole (192.168.50.2). You open dashboard.home.arpa. What happens?

- Public DNS returns 192.168.50.10
- Lookup fails with NXDOMAIN because public DNS has no knowledge of your private LAN records
- The router automatically forwards port 3000

```json
{
  "prompt": "Your phone uses public DNS (1.1.1.1) instead of your LAN Pi-hole. You open dashboard.home.arpa. What happens?",
  "options": [
    "Public DNS returns your private LAN IP 192.168.50.10",
    "Lookup fails with NXDOMAIN because public DNS knows nothing about your private LAN records",
    "The router automatically forwards port 3000 to the internet"
  ],
  "answer": 1,
  "why": "Private LAN records only exist on your local resolver. If a client bypasses your local DNS (or uses DoH to a public server), local names return NXDOMAIN."
}
```
:::

## Trace a simulated local lookup

Bundled **simulated** `dig` output against a LAN Pi-hole resolver at `192.168.50.2` shows an immediate `A` record pointing to your private dashboard host:

```text
$ dig @192.168.50.2 dashboard.home.arpa +noall +answer
dashboard.home.arpa.    0   IN   A   192.168.50.10
```

Your router's DHCP hands out `192.168.50.2` as the LAN DNS server. For `dashboard.home.arpa`, Pi-hole answers immediately with `192.168.50.10`. For public sites, Pi-hole forwards upstream while keeping your local records strictly inside the LAN.

## Step through the lookup flow

Follow each hop so you know exactly where to check when a local name stops resolving on one device.

::: {.vblock data-type="steps" data-id="hl5-c3"}
Steps: 1. Router DHCP hands out 192.168.50.2 -> 2. Client asks for A record -> 3. Pi-hole returns 192.168.50.10 -> 4. Browser connects on LAN.

```json
{
  "steps": [
    {
      "title": "1. DHCP gives DNS IP",
      "detail": "Router DHCP tells LAN devices to ask 192.168.50.2 (Pi-hole) for DNS."
    },
    {
      "title": "2. Client asks for A record",
      "detail": "Browser requests dashboard.home.arpa from 192.168.50.2."
    },
    {
      "title": "3. Local record matches",
      "detail": "Pi-hole finds its Local DNS entry and returns 192.168.50.10 (never leaves the LAN)."
    },
    {
      "title": "4. Direct LAN traffic",
      "detail": "Browser opens TCP to 192.168.50.10 on the local network."
    }
  ]
}
```
:::

## Quick check: safe home suffix

Picking the right internal suffix prevents subtle conflicts with multicast discovery (mDNS) and real public domains.

::: {.vblock data-type="microcheck" data-id="hl5-c4"}
Which domain suffix is reserved for home networks and avoids both public collisions and mDNS conflicts?

```json
{
  "type": "single",
  "question": "Which domain suffix is reserved for home networks and avoids both public collisions and mDNS conflicts?",
  "options": [
    ".com",
    ".local",
    ".home.arpa"
  ],
  "answer": 2,
  "explanation": "home.arpa is reserved for residential LANs, whereas .local is reserved for multicast DNS (mDNS)."
}
```
:::

## Quick check: browser Private DNS bypass

Modern browsers and phones often enable encrypted DNS to a public provider by default, which can silently skip your LAN resolver.

::: {.vblock data-type="microcheck" data-id="hl5-c5"}
dig @192.168.50.2 succeeds, yet your laptop browser says Server not found. What is the most likely cause?

```json
{
  "type": "single",
  "question": "dig @192.168.50.2 succeeds, yet your laptop browser says Server not found. What is the most likely cause?",
  "options": [
    "The browser's DNS-over-HTTPS (DoH) is bypassing the LAN DNS server",
    "IPv4 addresses stopped working",
    "Pi-hole deleted the dashboard container"
  ],
  "answer": 0,
  "explanation": "When browser DoH sends queries straight to a public resolver, it skips your LAN Pi-hole and never sees private records."
}
```
:::

## Common mistake

Exposing your Pi-hole admin interface or DNS port 53 to the public internet. An open DNS resolver gets abused in DDoS amplification attacks within minutes. Keep port 53 and the admin UI strictly LAN-only with a strong unique password, and test with synthetic hostnames.

**If you want real hardware (optional):** run Pi-hole in a container on a Raspberry Pi or VM and add one `home.arpa` record. Everything here works 100% offline.
