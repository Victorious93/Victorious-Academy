---
{
  "id": 5,
  "title": "Home lab projects: DNS filter, VPN, file share and MQTT broker",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does a DNS filter on a Pi do?",
      "options": [
        "Answers name lookups and refuses known bad or tracking domains",
        "Encrypts the Wi-Fi",
        "Speeds up the CPU"
      ],
      "answer": 0,
      "explanation": "It sits between devices and upstream DNS."
    },
    {
      "question": "Why give each VPN device its own key?",
      "options": [
        "It is faster",
        "You can revoke one device without affecting the others",
        "It is required by Wi-Fi"
      ],
      "answer": 1,
      "explanation": "Per-device keys limit the impact of loss or compromise."
    },
    {
      "question": "Which of these should never be exposed directly to the internet?",
      "options": [
        "A hardened VPN endpoint",
        "A reverse proxy with TLS",
        "An SMB file share"
      ],
      "answer": 2,
      "explanation": "SMB is not designed for exposure to the public internet."
    },
    {
      "question": "Which broker is a common MQTT choice on a Pi?",
      "options": [
        "Mosquitto",
        "Samba",
        "Pi-hole"
      ],
      "answer": 0,
      "explanation": "Mosquitto is a lightweight open-source MQTT broker."
    },
    {
      "question": "What is a benefit of running services in Docker containers?",
      "options": [
        "No need for updates",
        "Isolation and easy rebuilds",
        "More RAM"
      ],
      "answer": 1,
      "explanation": "Containers package an app and its dependencies."
    },
    {
      "question": "What should you do before changing the router DNS for the whole house?",
      "options": [
        "Disable the router",
        "Remove the Pi",
        "Test with one device and record the old settings"
      ],
      "answer": 2,
      "explanation": "Staged change with a rollback keeps the household online."
    }
  ]
}
---

## In plain words

A home-lab Pi is a tiny town hall for your network: it answers name questions, guards the secure tunnel in, hands out files and passes messages between devices.

## Learn

A Pi is an ideal always-on appliance because it uses a few watts and costs little. Four projects teach real infrastructure skills, and each maps to a concept in the networking course.

**Network-wide DNS filtering** (for example with Pi-hole or AdGuard Home): your devices ask the Pi to resolve names, and it refuses known tracking and malware domains. It teaches [DNS](#lesson/19) concretely: you can watch queries, caching and upstream resolvers. Give the Pi a fixed address and configure the router's DHCP to hand it out as the DNS server, with a fallback so the household is not offline if the Pi reboots.

**A VPN server** (WireGuard is small and fast) lets you reach your home network securely from outside. It teaches keys, allowed IP ranges and routing ([VPNs](#lesson/26)). Forward a single UDP port from the router, keep the Pi patched, and give each device its own key so you can revoke one without touching the others.

**A file share** with Samba serves a USB drive to your devices. Create a share-only user, set permissions deliberately, and never expose SMB to the internet.

**An MQTT broker** (Mosquitto) is the message hub for sensors; it pairs naturally with the [ESP32 track](#track/esp32/5). Require a username and password, and use TLS if traffic leaves your home network. **Docker** can package these services so that each is isolated and easy to rebuild, at the cost of learning container basics.

Write a short **architecture note** for your home lab: each service, its port, who may reach it, how it is backed up and how you restore it.

## Worked example

Plan the DNS filter safely: install it on a fixed-address Pi, point a single laptop at it first, confirm normal browsing and see blocked queries in the log, then change the router for the whole house at a quiet time with a way to revert (write the router's old DNS settings down first).

## Going deeper: security for a home-lab Pi

Every service you add is attack surface, so keep a written inventory of **port, purpose, owner and update method**. Put management interfaces (admin dashboards, SSH) on the local network only, and reach them from outside through the VPN rather than by forwarding ports. Use a unique strong password for each service and a password manager, enable automatic security updates, and subscribe to the project's release announcements for each tool you run. When a service is no longer used, remove it completely instead of leaving it installed and forgotten. Finally, separate roles when you can: an IoT broker and a family file share do not need to share a machine or a user account.

## Practice

1. Draw your home network with the Pi's services and ports marked.
2. Design a rollback for each service in one line.
3. Decide which service must never be exposed to the internet and why.

## Common mistake

Making the Pi a single point of failure for the household's internet without a fallback or a tested recovery plan.
