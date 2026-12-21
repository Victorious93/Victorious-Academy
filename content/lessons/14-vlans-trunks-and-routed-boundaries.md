---
{
  "id": 14,
  "title": "VLANs trunks and routed boundaries",
  "level": 3,
  "visual": "06-segmentation",
  "format": "cards",
  "hook": "Explain VLAN membership and 802.1Q tags, and separate an access port from a trunk.",
  "evidence": "desk-checked",
  "references": [
    "S05",
    "S26",
    "S177",
    "S178",
    "S179"
  ],
  "quiz": [
    {
      "question": "Does creating VLAN 20 automatically create a DHCP scope?",
      "options": [
        "Yes",
        "Only on Wi-Fi",
        "No"
      ],
      "answer": 2,
      "explanation": "VLAN membership, addressing and DHCP configuration are separate functions."
    },
    {
      "question": "What is needed to enforce policy between routed VLANs?",
      "options": [
        "An appropriate filtering and authorization design",
        "Only a larger subnet mask",
        "Only different SSID names"
      ],
      "answer": 0,
      "explanation": "VLAN separation alone does not specify which routed flows are permitted."
    },
    {
      "question": "What can a trunk allowed-list mismatch cause?",
      "options": [
        "Automatic IPv6 encryption",
        "A faster DNS cache",
        "A VLAN's traffic fails across the link"
      ],
      "answer": 2,
      "explanation": "Both ends must admit and handle the intended tagged VLAN consistently."
    },
    {
      "type": "typed",
      "question": "Which EtherType value marks an 802.1Q customer VLAN tag? Give the four hexadecimal digits.",
      "answer": [
        "8100",
        "0x8100"
      ],
      "explanation": "IANA lists 8100 as the Customer VLAN Tag Type (C-Tag, formerly the Q-Tag) (reference S179)."
    },
    {
      "question": "A trunk allows VLANs 10 and 30 on switch A, and VLANs 10 and 20 on switch B. Which VLAN works across the link?",
      "options": [
        "VLANs 10, 20 and 30",
        "Only VLAN 10",
        "Only VLAN 30"
      ],
      "answer": 1,
      "explanation": "Only a VLAN admitted at both ends crosses the trunk, and VLAN 10 is the only one on both lists."
    },
    {
      "question": "Where do you enforce which VLAN may reach the Pi's SSH port?",
      "options": [
        "At the routing and filtering point between the VLANs",
        "In the VLAN ID number itself",
        "In the name of the wireless network"
      ],
      "answer": 0,
      "explanation": "A VLAN only separates link-layer forwarding; the permitted routed flows are decided by the filter where traffic crosses between subnets."
    },
    {
      "type": "order",
      "question": "Order the hops of a packet from a host in VLAN 10 to a host in VLAN 20 in a router-on-a-stick design.",
      "items": [
        "The host in VLAN 10 sends the frame to its gateway",
        "The switch carries it on the trunk tagged 10",
        "The router receives it on its VLAN 10 subinterface",
        "The router sends it out its VLAN 20 subinterface, tagged 20",
        "The switch removes the tag and delivers it to the host in VLAN 20"
      ],
      "explanation": "Traffic between VLANs goes up the trunk to the router's subinterface for its VLAN and comes back down tagged with the destination VLAN."
    },
    {
      "type": "multi",
      "question": "Which statements about an 802.1Q VLAN tag are true?",
      "options": [
        "It is identified by the EtherType 8100",
        "It is carried on trunk links between switches",
        "Whether it is kept or removed depends on the port's role",
        "Adding it creates a DHCP pool for that VLAN"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "The tag uses EtherType 8100 (reference S179), travels on trunks and is removed at untagged (access) ports. Addressing and DHCP are separate functions."
    }
  ]
}
---

## Two devices on the same switch, same subnet, yet they cannot talk. Why?

**You'll learn** to explain VLAN membership and 802.1Q tags, separate an access port from a trunk, and say which policy is needed between VLANs.

## Try it: which ping works?

::: {.vblock data-type="predict" data-id="l14-c2"}
**Predict:** In the lesson 14 lab, A and B are access ports in VLAN 10, and C is an access port in VLAN 20. All three hosts are in 10.9.0.0/24. Which pings from A get a reply?

- Both B and C, because they share one IP subnet
- B only, because C is in a different VLAN
- Neither, because VLAN filtering blocks all traffic

```json
{"answer":1,"why":"The prediction for this lab: A reaches B, which shares VLAN 10, and gets no reply from C even though C is in the same IP subnet, because A's ARP broadcast never leaves VLAN 10. VLANs separate link-layer forwarding."}
```
:::

## VLANs make intentional local domains

A VLAN defines a logical bridged domain. An **access port** places an endpoint's untagged traffic into one VLAN. A **trunk** carries tagged frames for several VLANs.

The 802.1Q VLAN identifier has **12 bits**; configurable IDs are **1 through 4094**.

**Takeaway:** VLANs separate link-layer forwarding, not security by themselves.

## The tag on the wire, and the Linux model

An 802.1Q tag sits after the source MAC address and starts with EtherType **8100**. It adds four bytes, which is why trunk MTU matters (lesson 28). That size comes from the IEEE 802.1Q text, which is not freely available, so this course has not confirmed it from a free source.

On a Linux bridge, `vlan_filtering` makes it honour per-port membership:

```text
bridge vlan add vid 10 dev pa pvid untagged
```

This makes `pa` an access port in VLAN 10: `pvid` classifies untagged arriving frames, and `untagged` removes the tag on exit. `bridge vlan show` lists the result.

## Native VLAN and PVID

Every port must decide what an untagged frame belongs to. On Linux that is the **PVID**; many vendors call the untagged VLAN on a trunk the **native VLAN**.

If the two ends disagree, untagged traffic lands in different VLANs on each side. It disappears or, worse, appears in a VLAN it should never reach.

**Takeaway:** Native VLAN has no universal default, so write down the setting on both ends.

## Routing between VLANs

Hosts in different VLANs are in different subnets, and each subnet's gateway is the first hop (lesson 11).

- **Router-on-a-stick:** one router trunk port, with one subinterface per VLAN.
- **Layer-3 switch:** a routed interface per VLAN, forwarding internally.

Either way, the filter deciding which VLAN may reach which service belongs at that routing point.

::: {.vblock data-type="microcheck" data-id="l14-c6q"}
In a router-on-a-stick design, the router and its filter are correct, but the trunk's allowed list on one switch drops VLAN 30. Does the packet from VLAN 10 to the Pi in VLAN 30 arrive?

- Yes, because the router checked the filter
- No, the packet never arrives
- Yes, because VLAN tags are optional

```json
{"answer":1,"explanation":"The router receives the frame tagged 10, checks the filter and sends it back down the trunk tagged 30. If the trunk's allowed list drops VLAN 30, the packet still never arrives."}
```
:::

## Worked example and lab: two VLANs on one bridge

User VLAN 10 and IoT VLAN 20 reach service VLAN 30 only on required ports. The user VLAN may SSH to the Pi from a designated admin address; IoT clients do not. The laptop's frame is tagged 10, the router checks the filter, and it returns tagged 30.

**Lab (disposable VM, root):** this lab was **not** run for the course, because the build kernel lacks bridge VLAN filtering. Put `pa` and `pb` in VLAN 10 and `pc` in VLAN 20, then ping B and C from A. Move `pc` into VLAN 10 and ping again.

::: {.vblock data-type="fault-finder" data-id="l14-c7"}
The Pi in VLAN 30 cannot be reached from VLAN 10, although the router's filter allows it.

- The trunk's allowed VLAN list on one switch drops VLAN 30
- The laptop's VLAN tag is optional
- The Pi is in the same broadcast domain as the laptop

```json
{"symptom":"A laptop in VLAN 10 cannot reach the Pi in VLAN 30, although the router and its filter are correct.","faults":["The trunk's allowed VLAN list on one switch drops VLAN 30","The laptop's VLAN tag is optional","The Pi is in the same broadcast domain as the laptop"],"answer":0,"fix":"The router sends the packet back down the trunk tagged 30. If the trunk's allowed list on either switch drops VLAN 30, the router does everything right and the packet still never arrives. Check the allowed VLAN list on both ends of every trunk."}
```
:::

## Common mistake → Quick fix

**Mistake:** Assuming a VLAN tag gives a host a gateway, DHCP pool, DNS service or security policy.

**Quick fix:** A VLAN tag creates none of these. Configure each one, and set the policy at the routing point.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l14-c9"}
- **VLAN:** a logical bridged domain.
- **Access port:** one VLAN, untagged. **Trunk:** several VLANs, tagged.
- **VLAN IDs:** 1 to 4094; identifier is 12 bits; tag starts with EtherType 8100.
- **PVID / native VLAN:** decides the VLAN of untagged frames; match both ends.
- **Between VLANs:** a router or layer-3 switch, with filtering there.
:::
