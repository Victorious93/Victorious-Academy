---
{
  "id": 13,
  "title": "Ethernet switching and MAC learning",
  "level": 3,
  "visual": null,
  "format": "cards",
  "hook": "Predict how a bridge learns and forwards, and explain why a capture sees only part of a switched network.",
  "evidence": "desk-checked",
  "references": [
    "S05",
    "S18",
    "S25",
    "S71",
    "S177",
    "S178",
    "S179",
    "S180",
    "S181",
    "S182",
    "S183",
    "S184"
  ],
  "quiz": [
    {
      "question": "Which field does a learning bridge use to learn a port association?",
      "options": [
        "DNS TTL",
        "Destination TCP port",
        "Source MAC"
      ],
      "answer": 2,
      "explanation": "The bridge learns where a source was seen and uses destination lookup for forwarding."
    },
    {
      "question": "What commonly happens to unknown unicast within a VLAN?",
      "options": [
        "It is broadcast through every router",
        "It is flooded to eligible forwarding ports",
        "It is always dropped"
      ],
      "answer": 1,
      "explanation": "Flooding is limited by VLAN membership, forwarding state and other applicable controls."
    },
    {
      "question": "Does promiscuous mode force a switch to copy all traffic to you?",
      "options": [
        "Yes",
        "Only if the NIC is gigabit",
        "No"
      ],
      "answer": 2,
      "explanation": "The adapter can process received frames, but the switch still determines which frames reach that port."
    },
    {
      "type": "order",
      "question": "Put a learning bridge's handling of one frame in order.",
      "items": [
        "The frame arrives on a port",
        "The bridge records the source MAC address and that port",
        "The bridge looks up the destination MAC address",
        "The frame leaves one port, or is flooded if the destination is unknown"
      ],
      "explanation": "Source learning happens first and destination lookup second; they are separate operations (reference S05)."
    },
    {
      "type": "typed",
      "question": "Which EtherType value identifies IPv6? Give the four hexadecimal digits.",
      "answer": [
        "86DD",
        "0x86DD"
      ],
      "explanation": "The IANA EtherType registry lists 86DD for IPv6, 0800 for IPv4 and 8100 for the 802.1Q customer VLAN tag (reference S179)."
    },
    {
      "question": "A lab host has the MAC address 02:00:00:00:09:01. What does the first octet, 02, tell you?",
      "options": [
        "It is a multicast group address",
        "It is a locally administered unicast address, not a vendor-assigned one",
        "It belongs to an IPv6-only interface"
      ],
      "answer": 1,
      "explanation": "02 sets the Local bit and leaves the Group bit clear, so the address is locally assigned and unicast (reference S180)."
    },
    {
      "type": "multi",
      "question": "On a switched LAN, which of these let you see unicast traffic between two other hosts?",
      "options": [
        "A switch mirror (monitor) port",
        "An inline network tap",
        "A capture on the router or bridge interface that carries the traffic",
        "Promiscuous mode on an ordinary access port"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Promiscuous mode only removes the adapter's own filter; the switch still decides what reaches that port. A mirror port, a tap or a capture on the forwarding device changes the observation point (reference S25)."
    },
    {
      "question": "On Android 10 and later, which MAC address does a phone use by default when it joins a newly added Wi-Fi network?",
      "options": [
        "Its factory MAC address",
        "A new random address for every frame",
        "A randomized address generated for that SSID and kept for it"
      ],
      "answer": 2,
      "explanation": "MAC randomization is on by default for newly added networks, and the randomized address is generated per SSID and persistent (reference S183)."
    }
  ]
}
---

## A switch learns who lives on each port. How?

**You'll learn** to predict how a bridge learns and forwards, and to explain why a capture sees only part of a switched network.

## Try it: where does this frame go?

::: {.vblock data-type="predict" data-id="l13-c2"}
**Predict:** The bridge has learned host A on port 1 and host B on port 2. A sends a frame to C, which the bridge has never seen. Where does the frame go?

- Out port 2 only, toward B
- Flooded to eligible ports 2 and 3
- Dropped, because C is unknown

```json
{"answer":1,"why":"C is an unknown unicast destination, so the bridge floods the frame to eligible forwarding ports in that VLAN except the incoming port. Once C replies from port 3, the bridge learns C there."}
```
:::

## Learn from the source, forward by the destination

A learning bridge records the **source MAC address** of a frame, with the port and VLAN where it arrived. Then it looks up the **destination**:

- **Known unicast:** out one port.
- **Unknown unicast or broadcast:** flooded to the other forwarding ports in that VLAN.
- **Multicast:** can be limited by IGMP or MLD snooping.

**Takeaway:** Source learning and destination lookup are separate operations.

## Anatomy of a frame and an address

A frame carries destination MAC, source MAC, an **EtherType**, the payload and a frame check sequence. IANA lists 0800 for IPv4, 86DD for IPv6, 8100 for the 802.1Q VLAN tag and 0806 for ARP.

Two bits in the first MAC octet matter:

| Bit | Value | Meaning |
|---|---|---|
| Group | 01 | Multicast or broadcast |
| Local | 02 | Locally assigned |

02:00:00:00:09:01 is a locally administered unicast address. IPv6 multicast MACs start with 33:33.

## The forwarding database

Unrefreshed entries age out; a Linux bridge defaults to **300 seconds**. `bridge fdb show` lists the table, and `bridge fdb del` removes one entry.

If one source appears on two ports in quick succession, a device moved, a virtual machine migrated, or there is a loop (lesson 15).

::: {.vblock data-type="microcheck" data-id="l13-c5q"}
The bridge has learned B on port 2. You delete B's entry while A still knows B's MAC address. What happens to A's next unicast frame to B?

- It is dropped
- It is flooded to the other forwarding ports, and B's reply teaches the bridge B's port again
- The bridge asks B with an ARP request first

```json
{"answer":1,"explanation":"The frame is still unicast to B's MAC address, but the bridge no longer knows B's port, so it floods that one frame. B's reply arrives from port 2, the bridge learns B again, and later frames go to port 2 only."}
```
:::

## Multicast and what a capture sees

Without help, a switch floods multicast like broadcast. IGMP snooping (IPv4) and MLD snooping (IPv6) send a group only toward ports that asked.

**Promiscuous mode** turns off the adapter's own filter, but the switch still decides which frames reach the port. To see unicast between two other hosts, use a mirror port, an inline tap, or the router or bridge that carries the traffic, only on equipment you run.

**Defensive note:** fake source addresses can fill a switch's table, making some switches act like a hub.

## Lab: learn, flood and relearn

**Disposable Linux VM only, as root.** Capture on C, ping B from A, delete B's entry, and ping again.

::: {.vblock data-type="steps" data-id="l13-c7"}
1. A pings B; the bridge learns both.
2. B's entry is deleted.
3. A's next frame to B is flooded.
4. B replies, and the bridge relearns B.

```json
{"steps":[{"title":"1. Learn","detail":"A pings B. The bridge learns A and B from the source address of each frame."},{"title":"2. Delete","detail":"B's entry is removed with bridge fdb del, while A still has B in its ARP cache."},{"title":"3. Flood","detail":"A's next frame to B is unicast to B's MAC address, but the bridge no longer knows B's port, so it floods that one frame. C sees it."},{"title":"4. Relearn","detail":"B's reply arrives from port 2, the bridge learns B again, and later frames go to port 2 only."}]}
```
:::

When run for the course, C saw A's ARP broadcast but none of the first three echo requests. After the delete, C saw exactly one echo request to 02:00:00:00:09:02, and B was learned again on `pb`.

## On Android

Since Android 10, MAC randomization is on by default, generated per SSID and kept for that SSID. A switch sees a phone's per-network address, not its factory one. Lesson 18 shows the effect on DHCP reservations.

## Common mistake → Quick fix

**Mistake:** Treating a switch's MAC table and a host's ARP table as the same thing.

**Quick fix:** One maps Ethernet destinations to forwarding ports; the other resolves local IP next hops to link-layer addresses.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l13-c10"}
- **Learn:** source MAC + arrival port and VLAN. **Forward:** look up the destination MAC.
- **Unknown unicast / broadcast:** flooded within the VLAN.
- **Ageing:** 300 seconds by default on a Linux bridge.
- **EtherTypes:** 0800 IPv4, 86DD IPv6, 8100 VLAN tag, 0806 ARP.
- **Capture:** promiscuous mode does not make a switch copy other conversations.
:::
