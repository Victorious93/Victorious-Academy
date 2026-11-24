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
    "S24",
    "S154",
    "S155",
    "S156"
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
    },
    {
      "question": "Which of these is NOT a valid IPv6 address?",
      "options": [
        "2001:db8::1::2",
        "fe80::1",
        "2001:db8::1"
      ],
      "answer": 0,
      "explanation": "The `::` shorthand may appear only once, because two of them would make the number of zero groups ambiguous."
    },
    {
      "question": "What is the solicited-node multicast address for 2001:db8:10::10?",
      "options": [
        "ff02::1",
        "ff02::1:ff00:10",
        "ff02::2"
      ],
      "answer": 1,
      "explanation": "It is ff02::1:ff00:0/104 combined with the last 24 bits of the address, which here are 00:0010."
    },
    {
      "question": "Which prefix is reserved for IPv6 documentation examples?",
      "options": [
        "fe80::/10",
        "fc00::/7",
        "2001:db8::/32"
      ],
      "answer": 2,
      "explanation": "2001:db8::/32 is reserved for documentation. fe80::/10 is link-local and fc00::/7 is unique local space."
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

## Address types you will meet

| Range | Purpose |
|---|---|
| ::1/128 | Loopback, the IPv6 equivalent of 127.0.0.1 |
| ::/128 | The unspecified address, used before an interface has an address |
| fe80::/10 | Link-local addresses, valid only on one link |
| 2000::/3 | Global unicast: the space from which public addresses are currently allocated |
| fc00::/7 | Unique local addresses (in practice fd00::/8), the IPv6 counterpart of private space (reference S155) |
| ff00::/8 | Multicast |
| 2001:db8::/32 | Documentation examples (reference S156) |

The addressing architecture in RFC 4291 (reference S154) defines these. A LAN usually gets a /64, which is 18,446,744,073,709,551,616 addresses. Nothing is wasted on purpose by that: the large subnet makes automatic addressing simple.

## How a host forms its addresses

With SLAAC a host combines the /64 prefix from a Router Advertisement with a 64-bit interface identifier it generates itself. Many systems produce stable random identifiers or short-lived temporary ones rather than deriving them from the MAC address, so the same device can hold several addresses at once. Before it uses an address the host performs Duplicate Address Detection by sending a Neighbor Solicitation for it. Router Advertisements also carry two flags: one tells the host to use DHCPv6 for addresses, and the other tells it to use DHCPv6 only for other settings such as resolver addresses.

## The Neighbor Discovery messages

Neighbor Discovery (reference S22) uses five ICMPv6 message types: Router Solicitation (133), Router Advertisement (134), Neighbor Solicitation (135), Neighbor Advertisement (136) and Redirect (137). Where IPv4 broadcasts an ARP request to everyone, IPv6 sends a Neighbor Solicitation to a solicited-node multicast address formed from the last 24 bits of the target. For 2001:db8:10::10 that address is ff02::1:ff00:10, so only hosts whose addresses end in the same 24 bits need to process it. Two further multicast groups are worth remembering: ff02::1 reaches all nodes on the link and ff02::2 reaches all routers.

## Writing and reading addresses

Drop leading zeros in each group and replace one run of all-zero groups with `::`, using it only once. The address 2001:0db8:0000:0000:0000:0000:0000:0001 becomes 2001:db8::1, and 2001:db8:0:1::ab expands to 2001:0db8:0000:0001:0000:0000:0000:00ab. When an address is link-local, add the interface to say which link you mean, as in `ping -6 fe80::1%eth0`. The smallest MTU an IPv6 link must support is 1,280 bytes (reference S08), so a path that cannot carry that is not usable for IPv6.

## Testing both families

A dual-stack host has two independent paths to most services. Test them separately: `ping -4` and `ping -6`, `curl -4` and `curl -6`, `ip route get` and `ip -6 route get`. A site that loads over IPv4 and hangs over IPv6, or the reverse, shows up as slow or inconsistent browsing because the client tries both. When only one family fails, the fault is in the routing, filtering or neighbor state of that family.

## Worked example

The client has 2001:db8:10::10/64 and gateway 2001:db8:10::1 in the isolated lab. The server is on 2001:db8:20::/64. The route needs an IPv6-capable forwarding path and an IPv6 response route. A working IPv4 ping tells you nothing conclusive about this separate path.

A host joins a LAN and goes through the following steps, which you can follow in a capture. It first forms a link-local address in fe80::/10 and checks it with Duplicate Address Detection. It then sends a Router Solicitation to ff02::2 so that it does not have to wait for the next periodic advertisement. A router answers with a Router Advertisement that carries the prefix, here 2001:db8:10::/64. The host forms a global address from that prefix, checks it for duplicates and adds a default route. The next hop of that default route is the router's link-local address, taken from the source of the advertisement, not a global address. This is why `ip -6 route` often shows `default via fe80::...` and why a missing link-local scope can make an otherwise correct gateway fail to resolve.

## Practice

Expand 2001:db8:0:1::ab to eight groups: 2001:0db8:0000:0001:0000:0000:0000:00ab. Inspect `ip -6 address`, `ip -6 route` and `ip -6 neigh`. Use the namespace lab's static IPv6 configuration to avoid changing your actual LAN advertisements.

Compress 2001:0db8:0000:0000:0000:0000:0000:0020 and write the solicited-node multicast address for 2001:db8:10::20. Answer: 2001:db8::20 and ff02::1:ff00:20. List the addresses on an IPv6-capable host with `ip -6 address` and identify each one as loopback, link-local, global unicast or unique local. Do not publish real global addresses from your network.

## Common mistake

Treating IPv6 as IPv4 with longer addresses. Two errors follow from it. The first is blocking all ICMPv6 because "ping is filtered": Neighbor Discovery, Router Advertisements and Packet Too Big messages are all ICMPv6, so a blanket block breaks address resolution and path MTU discovery, not just ping. The second is applying IPv4 habits to subnet size, such as subtracting a broadcast address or shrinking a LAN prefix to save space. Most LANs should simply use a /64.

## Level 2 gate

Produce a correct VLSM plan, solve a longest-prefix lookup and explain an IPv6 next-hop decision. Complete Labs 02 through 05. Reading: S08, S22, S23, S24, S154, S155, S156.
