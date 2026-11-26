---
{
  "id": 5,
  "title": "Networking for support technicians: ports, Wi-Fi and cables",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which port number does HTTPS use by default?",
      "options": [
        "443",
        "80",
        "3389"
      ],
      "answer": 0,
      "explanation": "HTTPS defaults to TCP 443."
    },
    {
      "question": "An IP address that starts with 169.254 usually means:",
      "options": [
        "It has a public IP",
        "The device could not reach a DHCP server and self-assigned an address",
        "It is a VPN address"
      ],
      "answer": 1,
      "explanation": "APIPA addresses indicate no DHCP lease."
    },
    {
      "question": "Which Wi-Fi band generally travels farther through walls?",
      "options": [
        "5 GHz",
        "6 GHz",
        "2.4 GHz"
      ],
      "answer": 2,
      "explanation": "Lower frequencies penetrate obstacles better, but are more crowded and slower."
    },
    {
      "question": "Which protocol and port is used for remote desktop on Windows?",
      "options": [
        "RDP, 3389",
        "Telnet, 23",
        "DNS, 53"
      ],
      "answer": 0,
      "explanation": "RDP uses TCP and UDP port 3389."
    },
    {
      "question": "Which wireless security should you avoid?",
      "options": [
        "WPA2",
        "WEP",
        "WPA3"
      ],
      "answer": 1,
      "explanation": "WEP is broken and should not be used."
    },
    {
      "question": "What is the maximum length of an Ethernet copper segment?",
      "options": [
        "1 km",
        "10 m",
        "100 m"
      ],
      "answer": 2,
      "explanation": "Twisted-pair Ethernet segments are limited to about 100 metres."
    },
    {
      "question": "What is a DHCP reservation?",
      "options": [
        "Always giving a specific device the same address",
        "Blocking a device",
        "Doubling the lease time"
      ],
      "answer": 0,
      "explanation": "The router maps a device's MAC address to a fixed IP."
    },
    {
      "question": "Which IPv4 range is Class C?",
      "options": [
        "1 to 126",
        "192 to 223",
        "128 to 191"
      ],
      "answer": 1,
      "explanation": "The first octet range 192 to 223 is Class C."
    }
  ]
}
---

## In plain words

A network from a technician's view is a postal system. Addresses say where, port numbers say which office inside the building, and a 169.254 address is a letter with a made-up return address because nobody answered.

## Learn

A+ expects you to know how a small office or home network fits together and to diagnose it. Use the full networking course for depth, starting with [switches, routers, access points and modems](#lesson/4) and [IPv4 addressing](#lesson/7), and remember these exam essentials.

**Common ports:** 20/21 FTP, 22 SSH and SFTP, 23 Telnet (unencrypted, avoid), 25 SMTP, 53 DNS, 67/68 DHCP, 80 HTTP, 110 POP3, 143 IMAP, 161/162 SNMP, 389 LDAP, 443 HTTPS, 445 SMB, 3389 RDP. Learn each number together with its protocol and whether it is encrypted.

**Addressing.** Private IPv4 ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. An address starting 169.254 (APIPA) means a DHCP failure. `ipconfig /all` (Windows) or `ip addr` (Linux) shows the details.

**Wi-Fi.** 2.4 GHz travels farther but is crowded (use channels 1, 6 and 11 in many regions); 5 GHz and 6 GHz are faster and shorter-range. Know the generations by name (Wi-Fi 5, 6, 6E, 7) and use WPA2 or WPA3, never WEP.

**Cabling.** Twisted-pair copper (Cat 5e, 6, 6a) reaches 100 m for Ethernet; fibre goes much farther and is immune to electrical interference. T568A and T568B are wiring standards for the connector ends, and a straight-through cable uses the same standard on both ends. Tools: cable tester, crimper, punch-down tool, toner probe.

## Worked example

A laptop gets IP 169.254.12.7. That is an APIPA address, assigned when no DHCP server answered. Check the cable or Wi-Fi association, confirm the DHCP service is up, then run `ipconfig /release` and `ipconfig /renew`.

## Going deeper: SOHO router settings and addressing

On a small-office router, know the settings you will be asked to change: **DHCP** (scope, lease time and **reservations** that always give a given device the same address), **port forwarding** (sending an inbound port to one internal host; open only what you need), **UPnP** (lets devices open ports automatically, which is convenient and a security risk), **DNS servers**, the **SSID** and **security mode**, and **firmware updates**. Change the default administrator password immediately.

Old IPv4 classes still appear in exams: **Class A** begins 1 to 126, **Class B** 128 to 191 and **Class C** 192 to 223, with 127 reserved for loopback. Modern networks use CIDR instead, but the class ranges help you recognise addresses. **2.4 GHz** Wi-Fi has three non-overlapping channels (1, 6, 11) in many regions, so choosing them reduces self-interference.

Know the differences between a **hub** (repeats to all ports), a **switch** (forwards by MAC address) and a **router** (connects networks), and the cloud basics for Core 1: **IaaS**, **PaaS**, **SaaS**, and the idea of shared resources scaling on demand (**elasticity**). Virtual machines need virtualisation support enabled in firmware, and a hypervisor (**Type 1** runs on bare metal, **Type 2** runs on top of an operating system).

## Practice

1. Without notes, write the ports for DNS, HTTPS, RDP, SSH and SMB.
2. Explain APIPA to a non-technical user in two sentences.
3. Identify which Wi-Fi band you would choose for a thick-walled house and why.

## Common mistake

Confusing a port number with a physical port. "Port 443" is a logical service number on an IP address; a "port" on a switch is a physical socket.
