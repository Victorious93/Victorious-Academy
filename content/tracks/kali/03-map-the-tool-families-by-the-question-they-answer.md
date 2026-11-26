---
{
  "id": 3,
  "title": "Map the tool families by the question they answer",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is a better way to learn Kali tools than memorising names?",
      "options": [
        "Install all of them",
        "Only use GUI tools",
        "Organise them by the question each answers"
      ],
      "answer": 2,
      "explanation": "Questions persist while tool names change."
    },
    {
      "question": "Which tool family answers \"what services are exposed?\"",
      "options": [
        "Port and service scanning",
        "Forensics",
        "Packet crafting"
      ],
      "answer": 0,
      "explanation": "Scanners like Nmap enumerate open ports and services."
    },
    {
      "question": "What does kali-linux-headless provide?",
      "options": [
        "Only the kernel",
        "A tool set without graphical tools",
        "A web server"
      ],
      "answer": 1,
      "explanation": "Headless is for servers or VMs without a desktop."
    },
    {
      "question": "Why avoid installing everything on a small VM?",
      "options": [
        "It breaks the kernel",
        "Kali forbids it",
        "It slows updates and obscures what you actually use"
      ],
      "answer": 2,
      "explanation": "Large unused toolsets cost disk space and update time."
    },
    {
      "question": "Password auditing tools should be used on:",
      "options": [
        "Hashes from systems you own or are authorized to test",
        "Any leaked database you find",
        "Your neighbour's Wi-Fi"
      ],
      "answer": 0,
      "explanation": "Authorization applies to credential testing exactly as it does to scanning."
    },
    {
      "question": "What is passive information gathering?",
      "options": [
        "Scanning ports",
        "Using data already published without sending traffic to the target",
        "Guessing passwords"
      ],
      "answer": 1,
      "explanation": "It avoids contacting the target directly."
    },
    {
      "question": "What should you read first when learning an unfamiliar tool?",
      "options": [
        "Its source code",
        "Nothing",
        "The examples in its help or manual page"
      ],
      "answer": 2,
      "explanation": "Examples show the intended use quickly."
    }
  ]
}
---

## In plain words

Choosing a tool is like choosing a kitchen utensil: you start from what you want to do, cut, stir or measure, not from the shiniest gadget in the drawer.

## Learn

Kali includes hundreds of tools, and memorising names is a poor strategy. Organise them by the **question** they answer, because the question stays the same while tools change.

| Question | Tool family | Examples |
|---|---|---|
| What is on this network and what is it running? | Discovery and port scanning | Nmap |
| What does this traffic say? | Packet capture and analysis | Wireshark, tcpdump |
| How does this web application behave and where does it trust input wrongly? | Web proxy and scanners | Burp Suite, curl, ZAP |
| Are these services known to be vulnerable? | Vulnerability assessment | OpenVAS/Greenbone, Nikto |
| Are passwords weak? | Password auditing (on your own hashes) | John the Ripper, hashcat |
| How secure is this wireless setup? | Wireless assessment (your own AP) | aircrack-ng suite |
| What happened on this disk or memory image? | Forensics | Autopsy, Volatility |

Kali organises these under its application menu and publishes **metapackages** so you can install groups: `kali-linux-headless` (no GUI tools), `kali-linux-default` (the standard set), `kali-linux-large`, and `kali-linux-everything`, plus focused sets named `kali-tools-*` (for example web or wireless). On a small VM, install only what you need; a disk full of unused tools is slower to update and harder to understand.

## Worked example

Question: "Which services does my lab target expose?" Tool family: port scanner. Command: `nmap -sV 192.168.56.101`. Evidence: a list of open ports with service and version. Next question: "Is that web server version known to have problems?" Move to a vulnerability assessment tool or a vendor advisory, and record the source.

## Going deeper: passive versus active, and learning a tool fast

**Passive** information gathering uses data that others already published (public records, search engines, certificate transparency logs, your own DNS records) without sending traffic to the target. **Active** gathering sends packets to the target, so it needs authorisation and leaves traces in logs. Many questions can be answered passively first, which is quieter, safer and often enough.

To learn an unfamiliar tool quickly, use a repeatable routine. Run `tool --help` and `man tool`, read the **examples** section first, and run the simplest example against your lab target. Then change *one* option at a time and compare the output. Save each command in your notes with the question it answers. Kali's tools page on kali.org lists each tool with its purpose and usage, and `kali-tweaks` offers common configuration shortcuts. The goal is not to know every option but to reach a correct, explained result without help.

## Practice

1. List five questions about your own lab and name a tool family for each.
2. Run `apt search kali-tools` and read the descriptions of three metapackages.
3. Choose one tool you do not know and read its manual page to the first example.

## Common mistake

Running a scanner because it is famous. Write the question first; if you cannot, you are not ready to run the tool yet.
