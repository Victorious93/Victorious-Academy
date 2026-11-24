---
{
  "id": 4,
  "title": "Switches routers access points and modems",
  "level": 1,
  "visual": null,
  "references": [
    "S05",
    "S07"
  ],
  "quiz": [
    {
      "question": "What does an ordinary IP router primarily forward between?",
      "options": [
        "Only wireless channels",
        "Text editor windows",
        "IP networks"
      ],
      "answer": 2,
      "explanation": "Routers choose forwarding paths between IP networks using routes and policy."
    },
    {
      "question": "Must the gateway also be the DNS server?",
      "options": [
        "Yes, always",
        "Only for private addresses",
        "No"
      ],
      "answer": 2,
      "explanation": "These are independent roles even when one home appliance implements both."
    },
    {
      "question": "Do two private routed subnets inherently require NAT to communicate?",
      "options": [
        "No, correct routes can suffice",
        "Yes, NAT creates all routes",
        "Only IPv6 can route without NAT"
      ],
      "answer": 0,
      "explanation": "Private addresses can be routed normally within a private design; translation solves a different problem."
    },
    {
      "question": "What does an Ethernet switch primarily use to decide where to forward a frame?",
      "options": [
        "The destination IP address",
        "The destination MAC address",
        "The TCP port number"
      ],
      "answer": 1,
      "explanation": "A switch forwards frames using learned MAC addresses within a VLAN. Routers use IP addresses."
    },
    {
      "question": "Which device in a typical home network performs NAT?",
      "options": [
        "An unmanaged switch",
        "An access point acting as a bridge",
        "The edge router or gateway"
      ],
      "answer": 2,
      "explanation": "NAT happens where private addresses meet the public network, at the edge router. A bridging access point and a switch do not translate addresses."
    },
    {
      "question": "You connect a second home router, with default settings, to a LAN port of the first. What often results?",
      "options": [
        "Two routed subnets and double NAT",
        "One larger subnet with better coverage",
        "No change at all"
      ],
      "answer": 0,
      "explanation": "Each router creates its own subnet and performs its own NAT. An access point or a router in bridge mode would extend the original subnet instead."
    }
  ]
}
---

## Learn

Identify device roles. Explain why a home gateway can perform several roles. Separate forwarding decisions from radio access and upstream conversion.

## Devices have jobs

A switch connects link-layer segments and commonly forwards Ethernet frames using learned MAC addresses within a VLAN. A router forwards IP packets between networks using a routing table. An access point connects wireless stations to a distribution network, often an Ethernet LAN. A modem or optical terminal terminates a provider access technology. A firewall applies traffic policy. These are functions; one physical box may implement many of them.

A typical home "router" includes a switch, wireless access point, IP router, DHCP service, DNS forwarder and stateful firewall. Its combination of functions can hide where a failure occurred. A dedicated enterprise switch can also perform routing. Saying a device is "Layer 2" or "Layer 3" describes the behavior being discussed, not an unchangeable identity.

The default gateway is the next-hop router a host uses when no more specific route matches. It is not necessarily the DNS resolver, DHCP server or wireless access point, even when those roles share an address on a home appliance. You can change the Wi-Fi access point without changing the internet provider or the network's routing design.

An unmanaged switch offers limited configuration. A managed switch exposes controls such as VLAN membership and counters. Management access needs its own addressing and policy. A device can forward user traffic while its management interface is unreachable, or present a working management page while user forwarding is broken.

## How a switch decides

A switch builds a table that maps the source MAC address of each frame it receives to the port it arrived on. When a frame arrives for a destination MAC address in the table, the switch sends it out of that single port. When the destination is unknown, or the frame is a broadcast, the switch floods it out of every other port in the same VLAN. All the ports that share a flooding domain form one broadcast domain. A VLAN divides one physical switch into several separate broadcast domains, and traffic between them must pass through a router. The Linux bridge documentation describes the same learning and forwarding behavior in software.

## How a router decides

A router has an interface in each network it connects. When a packet arrives, the router examines the destination address, finds the most specific matching entry in its routing table and forwards the packet to the next hop that entry names. RFC 1812 specifies that an IPv4 router decrements the time-to-live field of each packet it forwards and discards a packet whose time-to-live reaches zero. A default route, written 0.0.0.0/0 in IPv4, matches everything and sends traffic that no more specific entry matches toward the provider.

## Network address translation

Private addresses such as 192.168.0.0/16 are not routed on the public internet. A home gateway typically performs network address translation, NAT, on the way out: it replaces the private source address and port with its own public address and a port it chooses, and it remembers the mapping so that replies can be translated back. NAT lets many devices share one public address. It is an address-conservation technique, not a security feature, although the stateful firewall that usually accompanies it does block unsolicited inbound connections by default.

## The services that share a box

A home gateway usually also runs a DHCP server, which hands each device an address, a gateway address and a resolver address, and a DNS forwarder, which relays name lookups to an upstream resolver. These are separate services that happen to share hardware. If devices get an address but cannot resolve names, the DHCP service is working and the resolver path is not. If a device has a link and a valid address but cannot leave the network, look at the gateway and its upstream connection.

## Extending a network

Adding another access point with a cable to the existing network extends wireless coverage on the same subnet. A wireless repeater that receives and retransmits on the same radio can substantially reduce throughput because the radio has to carry each frame twice. Mesh systems reduce the problem when they use a dedicated wired or radio backhaul. A second router placed behind the first creates a second subnet and a second layer of NAT, often called double NAT, which can break services that need inbound connections. Decide whether you want more coverage, more ports or a separate network, then choose the device that does that job.

## Worked example

A laptop at 10.10.0.10/24 sends to a server at 10.20.0.10/24. In the course lab, the client uses gateway 10.10.0.1. The router connects the two subnets and forwards toward the server. The server needs a return route, here through 10.20.0.1. No internet connection and no address translation are required for this private routed conversation.

## Practice

Label each function on a drawing of your own home gateway. Then redraw it as separate boxes: access point, switch, router and upstream termination. Mark where the local network ends. For an unfamiliar product, look for its actual forwarding and interface capabilities in documentation rather than assuming that "gateway" or "mesh" specifies one design.

Write a table with the rows DHCP, DNS forwarding, NAT, wireless access, switching and routing, and for each row state which device in your home provides it and how you know. If you cannot tell, write down the test you would run to find out, such as checking which address devices receive as their gateway and resolver.

## Common mistake

Adding a second home router with default settings can create another subnet and another NAT layer. That may be useful in a lab, but it is not the same as adding an access point. Decide the intended roles first.

## Evidence to keep

A function map with separate labels for gateway, resolver and wireless access. Reading: S05, S07.
