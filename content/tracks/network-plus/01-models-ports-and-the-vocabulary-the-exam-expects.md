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
    },
    {
      "question": "What is the correct order of the TCP three-way handshake?",
      "options": [
        "SYN, SYN-ACK, ACK",
        "ACK, SYN, SYN-ACK",
        "SYN-ACK, SYN, ACK"
      ],
      "answer": 0,
      "explanation": "The client opens with SYN, the server replies SYN-ACK, and the client acknowledges."
    },
    {
      "question": "What range do dynamic (ephemeral) ports occupy?",
      "options": [
        "0 to 1023",
        "49152 to 65535",
        "1024 to 5000"
      ],
      "answer": 1,
      "explanation": "Clients commonly use ports in this range as their temporary source ports."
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

## Going deeper: following one web request down the layers

Typing a URL starts a chain. At the **application** layer the browser builds an HTTP request. The **transport** layer (TCP) first performs the **three-way handshake**: the client sends SYN, the server replies SYN-ACK, and the client answers ACK, after which both sides have agreed sequence numbers and data can flow reliably. The **network** layer wraps the segment in an IP packet with source and destination addresses. The **data link** layer wraps that in a frame addressed to the **next hop's MAC address** (found with ARP), and the **physical** layer sends bits. Each device along the path unwraps only as far as it needs: a switch reads the frame, a router reads the packet, and only the endpoints read the segment and the application data.

TCP provides ordering, acknowledgement and retransmission; **UDP** skips all that and is used where speed matters more than perfection, such as DNS queries, voice and video. Ports run from 0 to 65535: **well-known** ports are 0 to 1023, **registered** 1024 to 49151, and **dynamic** (ephemeral) 49152 to 65535, which clients pick as their source port. Delivery types to recognise: **unicast** (one to one), **broadcast** (one to all on a segment), **multicast** (one to a group) and **anycast** (one to the nearest of several).

## Practice

1. Draw the OSI stack and place five protocols and three devices on it.
2. Say each port in the table from memory, then check it.
3. Explain how a frame differs from a packet.

## Common mistake

Memorising layer names without being able to use them. The test is whether you can read a scenario and say which layer the fault is at.
