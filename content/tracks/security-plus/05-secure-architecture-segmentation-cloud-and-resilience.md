---
{
  "id": 5,
  "title": "Secure architecture: segmentation, cloud and resilience",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is the main purpose of network segmentation?",
      "options": [
        "To limit how far a compromise can spread",
        "To make Wi-Fi faster",
        "To remove passwords"
      ],
      "answer": 0,
      "explanation": "Segments contain attackers and reduce blast radius."
    },
    {
      "question": "Which is a common cloud misconfiguration?",
      "options": [
        "Using encryption",
        "A publicly readable storage bucket holding sensitive data",
        "Enabling logging"
      ],
      "answer": 1,
      "explanation": "Public storage mistakes cause many data exposures."
    },
    {
      "question": "Why keep offline or immutable backups?",
      "options": [
        "They are cheaper",
        "They are faster to read",
        "Ransomware cannot encrypt or delete them"
      ],
      "answer": 2,
      "explanation": "Isolation protects the last line of recovery."
    },
    {
      "question": "What is a jump host for?",
      "options": [
        "A controlled, monitored gateway for administration",
        "Playing games",
        "Caching DNS"
      ],
      "answer": 0,
      "explanation": "Admins reach sensitive systems only through the hardened jump point."
    },
    {
      "question": "What does microsegmentation control?",
      "options": [
        "Printer toner",
        "Traffic between individual workloads",
        "Screen brightness"
      ],
      "answer": 1,
      "explanation": "It applies fine-grained policy between workloads."
    }
  ]
}
---

## In plain words

Good architecture assumes someone will get in, and makes sure that once they do, they are in a small room with no keys to the rest of the building.

## Learn

Architecture decisions determine how far an attacker can get after one mistake. The three tools are **segmentation**, **hardening** and **resilience**.

**Segmentation** splits networks so that a compromised device can reach little. Use VLANs and subnets with firewall rules, a **DMZ** for public services, separate networks for guests, IoT, management and servers, and **microsegmentation** to control traffic between individual workloads. The related ideas of **jump hosts**, **bastions** and out-of-band management provide controlled administrative paths. See [firewalls](#lesson/25) and [VPNs](#lesson/26).

**Hardening** reduces attack surface: remove unneeded services, change defaults, apply patches, enforce secure configuration baselines, encrypt data at rest and in transit, and use **secure boot** and **TPM**-backed protections on endpoints. **Infrastructure as code** and configuration management keep hardening consistent. For software, **secure development** includes input validation, dependency management, code review, static and dynamic testing, and secrets management that keeps keys out of source code.

**Cloud.** The **shared responsibility model** divides duties between provider and customer. Typical cloud mistakes are customer-side: public storage buckets, over-broad identity roles, unrotated keys and unmonitored logging. Use cloud security posture tools, least-privilege roles and encryption with managed keys.

**Resilience** keeps services up: **redundancy**, **load balancing**, **clustering**, geographic diversity, tested **backups** (including offline or immutable copies against ransomware), and **disaster recovery** with defined RPO and RTO. A **business continuity plan** covers people and process, not just technology.

## Worked example

A small business has one flat network. A compromised IoT camera then reaches the file server. Redesign: put cameras in their own VLAN with no access to servers, restrict management to a jump host, enable logging at the firewall, and back up servers to an immutable offline copy. Each change addresses a specific failure in the original design.

## Practice

1. Draw a segmented network for an office with guests, staff, servers and cameras, and write the allow rules between them.
2. List five common cloud misconfigurations and the control for each.
3. Explain the difference between high availability and disaster recovery.

## Common mistake

Relying on the perimeter alone. Once an attacker is inside a flat network, nothing stops lateral movement.
