---
{
  "id": 4,
  "title": "Switching, routing, VLANs and services",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which standard describes VLAN tagging on trunks?",
      "options": [
        "802.11",
        "802.3af",
        "802.1Q"
      ],
      "answer": 2,
      "explanation": "802.1Q adds a VLAN tag to frames on trunk links."
    },
    {
      "question": "What does a switch do with a frame for an unknown destination MAC?",
      "options": [
        "Floods it out other ports in the VLAN",
        "Drops it forever",
        "Sends it to the router"
      ],
      "answer": 0,
      "explanation": "Unknown unicast frames are flooded until the switch learns the address."
    },
    {
      "question": "What does STP prevent?",
      "options": [
        "DNS failures",
        "Layer 2 loops",
        "Wi-Fi interference"
      ],
      "answer": 1,
      "explanation": "Spanning tree blocks redundant paths to avoid loops."
    },
    {
      "question": "Which routing protocol is used between autonomous systems on the internet?",
      "options": [
        "RIP",
        "OSPF",
        "BGP"
      ],
      "answer": 2,
      "explanation": "BGP exchanges routes between organisations."
    },
    {
      "question": "What are the four DHCP messages in order?",
      "options": [
        "Discover, Offer, Request, Acknowledge",
        "Request, Reply, Offer, Close",
        "Offer, Discover, Close, Reply"
      ],
      "answer": 0,
      "explanation": "DORA is the standard handshake."
    },
    {
      "question": "What does PAT allow?",
      "options": [
        "Faster Wi-Fi",
        "Many private hosts to share one public address using ports",
        "Bridging VLANs"
      ],
      "answer": 1,
      "explanation": "Port address translation tracks connections by port number."
    },
    {
      "question": "Which administrative distance is lowest and therefore most trusted?",
      "options": [
        "OSPF (110)",
        "RIP (120)",
        "Connected (0)"
      ],
      "answer": 2,
      "explanation": "Lower administrative distance wins among sources for the same prefix."
    },
    {
      "question": "What does BPDU guard do on an edge port?",
      "options": [
        "Disables the port if it receives spanning-tree messages",
        "Increases speed",
        "Assigns a VLAN"
      ],
      "answer": 0,
      "explanation": "It protects the topology from unexpected switches on access ports."
    }
  ]
}
---

## In plain words

Switching moves a parcel within one building, routing moves it between buildings, and VLANs are separate floors that cannot hear each other unless a lift (a router) connects them.

## Learn

This lesson is a checklist that points at the full lessons for depth.

**Switching.** A switch learns source MAC addresses into a **MAC table** and forwards frames to the right port, flooding when it does not know the destination ([Ethernet switching](#lesson/13)). **VLANs** divide one physical switch into separate broadcast domains; **trunk** links carry several VLANs using **802.1Q** tagging; hosts in different VLANs need a **router or layer 3 switch** to communicate ([VLANs and trunks](#lesson/14)). **Spanning Tree Protocol** blocks redundant links to prevent loops, and **link aggregation (LACP)** bonds links for bandwidth and redundancy ([loops and STP](#lesson/15)).

**Routing.** Routers choose the **longest prefix match** from their table. Sources of routes: **connected**, **static**, and **dynamic** protocols. Know the families: **OSPF** (link-state, interior, fast convergence, [lesson 31](#lesson/31)), **EIGRP** (Cisco, advanced distance-vector), **RIP** (old, hop count) and **BGP** (path-vector, between organisations, [lesson 32](#lesson/32)). **Administrative distance** ranks routing sources when several offer the same prefix, with lower being more trusted.

**Network services.** **DHCP** assigns addresses by a four-step exchange (Discover, Offer, Request, Acknowledge) and can be relayed across routers ([lesson 18](#lesson/18)). **DNS** maps names to addresses; know record types A, AAAA, CNAME, MX, NS, PTR, TXT ([lesson 19](#lesson/19)). **NAT** translates private addresses to public ones, with **PAT** sharing one public address across many hosts using ports ([lesson 22](#lesson/22)).

**Wireless.** Know bands (2.4, 5, 6 GHz), channel overlap, SSID, roaming, and security (WPA2, WPA3 and enterprise 802.1X) ([Wi-Fi fundamentals](#lesson/16)).

## Worked example

PCs on VLAN 10 and VLAN 20 cannot talk to each other, though each works within its VLAN. This is expected: separate VLANs are separate broadcast domains. They need inter-VLAN routing, either a router-on-a-stick or a layer 3 switch with an interface on each VLAN.

## Going deeper: protection and redundancy on the LAN

**Port security** limits which and how many MAC addresses a switch port accepts, and can shut the port if violated. **STP** gives every switch port a state; modern **RSTP** converges in seconds rather than the half-minute of the original. Edge ports for end devices should be set to move to forwarding quickly (PortFast-style behaviour) with **BPDU guard**, which disables the port if an unexpected switch appears.

Gateways are single points of failure, so **first-hop redundancy protocols** (HSRP, VRRP) let two routers share one virtual gateway address. If the active router fails, the standby takes over without hosts changing anything. **Link aggregation (LACP)** bundles several physical links into one logical link.

When a router learns the same prefix from several sources, it prefers the lowest **administrative distance**: connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120. Within one protocol, the **metric** decides (OSPF uses cost based on bandwidth; RIP counts hops, limited to 15). Remember the order of decisions: longest prefix match first, then administrative distance, then metric. A more specific route always wins over a less specific one, whatever its source.

## Practice

1. For each protocol in the lesson, write its layer and one sentence of purpose.
2. Explain the DHCP four-step exchange with its acronym.
3. Describe what happens when a switch receives a frame for an unknown destination MAC.

## Common mistake

Thinking a VLAN is a security boundary by itself. VLANs separate broadcast domains; policy needs routing rules and firewalls.
