---
{
  "id": 14,
  "title": "VLANs trunks and routed boundaries",
  "level": 3,
  "visual": "06-segmentation",
  "references": [
    "S05",
    "S26"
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

## Worked example

Create a user VLAN 10 and an IoT VLAN 20. Both reach a service VLAN 30 only on required application ports. The user VLAN may manage the Pi using SSH from a designated admin address; IoT clients do not. The VLAN design defines local boundaries, while the firewall matrix defines which routed conversations cross them.

## Practice

Draw a two-switch topology with one tagged link and two endpoint ports. Label the VLAN at ingress and egress of each port. Explain whether VLAN 20 traffic can cross if one end allows only VLAN 10. In Lab 06, work through a configuration review without applying it to your home switch.

## Common mistake

Adding a VLAN tag to a host does not automatically create a gateway, DHCP pool, DNS service or security policy for that VLAN.

## Evidence to keep

A VLAN-to-subnet map and a permitted-flow matrix. Reading: S05, S26.
