---
{
  "id": 5,
  "title": "Secure architecture: segmentation, cloud and resilience",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is the main purpose of network segmentation?",
      "options": [
        "To make Wi-Fi faster",
        "To remove passwords",
        "To limit how far a compromise can spread"
      ],
      "answer": 2,
      "explanation": "Segments contain attackers and reduce blast radius."
    },
    {
      "question": "Which is a common cloud misconfiguration?",
      "options": [
        "A publicly readable storage bucket holding sensitive data",
        "Using encryption",
        "Enabling logging"
      ],
      "answer": 0,
      "explanation": "Public storage mistakes cause many data exposures."
    },
    {
      "question": "Why keep offline or immutable backups?",
      "options": [
        "They are cheaper",
        "Ransomware cannot encrypt or delete them",
        "They are faster to read"
      ],
      "answer": 1,
      "explanation": "Isolation protects the last line of recovery."
    },
    {
      "question": "What is a jump host for?",
      "options": [
        "Playing games",
        "Caching DNS",
        "A controlled, monitored gateway for administration"
      ],
      "answer": 2,
      "explanation": "Admins reach sensitive systems only through the hardened jump point."
    },
    {
      "question": "What does microsegmentation control?",
      "options": [
        "Traffic between individual workloads",
        "Printer toner",
        "Screen brightness"
      ],
      "answer": 0,
      "explanation": "It applies fine-grained policy between workloads."
    },
    {
      "question": "Which protects data in use?",
      "options": [
        "Disk encryption only",
        "Memory protections such as confidential computing",
        "A longer cable"
      ],
      "answer": 1,
      "explanation": "Data at rest and in transit are protected differently from data being processed."
    },
    {
      "question": "Which protocol is the secure replacement for Telnet?",
      "options": [
        "FTP",
        "SNMPv1",
        "SSH"
      ],
      "answer": 2,
      "explanation": "SSH encrypts remote login sessions."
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

## Going deeper: data, devices and secure protocols

Protect data in three **states**: **at rest** (disk encryption, database encryption), **in transit** (TLS, IPsec, SSH) and **in use** (memory protections, confidential computing). Reduce exposure with **data classification** (public, internal, confidential, restricted), **data loss prevention** rules, **masking** (hiding part of a value) and **tokenisation**.

Prefer secure protocols over their legacy twins: **SSH** not Telnet, **HTTPS** not HTTP, **SFTP** or **FTPS** not FTP, **LDAPS** not plain LDAP, **SRTP** for voice and video, **S/MIME** or PGP for email content, and **IPsec** or TLS VPNs for site and remote links. For DNS, DNSSEC signs answers to prove authenticity.

Special environments need care. **Industrial control systems (ICS/SCADA)** often run old software that cannot be patched quickly, so isolate them and monitor their traffic. **IoT and embedded devices** ship with weak defaults and rarely update; place them on separate VLANs and change default credentials. **Virtualisation** adds the risk of **VM escape** and sprawl; **containers** share the host kernel, so harden images, scan dependencies and limit privileges. **Serverless** shifts patching to the provider, while identity and function permissions stay yours.

## Practice

1. Draw a segmented network for an office with guests, staff, servers and cameras, and write the allow rules between them.
2. List five common cloud misconfigurations and the control for each.
3. Explain the difference between high availability and disaster recovery.

## Common mistake

Relying on the perimeter alone. Once an attacker is inside a flat network, nothing stops lateral movement.
