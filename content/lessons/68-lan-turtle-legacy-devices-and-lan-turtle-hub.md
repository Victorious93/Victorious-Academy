---
{
  "id": 68,
  "title": "LAN Turtle legacy devices and LAN Turtle Hub",
  "level": 12,
  "visual": null,
  "references": [
    "S136",
    "S137",
    "S138",
    "S372",
    "S373",
    "S374",
    "S375",
    "S376",
    "S377",
    "S378",
    "S396"
  ],
  "quiz": [
    {
      "question": "Should legacy Turtle instructions be assumed valid for Hub?",
      "options": [
        "Yes",
        "Only on USB-C",
        "No"
      ],
      "answer": 2,
      "explanation": "Interfaces, payload support and recovery can differ by generation."
    },
    {
      "question": "Why inventory an alternate wireless or cellular management path?",
      "options": [
        "It guarantees anonymity",
        "It only changes the case color",
        "It can cross a different trust boundary"
      ],
      "answer": 2,
      "explanation": "Additional interfaces can bypass assumptions about the primary network path."
    },
    {
      "question": "What should accompany remote administration?",
      "options": [
        "Identity, allowed sources, logs and revocation",
        "Only a permanent shared password",
        "Only a route name"
      ],
      "answer": 0,
      "explanation": "Management access is a designed security and operations function."
    },
    {
      "question": "What management address does the LAN Turtle use by default?",
      "options": [
        "192.168.4.1",
        "172.16.32.1",
        "172.16.84.1"
      ],
      "answer": 2,
      "explanation": "The default settings page gives 172.16.84.1 on SSH port 22 (reference S372)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "The LAN Turtle needs 5 V at about 0.2 A. About how many watts is that?",
      "answer": [
        "1"
      ],
      "explanation": "5 x 0.2 = 1 W, the typical figure on the power page (reference S374)."
    },
    {
      "question": "Which module setting makes a LAN Turtle module run on every boot?",
      "options": [
        "Start",
        "Enable",
        "Configure"
      ],
      "answer": 1,
      "explanation": "An enabled module starts on every boot until it is disabled (reference S375)."
    },
    {
      "type": "multi",
      "question": "What does the LAN Turtle factory reset need?",
      "options": [
        "The recovery image, not the regular firmware",
        "The reset control held for the first 5 seconds of boot",
        "A host at 192.168.1.2/24",
        "A Cloud C2 server"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "The reset page lists the recovery image, the reset hold, the static host address and the recovery page (reference S377)."
    },
    {
      "question": "Which chip is the LAN Turtle's USB Ethernet interface?",
      "options": [
        "Realtek RTL8152",
        "ASIX AX88772C",
        "Atheros AR9331"
      ],
      "answer": 0,
      "explanation": "The AR9331 is the system on chip; the USB Ethernet side is an RTL8152 (reference S373)."
    },
    {
      "question": "Can you reuse the classic Turtle's figures for the LAN Turtle Hub?",
      "options": [
        "Yes, it is the same hardware",
        "No, it is a different product with its own documentation",
        "Only the power figures"
      ],
      "answer": 1,
      "explanation": "The Hub is a USB hub with Ethernet, Wi-Fi, VPN and Cloud C2 features (reference S378)."
    }
  ]
}
---

## Learn

Identify generation-specific interfaces. Establish an authenticated management path. Separate an appliance's own traffic from forwarded host traffic.

## Give remote management an explicit boundary

The original LAN Turtle, 3G variants and LAN Turtle Hub are not identical products. The reviewed Hub product describes a USB-C Ethernet hub with additional management and wireless features. That is not proof that a legacy Turtle supports the same payload language, interfaces or recovery procedure. Record the exact model before connecting it.

Map every interface: host-facing USB function, network-facing Ethernet, wireless management where supported and any cellular path on the appropriate model. An alternate management path can be useful for recovery, but it can also bypass an intended network boundary if left broadly accessible. Define who may administer the device and how access is revoked.

Use vendor documentation to establish the management connection, change initial credentials and inspect routing. Verify whether the selected mode bridges, routes, translates or only manages. Do not enable remote tunnels merely because a module offers them. A deliberate outbound administrative connection should terminate at an owned service with identity and access controls.

## Worked project

Use a spare practice laptop and a dedicated Ethernet segment. First record the laptop's interfaces and routes without the Turtle. Attach the tool in its documented setup state and record changes. Verify the known lab service, inspect the appliance's own address and describe which traffic belongs to the host versus the tool. Keep remote fleet integration disabled until local behavior is understood.

## What the documentation says about the LAN Turtle

The classic LAN Turtle is a USB Ethernet adapter with a small Linux computer inside (reference S373): an Atheros AR9331 system on chip at 400 MHz, 64 MB of DDR2 RAM, 16 MB of flash, a 10/100 Ethernet port and a Realtek RTL8152 USB Ethernet interface on the host side. It runs from USB at 5 V and about 200 mA, which is about 1 W, and the power page warns that some phones and tablets cannot supply that much (reference S374).

On first use you plug it into your own computer. USB powers it and presents a USB Ethernet adapter, the Turtle's USB-facing side gives the computer an address by DHCP, and after about 30 seconds of boot you connect over SSH (reference S376). The default management address is 172.16.84.1 on port 22 with the user `root`. A default password is published, and you change it during the first setup (reference S372). SSH lands in the Turtle Shell, a menu for the password, MAC address, IP address and firmware updates; leaving it drops you to an ordinary shell, and `turtle` brings it back (reference S396).

Modules are the Turtle's features. A module you **enable** starts on every boot until you disable it, while a module you **start** runs now, and most must be configured first (reference S375). That difference is the boundary this lesson cares about. Enabling a remote-access module turns a bench experiment into a standing path out of the network, so in this course nothing is enabled at boot. Read what each module does so you know what a defender should look for, and leave it off.

Recovery is physical. The factory reset needs the separate recovery image from the Hak5 download portal, the case opened, the reset control held for the first 5 seconds of boot, a host set to 192.168.1.2 with netmask 255.255.255.0, and the recovery page at 192.168.1.1, followed by 5 to 10 minutes of flashing (reference S377). Print that before you need it. The LAN Turtle Hub is a different product, a USB hub with Ethernet that adds Wi-Fi, VPN and Cloud C2 management (reference S378), so read its own documentation rather than reusing these figures.

## Worked example

Check the addresses before you plug anything in. The program below lists the documented management addresses of the Hak5 tools in this course, checks that none overlaps the practice network or another tool, and finds the empty field in a management checklist.

```python
# Victorious lab model: plan a LAN Turtle's management path before plugging it in. No hardware.
import ipaddress

# Documented figures (LAN Turtle docs): 5 V at about 200 mA, typical use 1 W.
volts, amps = 5.0, 0.2
print(f"power: {volts} V x {amps} A = {volts * amps:.1f} W (docs: typical 1 W)")

# Documented management addresses. The /24 around each one is this course's assumption.
management = {
    "LAN Turtle":            "172.16.84.1/24",
    "Packet Squirrel Mk II": "172.16.32.1/24",
    "Shark Jack (arming)":   "172.16.24.1/24",
    "Pineapple NANO/TETRA":  "172.16.42.1/24",
}
lab = ipaddress.ip_network("10.20.0.0/24")   # the course's practice network
nets = {name: ipaddress.ip_interface(a).network for name, a in management.items()}
for name, net in nets.items():
    print(f"{name:<22} {str(net):<16} overlaps lab: {'yes' if net.overlaps(lab) else 'no'}")
names = list(nets)
clashes = [(a, b) for i, a in enumerate(names) for b in names[i + 1:] if nets[a].overlaps(nets[b])]
print("management clashes:", clashes if clashes else "none")

# A management-access checklist is complete only when every field has a real value.
checklist = {
    "model and generation": "LAN Turtle, 10/100 Ethernet, RTL8152 USB side",
    "firmware source": "Hak5 download portal, version recorded",
    "admin interface": "SSH over the USB Ethernet link only",
    "allowed admin source": "practice laptop 172.16.84.x",
    "initial password changed": "yes",
    "modules enabled at boot": "none",
    "logs kept": "",
    "revoke and reset steps": "factory reset procedure printed",
}
missing = [k for k, v in checklist.items() if not v]
print("checklist missing:", ", ".join(missing) if missing else "nothing")
```

It printed:

```text
power: 5.0 V x 0.2 A = 1.0 W (docs: typical 1 W)
LAN Turtle             172.16.84.0/24   overlaps lab: no
Packet Squirrel Mk II  172.16.32.0/24   overlaps lab: no
Shark Jack (arming)    172.16.24.0/24   overlaps lab: no
Pineapple NANO/TETRA   172.16.42.0/24   overlaps lab: no
management clashes: none
checklist missing: logs kept
```

The /24 around each address is an assumption, which the program says in a comment; confirm the real netmask on the device. The one finding matters: the checklist has no answer for logs, so the exercise waits until you know where the Turtle's logs go and who reads them.

## Practice

Create a management-access checklist including identity, firmware source, access interface, allowed admin source, logs, revoke/reset process and cable restoration. Perform one authenticated status check. If you do not own the relevant model, complete the interface map from primary documentation and mark all physical behavior unverified.

Fill the checklist from the documentation first: the management address and SSH port, the power draw, the modules enabled at boot (none), and the recovery steps. Mark the netmask as unverified until you have seen it on the device.

## Common mistake

An additional wireless or cellular interface can create a path outside your main firewall. Include it in the threat model and monitoring plan.

## Evidence to keep

A generation-specific interface map and a verified management path. Reading: S136, S137, S138.
