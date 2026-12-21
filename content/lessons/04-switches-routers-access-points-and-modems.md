---
{
  "id": 4,
  "title": "Switches routers access points and modems",
  "level": 1,
  "format": "cards",
  "hook": "Separate switching, routing, Wi-Fi, NAT, DHCP, and DNS—even when one home box runs all of them.",
  "evidence": "simulated",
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

## One home box, six different jobs

**You'll learn** what switches, routers, access points, and modems each do, and how to extend a network without breaking it.

## Try it: break the home path

Tap each link to see where local switching ends and routed internet access begins.

::: {.vblock data-type="topology" data-id="l4-c2"}
Laptop connects to a switch/AP, which connects to the home router, modem, and internet. Breaking the router-to-modem link keeps local LAN traffic working while blocking the internet.

```json
{"instructions":"Disconnect a link to see which paths stay up on the LAN and which need the router and modem.","nodes":[{"id":"laptop","label":"Laptop"},{"id":"ap","label":"Switch / AP"},{"id":"nas","label":"Local NAS"},{"id":"router","label":"Home Router"},{"id":"modem","label":"Modem / ONT"},{"id":"web","label":"Internet"}],"links":[{"id":"l1","from":"laptop","to":"ap","label":"Wi-Fi / LAN","up":true},{"id":"l2","from":"ap","to":"nas","label":"Ethernet LAN","up":true},{"id":"l3","from":"ap","to":"router","label":"Gateway link","up":true},{"id":"l4","from":"router","to":"modem","label":"WAN / NAT","up":true},{"id":"l5","from":"modem","to":"web","label":"ISP uplink","up":true}],"tests":[{"from":"laptop","to":"nas","label":"Local LAN (Laptop → NAS)"},{"from":"laptop","to":"web","label":"Internet (Laptop → Web)"}]}
```
:::

## Devices have jobs

A **switch** forwards Ethernet frames by learned MAC address inside a VLAN, flooding unknown or broadcast frames across that broadcast domain. A **VLAN** divides one physical switch into separate broadcast domains, and traffic between them must cross a router.

A **router** has an interface in each network it connects, matches the most specific route, decrements IPv4 TTL (RFC 1812), and sends unmatched traffic to its default route (`0.0.0.0/0`).

::: {.vblock data-type="compare" data-id="l4-c3"}
- **Switch:** forwards Ethernet frames using learned MAC addresses within a VLAN.
- **Router:** forwards IP packets between networks using a routing table.
- **Access Point (AP):** bridges Wi-Fi clients onto the wired LAN.
- **Modem / ONT & Firewall:** terminates the provider line; enforces traffic policy.

```json
{"items":[{"name":"Switch","summary":"Learns source MAC → port mappings and forwards frames inside a VLAN.","specs":{"Unknown / broadcast":"Floods all other ports in same VLAN","VLANs":"Split one switch into separate broadcast domains","Managed vs unmanaged":"Managed adds VLANs and counters"},"bestFor":"Connecting local devices on the same subnet"},{"name":"Router","summary":"Forwards IP packets between networks using the most specific route.","specs":{"Default route":"0.0.0.0/0 in IPv4","TTL rule (RFC 1812)":"Decrements IPv4 TTL; drops at 0","Default gateway":"Host's next-hop router for off-subnet traffic"},"bestFor":"Joining separate IP subnets or reaching the ISP"},{"name":"Access Point","summary":"Connects wireless clients to an existing Ethernet LAN.","specs":{"Wired AP":"Extends Wi-Fi on the same subnet","Same-radio repeater":"Cuts throughput by retransmitting frames","Mesh":"Works best with wired or dedicated backhaul"},"bestFor":"Adding Wi-Fi coverage without adding another subnet"},{"name":"Modem / Firewall","summary":"Modem/ONT terminates the ISP line; firewall enforces traffic policy.","specs":{"Home box":"Often bundles switch, AP, router, DHCP, DNS, firewall","Management plane":"Can fail separately from user forwarding"},"bestFor":"ISP handoff and access policy"}]}
```
:::

**Takeaway:** "Layer 2" or "Layer 3" describes forwarding behavior, not a permanent hardware label—and management access can fail separately from user traffic.

## Services that share a home box

A home gateway usually bundles **DHCP** (hands out IP, gateway, and resolver), a **DNS forwarder**, **NAT**, and a **stateful firewall**. Those are separate roles: your default gateway does **not** have to be your DNS server, and if devices get an IP but cannot resolve names, DHCP works while DNS does not.

**NAT** translates private addresses (such as `192.168.0.0/16`) and ports to one public IP so many devices can share it. NAT is address conservation, not security—the accompanying stateful firewall is what blocks unsolicited inbound connections.

::: {.vblock data-type="microcheck" data-id="l4-c4q"}
Which statements about home gateways and routing are true? Select all that apply.

- An Ethernet switch forwards frames using learned MAC addresses
- Two private routed subnets need NAT to talk to each other
- The default gateway does not have to be the DNS server

```json
{"type":"multi","answer":[0,2],"explanation":"Switches forward by MAC address, and gateway and DNS are separate roles. Private routed subnets only need routes, not NAT."}
```
:::

## Private routing without NAT

In the course lab, a laptop at `10.10.0.10/24` uses gateway `10.10.0.1` to reach a server at `10.20.0.10/24`. The router connects both subnets and forwards packets across, while the server uses `10.20.0.1` for its return route.

No internet connection and no NAT are needed for that private routed conversation.

**Takeaway:** Two private subnets only need valid routes in both directions, never NAT.

## Extending a network without double NAT

A wired **access point** extends Wi-Fi on the same subnet. A same-radio wireless repeater cuts throughput by carrying each frame twice; mesh systems reduce that penalty when they use a wired or dedicated radio backhaul.

::: {.vblock data-type="fault-finder" data-id="l4-c5"}
You plug a second home router (with factory defaults) into a LAN port of your first router to get stronger Wi-Fi upstairs.

- It acts as a transparent cable with zero side effects
- It creates a second subnet and double NAT, which can break inbound services
- It disables the ISP modem

```json
{"symptom":"Upstairs devices are on a different subnet and inbound port forwarding stopped working.","faults":["It acts as a transparent cable with zero side effects","It creates a second subnet and double NAT, which can break inbound services","It disables the ISP modem"],"answer":1,"fix":"Use a wired access point (or put the second box in AP/bridge mode) when you only want more Wi-Fi coverage on the same subnet."}
```
:::

::: {.vblock data-type="microcheck" data-id="l4-c5q"}
In a typical home network, which device performs NAT for outbound internet traffic?

- The unmanaged Ethernet switch
- The home router / gateway
- The laptop's Wi-Fi adapter

```json
{"answer":1,"explanation":"The home router/gateway translates private source IPs and ports to its public WAN IP and remembers the mapping for replies."}
```
:::

## Lab: map your gateway's roles

**No hardware needed.** Redraw your home gateway as separate boxes—access point, switch, router, and upstream termination—then check off each role you can verify.

::: {.vblock data-type="checklist" data-id="l4-c6"}
- Identify which box is your default gateway (router)
- Check which IP acts as your DNS resolver
- Mark where your local broadcast domain (LAN) ends
- Note which device provides DHCP and which provides Wi-Fi
:::

## Common mistake → Quick fix

**Mistake:** Plugging in a second default home router when you only wanted better Wi-Fi coverage.

**Quick fix:** Decide the role first: use a wired **access point** for same-subnet Wi-Fi, a **switch** for more ports, and a **router** only when you intentionally want another subnet.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l4-c8"}
- **Switch:** forwards Ethernet frames by learned **MAC** inside a VLAN (floods unknown/broadcast).
- **Router:** forwards IP packets between **networks**; decrements IPv4 **TTL** (RFC 1812); default route `0.0.0.0/0`.
- **Default gateway ≠ DNS server**—they just often share one home box.
- **NAT** conserves public IPv4 addresses; private routed subnets do **not** require NAT.
- **Second default router on LAN** = second subnet + **double NAT**.
:::
