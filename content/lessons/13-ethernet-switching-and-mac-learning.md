---
{
  "id": 13,
  "title": "Ethernet switching and MAC learning",
  "level": 3,
  "visual": null,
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

## Learn

Predict how a bridge learns and forwards. Distinguish known unicast, unknown unicast, broadcast and multicast. Explain why a capture sees only part of a switched network.

## Learn from sources forward by destinations

A learning Ethernet bridge records the source MAC address of a received frame and the port and VLAN on which it arrived. It uses its forwarding database to choose where a known destination should go. Entries age so the bridge can adapt when devices move. A Linux bridge exposes this state through `bridge fdb show`.

When the destination is unknown, a bridge commonly floods the frame to eligible forwarding ports in that VLAN except the incoming port. Broadcast is also distributed within the broadcast domain. Multicast can be constrained by mechanisms such as IGMP or MLD snooping, which depend on correct control traffic and implementation. Flooding is not a router sending the frame throughout the internet.

On a switched network, a normal host capture generally sees traffic addressed to it, relevant group traffic and any traffic the switch actually sends to its port. Promiscuous mode lets the adapter pass more received frames to capture software; it does not compel a switch to copy every other conversation. A mirror port or suitable tap provides a different observation point.

Switch ports have counters and link state. A rising error count may identify a physical issue. A rapidly moving source MAC can indicate a loop, a mobility event, virtualization or another topology condition. One observation is a starting point; correlate it with the design and time.

## Anatomy of an Ethernet frame

An Ethernet frame carries a destination MAC address, a source MAC address, an EtherType that names the payload, the payload itself and a frame check sequence. IANA keeps the EtherType registry (reference S179): 0800 is IPv4, 86DD is IPv6 and 8100 is the 802.1Q customer VLAN tag that lesson 14 explains. Lesson 10 already used 0806 for ARP. Capture tools print the EtherType, so you can confirm what a frame carries; tcpdump with `-e` shows it as, for example, `ethertype IPv4 (0x0800)`.

## MAC address structure

Two bits in the first octet of a MAC address have special meaning (reference S180). The Group bit (value 01) marks a multicast or broadcast destination; ordinary unicast addresses leave it clear. The Local bit (value 02) marks a locally assigned address rather than a globally unique one assigned under a manufacturer's prefix, and manufacturers' prefixes are always assigned with that bit clear. That is why this course's labs use addresses such as 02:00:00:00:09:01: the first octet 02 has the Local bit set and the Group bit clear, so it is a locally administered unicast address that cannot collide with a vendor's assignment. IPv6 multicast MAC addresses start with 33:33, which has both bits set.

## The forwarding database

For every frame a bridge does two separate things. It learns: the source address and the arrival port, per VLAN, go into the forwarding database, refreshing any older entry. Then it looks up the destination: a known unicast address goes out one port, while an unknown unicast or a broadcast frame is flooded to the other forwarding ports in that VLAN. Entries that are not refreshed age out; on a Linux bridge the default ageing time is 300 seconds (reference S05). `bridge fdb show` lists the table and `bridge fdb del` removes one entry (reference S177), which is a safe way to make flooding happen on purpose in a lab. If the same source address appears on two ports in quick succession, a device moved, a virtual machine migrated, or there is a loop; lesson 15 deals with loops.

## Multicast on a switch

Without help, a switch floods multicast the way it floods broadcast, so every port carries a group's traffic even where nobody listens (reference S181). IGMP snooping for IPv4 and MLD snooping for IPv6 let a switch watch group membership reports and send a group only toward the ports that asked for it. Snooping depends on that control traffic, including the queries sent by an IGMP or MLD querier; when the reports stop, the switch's view goes stale. The current protocol specifications are RFC 9776 for IGMPv3 (reference S71) and RFC 9777 for MLDv2 (reference S182), which replaced RFC 3376 and RFC 3810.

## Seeing traffic on a switched LAN

On a switched network a capture sees, by default, only what the capturing machine would receive anyway: unicast addressed to it, broadcasts, and multicast it receives (reference S25). Promiscuous mode switches off the adapter's own address filter, but the switch still decides which frames reach that port. To observe traffic between two other hosts, use a switch's mirror (monitor) port, an inline network tap, or capture on the router or bridge interface that carries the traffic. Set these up only on equipment you run, for traffic you are responsible for.

## Defensive note: a full table

A switch has limited memory for its address table. Flooding it with fake source addresses can push some switches into a fail-open state in which they send frames to every port like a hub (reference S25). The symptom is a sudden rise of unicast traffic for other hosts on many ports. Managed switches offer controls such as limiting the number of addresses learned on a port; check the switch's counters and logs. Never try to cause this on a network you do not own.

## Worked example

Three hosts connect to three switch ports. The bridge has learned A on port 1 and B on port 2. A frame from A to B can use port 2. A frame from A to an unknown C is flooded to eligible ports 2 and 3. Once C replies from port 3, the bridge learns C there. Source learning and destination lookup are different operations.

Now delete B's entry from the table while A still has B in its ARP cache. A's next frame to B is unicast to B's MAC address, but the bridge no longer knows B's port, so it floods that one frame to ports 2 and 3. Host C sees a frame that was never meant for it. B's reply arrives from port 2, the bridge learns B again, and the following frames go to port 2 only. One deleted entry, one flooded frame: the lab below shows exactly that.

## Practice

Use the bundled packet model activity to update a forwarding table one frame at a time. Then inspect a Linux bridge if your lab has one. Explain why a capture on host A may miss a unicast conversation between B and C. Keep the predicted and observed observation points separate.

## Lab: learn, flood and relearn

Run this only as root in a disposable Linux VM. It builds a bridge and three hosts inside network namespaces and touches no real interface (references S05, S177, S178).

```sh
ip netns add vn-sw
n=1
for h in a b c; do
  ip netns add vn-h$h
  ip link add vh$h type veth peer name p$h
  ip link set vh$h netns vn-h$h
  ip link set p$h netns vn-sw
  ip -n vn-h$h link set vh$h address 02:00:00:00:09:0$n
  ip -n vn-h$h addr add 10.9.0.$n/24 dev vh$h
  ip -n vn-h$h link set vh$h up
  n=$((n+1))
done
ip -n vn-sw link add br0 type bridge
for h in a b c; do ip -n vn-sw link set p$h master br0 up; done
ip -n vn-sw link set br0 up
```

Start a capture on C in a second terminal with `ip netns exec vn-hc tcpdump -nn -e -i vhc arp or icmp`. Then, in the first terminal:

```sh
bridge -n vn-sw fdb show br br0 | grep -v permanent
ip netns exec vn-ha ping -c 3 10.9.0.2
bridge -n vn-sw fdb del 02:00:00:00:09:02 dev pb master
ip netns exec vn-ha ping -c 2 10.9.0.2
bridge -n vn-sw fdb show br br0 | grep -v permanent
```

When this lab was run for the course, C saw A's ARP broadcast (`who-has 10.9.0.2 tell 10.9.0.1`) but none of the first three echo requests. After the delete it saw exactly one echo request addressed to 02:00:00:00:09:02, and the last table listing showed B learned again on port `pb`. Your timestamps will differ. Clean up with Ctrl-C on the capture and `for n in vn-sw vn-ha vn-hb vn-hc; do ip netns del $n; done`.


## On Android

Since Android 10, MAC randomization is on by default for client mode, the hotspot (SoftAp) and Wi-Fi Direct, and the randomized address is generated per SSID and kept for that SSID (reference S183). An app without the required permissions that asks for the device's MAC address through WifiInfo gets 02:00:00:00:00:00, a locally administered placeholder (reference S184). So a switch or access point sees a phone's per-network address, not its factory one. Lesson 18 shows what that does to DHCP reservations.

## Common mistake

A switch's MAC table and a host's ARP table are different tables with different purposes. One maps Ethernet destinations to forwarding ports; the other resolves local IP next hops to link-layer addresses.

## Evidence to keep

A frame-by-frame forwarding table, a capture-position drawing, and the before and after `bridge fdb show` listings from the lab with a note on which frames C saw. Reading: S05, S18, S25, S71, S177, S178, S179, S180, S181, S182, S183, S184.
