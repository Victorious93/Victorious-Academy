---
{
  "id": 1,
  "title": "Models, ports and the vocabulary the exam expects",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "At which OSI layer does a router make forwarding decisions?",
      "options": [
        "Layer 3, Network",
        "Layer 2, Data link",
        "Layer 7, Application"
      ],
      "answer": 0,
      "explanation": "Routers use IP addresses, which belong to the network layer."
    },
    {
      "question": "What does a switch normally use to forward frames?",
      "options": [
        "IP addresses",
        "MAC addresses",
        "Port numbers"
      ],
      "answer": 1,
      "explanation": "Traditional switches learn MAC addresses and forward frames at layer 2."
    },
    {
      "question": "Which port does DNS use?",
      "options": [
        "25",
        "110",
        "53"
      ],
      "answer": 2,
      "explanation": "DNS uses port 53 over UDP and TCP."
    },
    {
      "question": "What is the PDU name for data at the transport layer in TCP?",
      "options": [
        "Segment",
        "Frame",
        "Bit"
      ],
      "answer": 0,
      "explanation": "TCP data units are segments; UDP data units are datagrams."
    },
    {
      "question": "Ping by IP works but ping by name fails. Which service is suspect?",
      "options": [
        "DHCP lease on the switch",
        "DNS",
        "The power supply"
      ],
      "answer": 1,
      "explanation": "IP connectivity works, so name resolution is the likely failure."
    },
    {
      "question": "Which protocol replaced Telnet for secure remote administration?",
      "options": [
        "FTP",
        "SNMP",
        "SSH"
      ],
      "answer": 2,
      "explanation": "SSH encrypts the session on port 22."
    }
  ]
}
---

## In plain words

The OSI model is a stack of shipping layers, from the truck on the road up to the label on the parcel. When something goes wrong, naming the layer tells you which department to call.

## Learn

The exam leans on two models. The **OSI model** has seven layers: **1 Physical** (bits on a medium), **2 Data link** (frames and MAC addresses on one network), **3 Network** (packets and IP routing), **4 Transport** (segments, TCP and UDP, ports), **5 Session**, **6 Presentation**, **7 Application**. The **TCP/IP model** compresses these into four or five layers: link, internet, transport, application. Use OSI for vocabulary and for troubleshooting ("this is a layer 2 problem"), and TCP/IP for how real protocols work. The unit of data has names by layer: bits, frames, packets, segments (TCP) or datagrams (UDP). See [layers and encapsulation](#lesson/5) for a worked packet journey.

Match devices to layers. A **hub** and **repeater** act at layer 1. A **switch** forwards by MAC address at layer 2 (a **layer 3 switch** also routes). A **router** forwards by IP at layer 3. A **firewall** filters at layers 3 to 7 depending on type. An **access point** bridges wireless clients onto the wired LAN at layers 1 and 2.

Ports matter because they identify services. Memorise this core table, and keep adding to it:

| Port | Service | Notes |
|---|---|---|
| 20/21 | FTP | Unencrypted; prefer SFTP |
| 22 | SSH, SFTP, SCP | Encrypted remote access |
| 23 | Telnet | Unencrypted; avoid |
| 25 / 587 | SMTP | Email sending |
| 53 | DNS | UDP and TCP |
| 67/68 | DHCP | UDP, server/client |
| 80 / 443 | HTTP / HTTPS | |
| 110 / 995 | POP3 / POP3S | |
| 143 / 993 | IMAP / IMAPS | |
| 161/162 | SNMP | Monitoring |
| 389 / 636 | LDAP / LDAPS | Directory |
| 445 | SMB | File sharing |
| 3389 | RDP | Remote desktop |

## Worked example

"Users can ping the server by IP but not by name." Ping working proves layers 1 to 3 are healthy. A failure by name points at **DNS**, which uses port 53 and an application-layer protocol. That reasoning from layer to cause is what the exam rewards.

## Practice

1. Draw the OSI stack and place five protocols and three devices on it.
2. Say each port in the table from memory, then check it.
3. Explain how a frame differs from a packet.

## Common mistake

Memorising layer names without being able to use them. The test is whether you can read a scenario and say which layer the fault is at.
