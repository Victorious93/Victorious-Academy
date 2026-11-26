---
{
  "id": 5,
  "title": "Network security and operations",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is an IPS?",
      "options": [
        "A type of switch",
        "A system that detects and can block attacks inline",
        "A DNS server"
      ],
      "answer": 1,
      "explanation": "An intrusion prevention system sits in the traffic path and can drop malicious packets."
    },
    {
      "question": "What does RTO mean?",
      "options": [
        "Router transmit optimisation",
        "Random test output",
        "Recovery time objective, how quickly service must be restored"
      ],
      "answer": 2,
      "explanation": "RTO is the target time to restore after an outage."
    },
    {
      "question": "Which defence helps against a rogue DHCP server?",
      "options": [
        "DHCP snooping",
        "Cable labels",
        "Longer cables"
      ],
      "answer": 0,
      "explanation": "DHCP snooping allows replies only from trusted ports."
    },
    {
      "question": "What is a DMZ?",
      "options": [
        "A type of cable",
        "A separate zone for public-facing servers",
        "A wireless band"
      ],
      "answer": 1,
      "explanation": "It limits exposure of internal networks."
    },
    {
      "question": "Which protocol version of SNMP adds authentication and encryption?",
      "options": [
        "SNMPv1",
        "SNMPv2c",
        "SNMPv3"
      ],
      "answer": 2,
      "explanation": "SNMPv3 provides security features missing in earlier versions."
    },
    {
      "question": "What is 802.1X used for?",
      "options": [
        "Port-based network access control",
        "Wireless channel selection",
        "Fibre splicing"
      ],
      "answer": 0,
      "explanation": "It authenticates devices before granting network access."
    },
    {
      "question": "Which syslog severity number is Error?",
      "options": [
        "0",
        "3",
        "7"
      ],
      "answer": 1,
      "explanation": "The scale runs 0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug."
    },
    {
      "question": "What does NetFlow record?",
      "options": [
        "Cable colours",
        "Wi-Fi passwords",
        "Conversations between hosts and how much data they exchanged"
      ],
      "answer": 2,
      "explanation": "Flow records summarise who talked to whom and how much."
    }
  ]
}
---

## In plain words

Network security is a castle with several layers: a moat, a wall, locked inner doors and guards who keep a logbook. Operations is the daily routine of checking each one still works.

## Learn

Network+ treats security as part of everyday operations. Start with the lessons on [firewalls](#lesson/25), [VPNs](#lesson/26) and [monitoring and logs](#lesson/27), then connect the themes.

**Defence in depth** layers controls so that one failure does not equal compromise: perimeter firewall, internal segmentation, host firewalls, authentication, encryption, monitoring. A **stateful firewall** tracks connections; a **next-generation firewall** adds application awareness and intrusion prevention. An **IDS** detects and alerts, an **IPS** sits inline and can block. A **DMZ** (screened subnet) holds public-facing servers away from the internal LAN. **Network access control (NAC)** admits devices only if they meet policy, often with **802.1X**.

**Remote access.** A **site-to-site VPN** joins networks; a **client VPN** joins one user. Know **IPsec** and **TLS-based** VPNs, and the difference between **split** and **full tunnel**.

**Attacks to recognise:** DoS and DDoS, on-path (man-in-the-middle), ARP poisoning, DNS poisoning, VLAN hopping, rogue DHCP server, rogue access point, evil twin, phishing, and brute force. For each, know one defence: DHCP snooping, dynamic ARP inspection, port security, DNSSEC, 802.1X, WPA3, rate limiting.

**Operations.** Monitor with **SNMP** (v3 for security), **syslog** and **NetFlow/IPFIX**; keep **baselines** so you know what normal looks like; follow **change management**; maintain **documentation** (diagrams, IP plans, cable labels); plan **high availability** (redundant links, devices and power) and **disaster recovery** (RPO is how much data loss is acceptable, RTO is how long to recover).

## Worked example

A company wants a guest Wi-Fi that cannot reach internal servers. Put guest SSID on its own VLAN, give it a separate subnet and DHCP scope, route it to the internet only, apply a firewall rule denying guest-to-internal, enable client isolation, and log the policy. Each layer covers a failure of another.

## Going deeper: logs, quality of service and high availability

**Syslog** severity runs from 0 to 7: Emergency, Alert, Critical, Error, Warning, Notice, Informational, Debug. Collecting logs centrally matters because a compromised or failed device may lose its own. **SNMP** can poll devices on a schedule and also receive unsolicited **traps** when something breaks; **NetFlow** or IPFIX records who talked to whom and how much, which is ideal for spotting a saturated link or unusual traffic. **NTP** keeps clocks aligned so that logs from different devices can be correlated.

A **baseline** (normal utilisation, latency and error rates) is what lets you recognise abnormal. **QoS** marks and prioritises traffic (for example with DSCP values) so that voice and video get low delay even when the link is busy; **traffic shaping** smooths bursts and **policing** drops or marks traffic above a limit.

For availability, **active-active** designs use all devices and links at once, while **active-passive** keeps a standby that takes over on failure. Plan power as well: redundant power supplies, a UPS for short outages and a generator for long ones. A disaster recovery site can be **hot**, **warm** or **cold**, trading cost against how quickly service returns.

## Practice

1. Match five attacks to one defence each.
2. Define RPO and RTO with an example for a database.
3. Draw a DMZ design with an internet firewall, DMZ servers and an internal firewall.

## Common mistake

Using SNMP v1 or v2c on untrusted networks. Community strings travel in clear text; prefer SNMPv3.
