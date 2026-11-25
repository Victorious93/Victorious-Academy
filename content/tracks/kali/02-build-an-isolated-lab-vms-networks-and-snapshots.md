---
{
  "id": 2,
  "title": "Build an isolated lab: VMs, networks and snapshots",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which network mode is best for an intentionally vulnerable target?",
      "options": [
        "Bridged",
        "Directly on the internet",
        "Host-only"
      ],
      "answer": 2,
      "explanation": "Host-only keeps the target reachable only from the host and lab VMs."
    },
    {
      "question": "Why take a snapshot of a clean VM?",
      "options": [
        "You can roll back after experiments or mistakes",
        "It increases disk speed",
        "It encrypts the VM"
      ],
      "answer": 0,
      "explanation": "Snapshots capture state so recovery is quick."
    },
    {
      "question": "What is the risk of bridged networking for a scan lab?",
      "options": [
        "It disables Wi-Fi",
        "The VM appears on your real network, so scans can reach real devices",
        "It prevents snapshots"
      ],
      "answer": 1,
      "explanation": "Bridged mode gives the VM a presence on your physical LAN."
    },
    {
      "question": "Why give Kali a NAT adapter and a host-only adapter?",
      "options": [
        "To double speed",
        "Because Kali requires it",
        "NAT for updates, host-only for the lab network"
      ],
      "answer": 2,
      "explanation": "This separates internet access for updates from the isolated attack range."
    },
    {
      "question": "Which is an intentionally vulnerable training target?",
      "options": [
        "DVWA",
        "Your bank website",
        "Your school server"
      ],
      "answer": 0,
      "explanation": "DVWA is built to be insecure so people can practise legally."
    }
  ]
}
---

## In plain words

A lab is a test track. You build a safe, fenced-off place to crash things on purpose, and a snapshot is the reset button.

## Learn

A security lab has two jobs: keep experiments from escaping, and let you undo mistakes. Both come from virtualisation. Install a hypervisor (VirtualBox, VMware Workstation Player or Fusion, or on Linux, KVM with virt-manager), then create virtual machines for Kali and for a target.

The decision that matters most is the **virtual network mode**:

- **NAT:** the VM reaches the internet through the host, but is not reachable from outside. Good for updates.
- **Host-only:** the VM can talk only to the host and other VMs on that private network. This is your safe attack range.
- **Bridged:** the VM appears as a real device on your physical network. Avoid this for anything vulnerable or noisy, because your scans now touch real devices.
- **Internal network:** VMs talk only to each other, not even the host.

A good pattern is two adapters on Kali: one NAT adapter for updates and one host-only adapter for the lab, with targets only on host-only. Take a **snapshot** of each VM when it is clean. After an experiment you can roll back in seconds, which also removes any fear of breaking something.

Targets: use systems built for practice, such as Metasploitable, DVWA or OWASP Juice Shop, which are intentionally vulnerable. Run them only on host-only networks, never on a bridged or internet-exposed interface.

## Worked example

Create a host-only network, give Kali a second adapter on it, boot a target on the same network, and check addresses on both with `ip -br addr`. Confirm they are in the same /24, ping the target from Kali, and snapshot both VMs as "clean-baseline".

## Practice

1. Draw your lab as a box diagram with each adapter and its mode.
2. Prove isolation: from the target VM, try to reach the internet. It should fail on host-only.
3. Break something deliberately, then restore the snapshot and time how long recovery took.

## Common mistake

Bridging a deliberately vulnerable VM "just to make it easy". You have then put a weak system on your real network. Use host-only and share files through the hypervisor instead.
