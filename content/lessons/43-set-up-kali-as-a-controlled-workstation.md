---
{
  "id": 43,
  "title": "Set up Kali as a controlled workstation",
  "level": 8,
  "visual": "13-kali-workflow",
  "references": [
    "S85",
    "S86",
    "S87"
  ],
  "quiz": [
    {
      "question": "Which VM choice can unintentionally expose the household LAN?",
      "options": [
        "A bridged assessment adapter",
        "A synthetic IQ generator",
        "An offline packet file"
      ],
      "answer": 0,
      "explanation": "A bridge can place the VM directly on the existing network."
    },
    {
      "question": "Should Kali use Ubuntu repositories to repair a package issue?",
      "options": [
        "Only for network tools",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Mixing distribution repositories can break package compatibility and support assumptions."
    },
    {
      "question": "What belongs in a Kali baseline?",
      "options": [
        "Only the administrator nickname",
        "Only a wallpaper",
        "OS, tool versions and adapter topology"
      ],
      "answer": 2,
      "explanation": "Version and network context make a workflow reproducible."
    }
  ]
}
---

## Learn

Choose an isolated VM arrangement. Record versions and snapshots. Separate a tool distribution from a methodology.

## Give the tools a bounded environment

Kali Linux packages many security assessment tools, but installing it does not replace understanding the network. Use it as a separate practice workstation so package choices and experiments do not disrupt your daily system. Download an official image using the verification procedure documented by Kali; a checksum from an untrusted source does not establish provenance.

For this course, use a VM with an internal-only network shared with an owned practice target. Use a separate NAT adapter temporarily for updates if needed, then disconnect it during bounded exercises. Hypervisors use different names for internal, host-only, NAT and bridged modes. Verify the actual routing and reachability instead of relying solely on the label.

Create a snapshot after updating and before experiments. A snapshot is convenient rollback, but not a complete independent backup. Record the image, installed package versions and adapter configuration. Kali is rolling-release software, so a screenshot of a menu from an old guide is not a stable command reference.

Use a normal account and elevate privileges only when a particular operation requires it. TCP connect scans and offline packet-file analysis can work without raw-packet privileges. Wireless monitoring usually needs suitable physical radio access. The hypervisor's virtual Ethernet interface does not provide native 802.11 visibility.

## Worked procedure

In the Kali practice VM, update through official repositories and install only the course tools you need:

```bash
sudo apt update
sudo apt full-upgrade
sudo apt install nmap tcpdump tshark curl dnsutils python3-scapy
```

Review package-manager prompts before accepting them. A first update may require a reboot; check the distribution's current guidance. Do not add Ubuntu repositories to Kali to solve a missing package.

## Practice

Record `cat /etc/os-release`, `ip -br address`, `ip route` and `nmap --version`. Draw which VM interfaces can reach the internet and which can reach only the practice target. Demonstrate that your target address belongs to the intended environment before scanning it.

## Common mistake

Using a bridged adapter unintentionally can place assessment traffic on a household or organizational LAN. Verify the network mode and target before the first active probe.

## Evidence to keep

A VM configuration record, snapshot checkpoint and scope sheet. Reading: S85, S86, S87.
