---
{
  "id": 4,
  "title": "Nmap on your own lab: discover, scan, interpret",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does an Nmap state of filtered usually mean?",
      "options": [
        "The probe received no clear answer, often because a firewall drops it",
        "The port is definitely closed",
        "The service is encrypted"
      ],
      "answer": 0,
      "explanation": "Filtered means Nmap cannot tell if the port is open because packets are blocked or ignored."
    },
    {
      "question": "What does nmap -sn do?",
      "options": [
        "Scans all ports",
        "Host discovery without a port scan",
        "Sends emails"
      ],
      "answer": 1,
      "explanation": "-sn disables the port scan and only determines which hosts respond."
    },
    {
      "question": "Which option identifies service versions on open ports?",
      "options": [
        "-oN",
        "-sn",
        "-sV"
      ],
      "answer": 2,
      "explanation": "-sV probes services to guess product and version."
    },
    {
      "question": "Why are UDP scans slower and less certain than TCP scans?",
      "options": [
        "Closed or open UDP ports often give no reply, so Nmap must wait and retry",
        "UDP is encrypted",
        "UDP uses more ports"
      ],
      "answer": 0,
      "explanation": "Absent replies are ambiguous for UDP, which forces timeouts."
    },
    {
      "question": "Why save scan output with -oN or -oX?",
      "options": [
        "To make the scan faster",
        "To keep evidence and feed other tools",
        "To hide the scan"
      ],
      "answer": 1,
      "explanation": "Saved output supports reporting and repeatable comparison."
    },
    {
      "question": "Does a scan need authorization even if it is only \"looking\"?",
      "options": [
        "No, scanning is always legal",
        "Only if it finds something",
        "Yes, scanning generates traffic against systems you do not own"
      ],
      "answer": 2,
      "explanation": "Scanning another party's systems without permission can be unlawful and is disruptive."
    }
  ]
}
---

## In plain words

Nmap is a polite door-knocker. It knocks on each door of a building you own, notes which ones open, which refuse and which stay silent, then helps you read what the answers mean.

## Learn

Nmap answers "which hosts are up, which ports are open, and what is listening". It sends probes and classifies replies. A port is reported as **open** (something accepted the connection), **closed** (the host answered that nothing listens), or **filtered** (no useful answer, often a firewall dropping packets). Distinguishing closed from filtered tells you whether the host is reachable at all.

Build commands in layers, and know what each does:

- `nmap -sn 192.168.56.0/24` host discovery only, no port scan.
- `nmap 192.168.56.101` scans the 1,000 most common TCP ports.
- `nmap -p- 192.168.56.101` scans all 65,535 TCP ports.
- `nmap -sV 192.168.56.101` probes open ports to identify service versions.
- `nmap -sU --top-ports 20 host` samples common UDP ports (slow, because UDP gives less feedback).
- `-oN scan.txt` saves normal output; `-oX scan.xml` saves XML for other tools.

Some scan types need root. Scans create traffic and log entries on the target, so even basic scanning must be authorized. Version detection is evidence about a banner and behaviour, not a guarantee; verify important findings another way.

## Worked example

```bash
nmap -sn 192.168.56.0/24 -oN hosts.txt
nmap -sV -p 22,80,443 192.168.56.101 -oN web-target.txt
```

Read the result as a sentence: "Host .101 accepts TCP on 22 and 80; the service on 80 identifies itself as <product version>." Then write the follow-up question rather than reaching for another tool.

## Practice

1. Scan your lab target, then start and stop one service on it and scan again. Which line changed?
2. Compare `-p 80` against a port nothing listens on and against a port blocked by a firewall rule you add. Which states do you see?
3. Save output in two formats and open the XML in a text editor.

## Common mistake

Reading "filtered" as "closed". Filtered means you did not get a clear answer. The port might be open behind a firewall that silently drops your probes.
