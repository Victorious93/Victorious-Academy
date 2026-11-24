---
{
  "id": 13,
  "title": "Ethernet switching and MAC learning",
  "level": 3,
  "visual": null,
  "references": [
    "S05",
    "S18",
    "S25"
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

## Worked example

Three hosts connect to three switch ports. The bridge has learned A on port 1 and B on port 2. A frame from A to B can use port 2. A frame from A to an unknown C is flooded to eligible ports 2 and 3. Once C replies from port 3, the bridge learns C there. Source learning and destination lookup are different operations.

## Practice

Use the bundled packet model activity to update a forwarding table one frame at a time. Then inspect a Linux bridge if your lab has one. Explain why a capture on host A may miss a unicast conversation between B and C. Keep the predicted and observed observation points separate.

## Common mistake

A switch's MAC table and a host's ARP table are different tables with different purposes. One maps Ethernet destinations to forwarding ports; the other resolves local IP next hops to link-layer addresses.

## Evidence to keep

A frame-by-frame forwarding table and a capture-position drawing. Reading: S05, S18, S25.
