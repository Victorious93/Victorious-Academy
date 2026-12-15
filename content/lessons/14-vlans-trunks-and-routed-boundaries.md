---
{
  "id": 14,
  "title": "VLANs trunks and routed boundaries",
  "level": 3,
  "visual": "06-segmentation",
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

## Learn

Explain VLAN membership and 802.1Q tags. Separate access-port behavior from a trunk. Specify the policy needed between VLANs.

## Create intentional local domains

A VLAN defines a logical bridged domain. Ports can place untagged endpoint traffic into a configured VLAN, while links between network devices can carry tagged frames for several VLANs. The precise terms and defaults vary by platform. In Linux bridge configuration, the PVID assigns a VLAN to untagged ingress traffic and an untagged egress setting controls whether a tag is emitted on that port.

The 802.1Q VLAN identifier field has 12 bits. Conventional configurable VLAN IDs are 1 through 4094; 0 and 4095 have special meanings. A trunk's allowed VLAN list matters. Carrying a tag on a link does not establish that both ends admit it or that the far endpoint belongs to the intended broadcast domain.

VLANs separate link-layer forwarding. Communication between IP subnets commonly uses a router or a routing-capable switch. Security between those networks depends on routing policy and filtering. A network can have excellent VLAN organization and still permit every VLAN to reach every other VLAN if its routing policy allows it.

Keep management traffic in an intentionally controlled domain. Document VLAN ID, name, subnet, gateway, ports and allowed paths. Avoid assuming that "native VLAN" has an identical meaning or default across products. Inconsistent untagged handling creates confusing reachability and can undermine isolation.

## The tag on the wire

An 802.1Q tag sits after the source MAC address. It starts with the EtherType 8100, which IANA lists as the customer VLAN tag (reference S179), followed by priority bits, a drop-eligible bit and the 12-bit VLAN identifier this lesson already introduced. The tag adds four bytes to the frame, which is why trunk MTU matters (lesson 28). That size and the exact field layout come from the IEEE 802.1Q standard text, which is not freely available, so this course has not confirmed them from a free source. The free IEEE 802.1 working-group page does confirm that 802.1Q is the VLAN and VLAN-bridge standard and that 802.1D is being merged into it as one bridging standard (reference S26).

## Access ports, trunks and the Linux model

Vendors use different words, such as access, trunk, hybrid, tagged and untagged, but the model underneath is the same. A Linux bridge shows it plainly. Turning on `vlan_filtering` makes the bridge honour per-port VLAN membership (reference S178). Then each port gets a list of VLANs: `bridge vlan add vid 10 dev pa pvid untagged` puts port `pa` in VLAN 10, classifies untagged frames that arrive on it into VLAN 10 (`pvid`) and removes the tag when frames leave (`untagged`) (reference S177). That is an access port. A port that carries several VLANs with their tags kept is a trunk. `bridge vlan show` lists the result per port.

## Native VLAN and PVID

Every port has to decide what an untagged frame belongs to. On Linux that is the PVID; many vendors call the untagged VLAN on a trunk the native VLAN. If the two ends of a link disagree, untagged traffic lands in different VLANs on each side: it either disappears or, worse, appears in a VLAN it should never reach. The current text's warning stands: native VLAN has no universal default, so write down the setting on both ends.

## Routing between VLANs

Hosts in different VLANs are in different subnets, and each subnet's gateway is the first hop (lesson 11). There are two common designs. In router-on-a-stick, one router port is a trunk and the router has one subinterface per VLAN, each with that subnet's gateway address; traffic between VLANs goes up the trunk and comes back down it. In a layer-3 switch, the switch itself has a routed interface per VLAN and forwards between them internally. Either way, the filter that decides which VLAN may reach which service belongs at that routing point, because the VLAN ID itself grants nothing.

## Keeping trunks deliberate

Treat every trunk as configured on purpose. List the allowed VLANs explicitly rather than allowing all, keep management interfaces in their own controlled VLAN, keep untagged traffic away from user VLANs, and disable ports you are not using. Vendor defaults differ, so read the documentation for your own model before you rely on one.

## Worked example

Create a user VLAN 10 and an IoT VLAN 20. Both reach a service VLAN 30 only on required application ports. The user VLAN may manage the Pi using SSH from a designated admin address; IoT clients do not. The VLAN design defines local boundaries, while the firewall matrix defines which routed conversations cross them.

Follow one packet in a router-on-a-stick design. A laptop in VLAN 10 sends to the Pi in VLAN 30. The laptop's access port tags the frame 10 on the trunk. The router receives it on its VLAN 10 subinterface, checks the filter (laptop to Pi on SSH: allowed from the admin address only), and sends it back down the trunk tagged 30. The switch removes the tag at the Pi's access port. If the trunk's allowed list on either switch drops VLAN 30, the router does everything right and the packet still never arrives.

## Practice

Draw a two-switch topology with one tagged link and two endpoint ports. Label the VLAN at ingress and egress of each port. Explain whether VLAN 20 traffic can cross if one end allows only VLAN 10. In Lab 06, work through a configuration review without applying it to your home switch.

## Lab: two VLANs on one bridge

This lab extends lesson 13's namespace bridge (build it first, as root in a disposable VM). It was **not** run for the course: the build environment's kernel does not support bridge VLAN filtering. Treat the expected results as predictions, and record what you actually see.

```sh
ip -n vn-sw link set br0 type bridge vlan_filtering 1
for p in pa pb pc; do bridge -n vn-sw vlan del vid 1 dev $p; done
bridge -n vn-sw vlan add vid 10 dev pa pvid untagged
bridge -n vn-sw vlan add vid 10 dev pb pvid untagged
bridge -n vn-sw vlan add vid 20 dev pc pvid untagged
bridge -n vn-sw vlan show
ip netns exec vn-ha ping -c 2 10.9.0.2
ip netns exec vn-ha ping -c 2 10.9.0.3
```

Prediction: A reaches B, which shares VLAN 10, and gets no reply from C even though C is in the same IP subnet, because A's ARP broadcast never leaves VLAN 10. Then break the design the other way: `bridge -n vn-sw vlan del vid 20 dev pc` followed by `bridge -n vn-sw vlan add vid 10 dev pc pvid untagged` puts C into VLAN 10, and the second ping should start working. Explain which single setting changed the broadcast domain. Clean up as in lesson 13. If your kernel lacks VLAN filtering, the first command fails; fall back to Lab 06's paper design.


## Common mistake

Adding a VLAN tag to a host does not automatically create a gateway, DHCP pool, DNS service or security policy for that VLAN.

## Evidence to keep

A VLAN-to-subnet map, a permitted-flow matrix, and the `bridge vlan show` output with your prediction and result for each ping. Reading: S05, S26, S177, S178, S179.
