---
{
  "id": 49,
  "title": "Raspberry Pi as a network endpoint",
  "level": 9,
  "visual": "14-embedded",
  "references": [
    "S97",
    "S98",
    "S99"
  ],
  "quiz": [
    {
      "question": "What should precede imaging a Pi's storage?",
      "options": [
        "Changing all GPIO pins",
        "Assuming every attached drive is empty",
        "Confirming the exact target and preserving needed data"
      ],
      "answer": 2,
      "explanation": "Writing an OS image replaces contents on the selected destination."
    },
    {
      "question": "Can unstable Pi power resemble network instability?",
      "options": [
        "No",
        "Only without Wi-Fi",
        "Yes"
      ],
      "answer": 2,
      "explanation": "Power and thermal faults can interrupt a networked service."
    },
    {
      "question": "Does a .local name prove device identity?",
      "options": [
        "No",
        "Yes",
        "Only for Raspberry Pi"
      ],
      "answer": 0,
      "explanation": "mDNS convenience does not replace authenticated identity."
    }
  ]
}
---

## Learn

Identify a Pi model and its interfaces. Prepare a headless service host. Verify power, storage and network state before blaming software.

## A small computer with real operating responsibilities

A Raspberry Pi running Linux is a general-purpose network endpoint. Model capabilities differ: Ethernet, wireless bands, USB controllers, RAM and power requirements are not identical across the family. A Pi Zero 2 W can serve a small endpoint; a Pi 5 can support more demanding workloads, subject to memory, cooling and storage. Choose based on the actual task rather than a universal Pi recipe.

Use Raspberry Pi Imager and the official OS documentation to prepare storage. Confirm the selected destination before imaging because writing an OS image replaces existing contents. Configure a unique account and, for headless use, the intended hostname, wireless credentials and SSH access through the supported workflow. Do not assume old default credentials remain current.

Start with stable power, compatible storage and a known-good network connection. Undervoltage, overheating or storage faults can look like networking instability. Identify the model and OS, inspect interface state and verify the default route and resolver. A local console is valuable when initial remote access fails.

Use a DHCP reservation or an explicitly managed address rather than hoping a lease never changes. mDNS may make a hostname convenient on a local link, but it is not guaranteed across routed networks and is not authentication. Keep an inventory record containing model, hostname, address, MAC, OS version and purpose.

## Worked procedure

After installing and booting the Pi with the official setup workflow, use its console:

```bash
cat /etc/os-release
ip -br address
ip route
hostname
```

Verify its address before connecting from the admin computer. Use `ssh YOUR_USER@PI_ADDRESS` with your real configured user and observed address; those uppercase words are replacement fields, not defaults. Verify the SSH host key through a trusted local view before accepting a changed identity.

## Practice

Complete the Pi portion of Lab 23. Test a local request first and a remote request second. Record power supply and storage details with the network baseline. If you have only one Pi running another project, use a spare storage card or a VM for service exercises so your existing setup remains recoverable.

## Common mistake

A Pi that disconnects under load may have a power or thermal problem. Correlate system evidence and physical conditions instead of repeatedly changing Wi-Fi settings.

## Evidence to keep

A hardware inventory, boot record and verified local/remote path. Reading: S97, S98, S99.
