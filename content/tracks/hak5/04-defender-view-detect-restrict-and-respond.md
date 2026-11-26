---
{
  "id": 4,
  "title": "Defender view: detect, restrict and respond",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why do USB allow-lists not fully eliminate the risk?",
      "options": [
        "Devices can spoof identifiers",
        "Allow-lists do not exist",
        "USB is encrypted"
      ],
      "answer": 0,
      "explanation": "Attackers can imitate allowed vendor and product IDs."
    },
    {
      "question": "Which detection signal suggests a keystroke injector?",
      "options": [
        "A slow download",
        "A new keyboard followed by inhumanly fast typing",
        "A full disk"
      ],
      "answer": 1,
      "explanation": "Injected input is faster than a human can type."
    },
    {
      "question": "What is a good response when staff find an unknown USB device?",
      "options": [
        "Plug it in to see what it is",
        "Throw it away",
        "Do not plug it in; report it to security"
      ],
      "answer": 2,
      "explanation": "Plugging in exposes the machine and destroys evidence."
    },
    {
      "question": "Which Linux tool provides USB device allow-listing?",
      "options": [
        "USBGuard",
        "cron",
        "tar"
      ],
      "answer": 0,
      "explanation": "USBGuard authorises devices by rules."
    },
    {
      "question": "How does least privilege reduce the impact of injected keystrokes?",
      "options": [
        "It stops USB working",
        "The typed commands run with a limited account",
        "It encrypts the keyboard"
      ],
      "answer": 1,
      "explanation": "Fewer privileges mean fewer possible actions."
    },
    {
      "question": "Which Windows event records a new external device?",
      "options": [
        "Event 4624",
        "Event 7036",
        "Event 6416"
      ],
      "answer": 2,
      "explanation": "Audit PNP Activity records new external devices as event 6416."
    },
    {
      "question": "What is a sensible way to roll out a USBGuard policy?",
      "options": [
        "Start in monitoring, learn normal, then enforce",
        "Block everything on day one",
        "Disable it"
      ],
      "answer": 0,
      "explanation": "Staged rollout avoids locking out legitimate devices."
    }
  ]
}
---

## In plain words

To defend against a tool, you learn what it needs. A keystroke injector needs an open USB port that trusts a keyboard, so you control the port, limit what a keyboard can do and watch for typing that is far too fast.

## Learn

Anyone who understands these devices should also understand how to stop them. Defence uses layers: **policy**, **technical controls**, **detection** and **people**.

**Control USB devices.** On Windows, use group policy or endpoint management to restrict **device installation** to approved classes or vendor and product IDs, and block removable storage where not needed. On Linux, tools such as **USBGuard** implement an allow-list of devices by class and identifiers. Recognise the limit: a device can **spoof** identifiers, so allow-lists reduce risk without eliminating it, and a keyboard from an allowed vendor looks the same as any other.

**Reduce the payoff.** Enforce **screen locks**, least-privilege accounts (a typed script running as a non-admin user can do far less), application allow-listing, script and PowerShell constrained modes, and disk encryption. Disable auto-run features. Where physical exposure is high (public kiosks, conference rooms), use port blockers or disable unused ports in firmware.

**Detect.** Endpoint tools can alert on a new HID device followed by a burst of keystrokes much faster than a human can type, or on a new network adapter appearing on a workstation. On networks, use **NAC with 802.1X**, **port security** and **MAC address monitoring**, and watch for **unknown devices** appearing on switch ports, unexpected DHCP clients and rogue access points. Log USB insertion events and forward them to the SIEM.

**Respond and train.** Have a procedure for found devices: do not plug them in, report them to security, and preserve them for analysis. Train staff that unexpected USB drives, cables and "free" gifts are a risk, and run authorised physical tests to check the policy works.

## Worked example

A company sees repeated "new keyboard connected" events at 3 a.m. on a locked workstation in a reception area. Investigation finds a visitor's cable, which was a malicious implant. Controls added: USB device allow-listing, port covers at reception, an alert on new HID devices followed by rapid input, and a policy to give visitors approved charging points only.

## Going deeper: concrete defensive controls and logs

On Windows, **Device Installation Restrictions** in Group Policy can allow only approved device classes or IDs, and removable-storage policies can block storage while leaving keyboards working. The **Security log** can record when new external devices are recognised (the "Audit PNP Activity" setting generates event 6416, "A new external device was recognized"), which feeds your alerts. Combine this with endpoint detection that notices a new keyboard followed by very rapid typing.

On Linux, **USBGuard** implements an allow-list. Useful commands: `usbguard list-devices` shows what is attached, `usbguard generate-policy` records the current devices as an initial policy, and `usbguard allow-device ID` permits a specific one after review. Watch kernel messages with `journalctl -k` or `udevadm monitor` to see devices appear. Apply policy in stages: start in monitoring mode, learn what is normal, then enforce.

Pair technical controls with **physical** ones (port blockers in public areas, locked rooms, cable-lock policies) and **awareness** (never plug in unknown devices; hand them to security). Test the controls with an authorised, documented drill and record how long detection took.

## Practice

1. List five technical controls and the attack step each one interrupts.
2. Write a short staff notice: "I found a USB device. What do I do?"
3. For your own lab, enable a device allow-list and prove it blocks a new USB keyboard.

## Common mistake

Assuming "we blocked USB storage" covers everything. Keyboards, network adapters and other classes are separate device types and need their own policy.
