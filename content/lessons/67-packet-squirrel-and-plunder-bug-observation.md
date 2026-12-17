---
{
  "id": 67,
  "title": "Packet Squirrel and Plunder Bug observation",
  "level": 12,
  "visual": null,
  "references": [
    "S132",
    "S133",
    "S134",
    "S135",
    "S365",
    "S366",
    "S367",
    "S368",
    "S369",
    "S370",
    "S371"
  ],
  "quiz": [
    {
      "question": "Is Plunder Bug equivalent to a purely passive optical splitter?",
      "options": [
        "Yes",
        "No",
        "Only without USB"
      ],
      "answer": 1,
      "explanation": "Its documented Ethernet switching and USB observation behavior adds active dependencies."
    },
    {
      "question": "Why record link speed when inserting a tap-like tool?",
      "options": [
        "It eliminates capture loss",
        "It proves every application is encrypted",
        "It can change the measured path's capacity"
      ],
      "answer": 2,
      "explanation": "Observation hardware can affect the path it measures."
    },
    {
      "question": "Can an inline capture automatically decrypt TLS?",
      "options": [
        "Only at 100 Mb/s",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Traffic visibility does not remove end-to-end cryptographic protection."
    },
    {
      "question": "Which Packet Squirrel Mark II mode bridges without asking for an address of its own?",
      "options": [
        "NAT",
        "JAIL",
        "TRANSPARENT",
        "BRIDGE"
      ],
      "answer": 2,
      "explanation": "TRANSPARENT copies frames but requests no address, so it cannot use VPN or Cloud C2 (reference S365)."
    },
    {
      "question": "In NAT mode, which addresses do devices on the Target port receive?",
      "options": [
        "192.168.1.x",
        "172.16.32.x",
        "10.20.0.x"
      ],
      "answer": 1,
      "explanation": "The modes page gives 172.16.32.x by DHCP (reference S365)."
    },
    {
      "type": "multi",
      "question": "In which modes can the Packet Squirrel still use VPN or Cloud C2?",
      "options": [
        "NAT",
        "BRIDGE",
        "TRANSPARENT",
        "JAIL",
        "ISOLATE"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "TRANSPARENT has no address, and ISOLATE cuts the Squirrel off too (reference S365)."
    },
    {
      "question": "What does the Plunder Bug's passive mode change?",
      "options": [
        "It mutes the tap port, so the capture computer cannot send onto the link",
        "It doubles the link speed",
        "It decrypts TLS traffic"
      ],
      "answer": 0,
      "explanation": "Active mode is bidirectional; passive mode mutes the tap port (reference S370)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A 1,000 Mb/s path runs through a 10/100 observer. At most how many Mb/s can you measure through it?",
      "answer": [
        "100"
      ],
      "explanation": "The slower device caps the path, so the measurement says nothing about the original 1,000 Mb/s."
    },
    {
      "question": "Where does the Packet Squirrel capture guide say to write capture files?",
      "options": [
        "To the internal flash",
        "To external USB storage",
        "To the web interface"
      ],
      "answer": 1,
      "explanation": "Packets should always be written to an external USB storage device (reference S367)."
    }
  ]
}
---

## Learn

Choose an inline observation point. Distinguish an active appliance from a mirrored tap arrangement. Account for speed, power and capture loss.

## Observe a path without confusing the observer with the service

Packet Squirrel is an inline Ethernet appliance with model-dependent network modes and payload capabilities. Mark I and Mark II differ, and the official payload repository separates legacy material. Read the selected mode's behavior: a mode that bridges or routes can change the path being measured. A device in the path is also a new failure dependency.

Plunder Bug combines an Ethernet tap-like observation workflow with an integrated USB Ethernet interface and switching behavior. It is not a purely passive optical splitter. The documented 10/100 Ethernet class matters: inserting it into an otherwise faster path can change the negotiated or effective link behavior. Compare the baseline with and without the tool rather than using the resulting throughput as proof of the original path's capacity.

A capture interface sees only the traffic delivered to it, and the capture system can drop packets under load. Encryption remains encryption. A tap can show connection timing and headers without revealing protected application content. Store only your practice traffic and keep a bounded duration and file size.

## Worked procedure

Place the chosen tool between the owned practice client and its dedicated test network. Confirm power and link roles from the exact manual before connecting. Select the documented transparent or observation configuration for that device, and verify that the ordinary HTTP marker request still succeeds. Identify the resulting capture interface by observed enumeration; do not guess that it is always `eth1`.

On the capture host, substitute the actual observed interface:

```bash
sudo tcpdump -i OBSERVED_CAPTURE_IF -nn -c 40 \
  -w owned-lab.pcap 'host 10.20.0.10 and tcp port 8080'
```

The address is valid only if your physical practice network actually uses the course topology. Otherwise use the verified owned target's address and record that change. Generate a few known-content requests, stop at the bounded packet count or interrupt after the short observation window, and inspect the file.

## Read the modes and ports from the documentation

The Packet Squirrel Mark II has four connections, and each has one job (reference S366). The **Target** port faces the device you are observing. The **Network** port faces the rest of the network and asks for an address by DHCP in arming, NAT and bridged modes. The **USB-A** port is USB 2.0 and takes storage formatted as ext4, exFAT, FAT32 or NTFS. The **USB-C** port is for power only. A four-position switch underneath chooses what happens at boot: positions 1 to 3 run the selected payloads, and position 4, marked A, boots into arming and configuration mode. There the web interface is at `http://172.16.32.1:1471` and SSH listens on 172.16.32.1, reached from a computer on the Target port.

A payload picks the network mode with `NETMODE` (reference S365):

- **NAT:** the Squirrel routes, takes an address from the Network side and gives targets addresses in 172.16.32.x.
- **BRIDGE:** frames are copied unchanged between the two sides, and the Squirrel also asks for its own address.
- **TRANSPARENT:** a bridge that asks for no address, so it cannot use VPN or Cloud C2.
- **JAIL:** targets are cut off and get no address, while the Squirrel keeps its own access.
- **ISOLATE:** targets and the Squirrel are both cut off until a payload changes the mode or the device reboots.

For observation in this course, BRIDGE or TRANSPARENT is the right family, because the target's path should stay as it was. Captures belong on the USB drive: the capture page says packets "should always be written to an external USB storage device", and it names `br-lan` as the usual capture interface because it bridges the Target and Network ports (reference S367). Many Mark I payloads run on the Mark II with little change, but Python 2 payloads are the likeliest to need edits, and VPN is no longer a separate mode (reference S368).

The Plunder Bug is simpler. It goes inline between two Ethernet devices, mirrors the frames between its two RJ45 ports to the USB-C tap port, and appears on the computer as an "ASIX AX88772C USB Ethernet" interface (reference S369). In its default **active** mode the tap port is bidirectional and acts as an extra Ethernet port on the target LAN; **passive** mode mutes it (reference S370). The documentation recommends passive mode, because a capture laptop starts sending its own DHCP, IPv6 and discovery traffic as soon as a new interface appears. The same hardware can even serve as a simple switch (reference S371), which is the clearest proof that it is not a passive optical splitter.

## Worked example

This program writes the mode facts above as a table, then models the difference between an active and a passive tap port and the speed cap of a 10/100 observer. No device is involved.

```python
# Victorious lab model: Packet Squirrel Mark II network modes and a mirrored tap, no hardware.
# Mode facts are from the Mark II "Networking and modes" page; the frames are made up.
MODES = {
    # mode: (Squirrel gets its own address, targets reach the network, VPN and Cloud C2 possible)
    "NAT":         (True,  True,  True),
    "BRIDGE":      (True,  True,  True),
    "TRANSPARENT": (False, True,  False),
    "JAIL":        (True,  False, True),
    "ISOLATE":     (False, False, False),
}
yes = lambda b: "yes" if b else "no"
print(f"{'mode':<12} {'own address':<12} {'targets out':<12} VPN/C2")
for name, (own, out, c2) in MODES.items():
    print(f"{name:<12} {yes(own):<12} {yes(out):<12} {yes(c2)}")

# A tap copies every frame between its two Ethernet ports to the USB-C tap port.
frames = ["ARP who-has 10.20.0.10", "TCP SYN :8080", "TCP SYN-ACK", "HTTP GET /marker", "HTTP 200"]
host_sends = ["DHCP DISCOVER", "IPv6 router solicitation"]   # what a capture laptop may emit on its own
for mode in ("active", "passive"):
    mirrored = len(frames)
    leaked = len(host_sends) if mode == "active" else 0
    print(f"{mode}: tap port saw {mirrored} frames, sent {leaked} onto the link")

# A 10/100 device inline caps the path it measures.
for path_mbps in (100, 1000):
    print(f"path {path_mbps} Mb/s through a 100 Mb/s observer -> at most {min(path_mbps, 100)} Mb/s")
```

It printed:

```text
mode         own address  targets out  VPN/C2
NAT          yes          yes          yes
BRIDGE       yes          yes          yes
TRANSPARENT  no           yes          no
JAIL         yes          no           yes
ISOLATE      no           no           no
active: tap port saw 5 frames, sent 2 onto the link
passive: tap port saw 5 frames, sent 0 onto the link
path 100 Mb/s through a 100 Mb/s observer -> at most 100 Mb/s
path 1000 Mb/s through a 100 Mb/s observer -> at most 100 Mb/s
```

Read the two tap lines together. In both modes the capture sees every frame, but only the active port lets the laptop's own frames reach the link. Check that difference with the documented mute script for your operating system before the real exercise, and record which mode you used.

## Practice

Compare endpoint capture with inline capture. Record link speed, power behavior, observation interface, drop counters if available and encryption limits. Unplugging an inline tool can interrupt the path; plan the cable restoration before the exercise.

Add the mode table to your topology record: the `NETMODE` the payload set, whether the Squirrel had an address, the interface you captured on, where the capture file was written, and whether the Plunder Bug tap port was muted.

## Common mistake

Calling every inline device passive hides its power, switching and failure behavior. Characterize the actual hardware.

## Evidence to keep

A before-and-after topology and a bounded capture with known test traffic. Reading: S132, S133, S134, S135.
