---
{
  "id": 12,
  "title": "IPv6 addressing and neighbor discovery",
  "level": 2,
  "visual": null,
  "references": [
    "S08",
    "S22",
    "S23",
    "S24"
  ],
  "quiz": [
    {
      "question": "How many bits are in an IPv6 address?",
      "options": [
        "64",
        "128",
        "32"
      ],
      "answer": 1,
      "explanation": "IPv6 addresses contain 128 bits; /64 commonly describes a subnet prefix."
    },
    {
      "question": "Where does an IPv6 host ordinarily learn its default router?",
      "options": [
        "An A record",
        "A DHCPv4 lease",
        "Router Advertisements"
      ],
      "answer": 2,
      "explanation": "IPv6 default-router discovery ordinarily uses Router Advertisements."
    },
    {
      "question": "Do IPv6 routers fragment forwarded packets?",
      "options": [
        "No",
        "Only if DNS fails",
        "Yes, at every hop"
      ],
      "answer": 0,
      "explanation": "IPv6 forwarding relies on suitable packet sizing and Packet Too Big feedback instead."
    }
  ]
}
---

## Learn

Expand and compress IPv6 addresses. Explain link-local addresses, router advertisements and neighbor discovery. Avoid transferring IPv4 broadcast assumptions to IPv6.

## Make room for another address family

IPv6 addresses have 128 bits, written as hexadecimal groups separated by colons. Leading zeroes in a group can be omitted, and one run of zero groups can be compressed with `::`. Only one such compression can appear in an address. 2001:db8:10::10 is an example from the reserved documentation prefix 2001:db8::/32.

An interface can carry link-local and other IPv6 addresses simultaneously. Link-local addresses use fe80::/10 and need a scope or interface when that is ambiguous. A /64 is the normal subnet size for many SLAAC-enabled LANs; point-to-point and host-route designs can use other prefix lengths. Do not derive a universal IPv6 host-count rule from IPv4's network-and-broadcast subtraction.

IPv6 has no broadcast. Neighbor Discovery uses ICMPv6 and multicast for functions such as discovering routers and link-layer neighbors. Router Advertisements communicate router and prefix information. SLAAC allows hosts to form addresses from advertised information and perform Duplicate Address Detection. DHCPv6 is another configuration mechanism, but default-router discovery ordinarily comes from Router Advertisements rather than DHCPv6.

IPv6 routers do not fragment forwarded packets. Path MTU behavior and ICMPv6 Packet Too Big messages matter. A blanket ICMPv6 block can break normal operation. Dual stack means operating IPv4 and IPv6 together, including policy, DNS, monitoring and tests for both. Enabling an address family without observing it creates a blind spot.

## Worked example

The client has 2001:db8:10::10/64 and gateway 2001:db8:10::1 in the isolated lab. The server is on 2001:db8:20::/64. The route needs an IPv6-capable forwarding path and an IPv6 response route. A working IPv4 ping tells you nothing conclusive about this separate path.

## Practice

Expand 2001:db8:0:1::ab to eight groups: 2001:0db8:0000:0001:0000:0000:0000:00ab. Inspect `ip -6 address`, `ip -6 route` and `ip -6 neigh`. Use the namespace lab's static IPv6 configuration to avoid changing your actual LAN advertisements.

## Level 2 gate

Produce a correct VLSM plan, solve a longest-prefix lookup and explain an IPv6 next-hop decision. Complete Labs 02 through 05. Reading: S08, S22, S23, S24.
