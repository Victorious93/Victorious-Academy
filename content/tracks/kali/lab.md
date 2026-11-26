---
{
  "title": "Lab: scan, capture and report on your own target",
  "minutes": 120
}
---

## Goal

Run a small, authorised assessment against a deliberately vulnerable machine that you own, collect evidence with Nmap and a packet capture, and write one professional finding.

## Safety and scope

Write this scope sentence at the top of your notes first: "I own both virtual machines on the host-only network 192.168.56.0/24. I may scan and test only those two machines." Use a **host-only** network, never bridged. The target must be an intentionally vulnerable training VM or application (for example DVWA or OWASP Juice Shop). Snapshot both VMs.

## Steps

1. **Check isolation.** From the target, confirm it cannot reach the internet. Note both addresses with `ip -br addr`.
2. **Discover.** `nmap -sn 192.168.56.0/24 -oN hosts.txt`.
3. **Enumerate.** `nmap -sV -p- TARGET -oN ports.txt -oX ports.xml`. Write one sentence per open port: service and version.
4. **Capture.** In one terminal run `sudo tcpdump -i eth1 -nn host TARGET -w web.pcap` (use your host-only interface). In another run `curl -v http://TARGET/`. Stop the capture.
5. **Read the capture.** Open `web.pcap` in Wireshark, apply `http`, and identify the request line, the status code and the Server header.
6. **Pick one issue** you can verify safely (for example an outdated service version, or a login page served over plain HTTP).
7. **Write a finding** with: title, affected asset, description, evidence (command, output, timestamp), impact, severity with a stated method, and a recommendation.
8. **Repeat the scan** after a fix (for example stop a service) and show the change with `ndiff`.

## Check your result

- Your notes contain the scope sentence, commands, timestamps and saved outputs.
- The finding is reproducible by someone else from your notes alone.
- You can explain why a *filtered* port is not the same as a *closed* one.

## Clean up

Restore both snapshots. Store captures encrypted or delete them, because they may contain credentials from your own test accounts.
