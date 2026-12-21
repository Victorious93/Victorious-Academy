---
{
  "id": 5,
  "title": "Layers encapsulation and a packet journey",
  "level": 1,
  "format": "cards",
  "hook": "Follow one packet hop by hop to see which headers change at every router and which stay end to end.",
  "evidence": "simulated",
  "visual": "02-encapsulation",
  "references": [
    "S01",
    "S07",
    "S08"
  ],
  "quiz": [
    {
      "question": "For a remote IPv4 destination on Ethernet, the first frame commonly targets whose MAC?",
      "options": [
        "The local next-hop router",
        "The remote server across all routers",
        "Every internet router simultaneously"
      ],
      "answer": 0,
      "explanation": "Routing selects the next hop, and ARP resolves its local-link address."
    },
    {
      "question": "What normally changes at each ordinary routed hop without NAT?",
      "options": [
        "Link-layer framing and hop count",
        "The final IP destination",
        "The application password"
      ],
      "answer": 0,
      "explanation": "Each outgoing link gets appropriate framing, while TTL or Hop Limit decreases."
    },
    {
      "question": "What is encapsulation?",
      "options": [
        "Placing one protocol's data inside another's payload",
        "Removing all headers before sending",
        "Converting every address to DNS"
      ],
      "answer": 0,
      "explanation": "Nested protocol envelopes allow each layer to perform its own task."
    },
    {
      "question": "What is the maximum TCP payload (MSS) for IPv4 on an Ethernet link with a 1,500-byte MTU and no extra options?",
      "options": [
        "1,500 bytes",
        "1,400 bytes",
        "1,460 bytes"
      ],
      "answer": 2,
      "explanation": "1,500 bytes minus 20 bytes of IPv4 header and 20 bytes of TCP header leaves 1,460 bytes of TCP payload."
    },
    {
      "question": "Which protocol finds the MAC address that goes with a next-hop IPv4 address on Ethernet?",
      "options": [
        "ARP",
        "DNS",
        "DHCP"
      ],
      "answer": 0,
      "explanation": "The Address Resolution Protocol broadcasts a request for the owner of an IPv4 address and receives its MAC address in reply. IPv6 uses Neighbor Discovery."
    },
    {
      "question": "What does a router do with a packet whose TTL reaches zero?",
      "options": [
        "Forwards it unchanged",
        "Discards it and may send an ICMP Time Exceeded message",
        "Resets the TTL to its starting value"
      ],
      "answer": 1,
      "explanation": "Discarding prevents loops, and the Time Exceeded message is what traceroute uses to discover each hop."
    }
  ]
}
---

## What actually changes at a router?

**You'll learn** how encapsulation nests headers, how ARP finds the next hop, and what changes—or stays constant—across routers.

## Try it: whose MAC address goes on the frame?

::: {.vblock data-type="predict" data-id="l5-c2"}
**Predict:** Your laptop sends an IPv4 packet to a remote web server across a router (no NAT). Whose MAC address goes in the first Ethernet frame's destination field?

- Your default gateway (next-hop router)
- The remote web server's MAC address
- A random switch port

```json
{"answer":0,"why":"Ethernet frames only cross one local link. For a remote IP, the host uses ARP to find the next-hop router's MAC address, while the IP header keeps the remote server's IP."}
```
:::

## Layers and encapsulation

The **OSI model** names 7 layers (physical, data link, network, transport, session, presentation, application), while **TCP/IP** uses fewer. Treat layers as a map to narrow responsibility, not rigid boxes.

**Encapsulation** places one protocol's data inside another's payload. On Ethernet, one web request carries **14 B Ethernet** (+4 B check sequence) + **≥20 B IPv4** (or fixed **40 B IPv6**) + **≥20 B TCP** before the first application byte.

::: {.vdiagram data-kind="stack"}
**Diagram: one web request on Ethernet, built from the inside out.** Each layer carries the one before it.

1. Application data: an HTTP message
2. TLS: may protect the HTTP message
3. TCP header: at least 20 bytes, with the source and destination ports
4. IPv4 header: at least 20 bytes, with the source and destination addresses, the time-to-live and the protocol number
5. Ethernet header: 14 bytes (destination MAC, source MAC and type), with a 4-byte check sequence after the payload
:::

::: {.vblock data-type="microcheck" data-id="l5-c3q"}
Order the headers as a web request is encapsulated from the inside out.

```json
{"type":"order","items":["HTTP message","TCP header (ports)","IPv4 header (IPs, TTL)","Ethernet frame (MACs)"],"explanation":"Application data sits inside TCP, which sits inside IP, which sits inside the link-layer Ethernet frame."}
```
:::

## Step through a routed hop

Before sending on Ethernet, a host finds the next hop's MAC using **ARP** (IPv4) or **Neighbor Discovery** (IPv6) and caches it. It asks for the destination's MAC when local, or the default gateway's MAC when remote—never ARPing across routers.

::: {.vblock data-type="steps" data-id="l5-c4"}
1. Client A resolves the next hop's MAC using ARP (IPv4) or Neighbor Discovery (IPv6).
2. Client A sends frame: Dst MAC = Router R, Dst IP = Server B.
3. Router R strips the old frame, decrements TTL/Hop Limit, and drops the packet (sending ICMP Time Exceeded) if it hits zero.
4. Router R builds a new frame: Dst MAC = Server B, Dst IP still = Server B.
5. With NAT (exception), the NAT router also rewrites source IP and source port.

```json
{"steps":[{"title":"1. Find next-hop MAC","detail":"For a remote IPv4 destination on Ethernet, Client A broadcasts an ARP request for its default gateway's MAC (IPv6 uses Neighbor Discovery) and caches it.","check":"ip neigh"},{"title":"2. First link (A → R)","detail":"Frame destination MAC = Router R. IP destination = Server B. Both addresses do different jobs.","fail":"Missing gateway route means the packet never leaves A."},{"title":"3. Router R forwards","detail":"R removes incoming Ethernet framing, decrements IPv4 TTL (or IPv6 Hop Limit) by 1, and checks its routing table.","fail":"If TTL reaches 0, R discards the packet and sends ICMP Time Exceeded (how traceroute maps hops)."},{"title":"4. Second link (R → B)","detail":"R writes a fresh Ethernet frame with Src MAC = R, Dst MAC = B. Without NAT, IP source and destination stay unchanged."},{"title":"5. NAT exception","detail":"If R performs NAT, it also rewrites the source IP and source port—the main exception to end-to-end IP addresses."}]}
```
:::

**Takeaway:** Without NAT, MAC addresses change at every routed hop while IP addresses stay end to end.

## Time to live and traceroute

Every router that forwards a packet subtracts 1 from the IPv4 **TTL** (or IPv6 **Hop Limit**). If the value hits zero, the router discards the packet and sends back an **ICMP Time Exceeded** message.

That rule stops routing loops from circulating packets forever—and `traceroute` uses it on purpose by sending probes with TTL 1, 2, and 3 so each hop reveals itself.

**Takeaway:** Expired TTL stops loops and powers `traceroute`.

## Packet size: MTU, MSS, and tunnels

Ethernet's normal **MTU** is **1,500 bytes**. Subtracting 20 B IPv4 and 20 B TCP leaves a **1,460-byte TCP MSS** (1,440 B for IPv6's 40 B + 20 B headers).

VPN tunnels add outer headers and shrink usable MTU. Test path MTU on Linux with `ping -M do -s 1472 <host>` (1,472 + 8 ICMP + 20 IPv4 = 1,500 bytes, no fragmentation).

::: {.vblock data-type="microcheck" data-id="l5-c5q"}
What is the maximum TCP payload (MSS) in bytes for IPv4 on a 1,500-byte Ethernet MTU with no extra options?

```json
{"type":"typed","numeric":true,"answer":["1460"],"explanation":"1,500 MTU minus 20 bytes of IPv4 header minus 20 bytes of TCP header equals 1,460 bytes."}
```
:::

## Lab: trace a packet & spot an MTU fault

**No hardware needed.** Open the **Packet Simulator** in the sidebar and step through it with NAT off, NAT on, and starting TTL set to 1, 2, and 3. Check your drawing against **Infographic 02**.

::: {.vblock data-type="fault-finder" data-id="l5-c6"}
Over a new VPN tunnel, small pings succeed but large web downloads hang.

- ARP stopped working across the internet
- The VPN header shrank the usable MTU below 1,500 bytes
- Ethernet switched from 14 bytes to 100 bytes

```json
{"symptom":"Small ICMP pings succeed across the VPN, while full-size TCP transfers stall.","faults":["ARP stopped working across the internet","The VPN header shrank the usable MTU below 1,500 bytes","Ethernet switched from 14 bytes to 100 bytes"],"answer":1,"fix":"Tunnels add outer headers that reduce usable MTU. Test with ping -M do -s <size> and adjust tunnel MTU or MSS clamping."}
```
:::

## Common mistake → Quick fix

**Mistake:** Treating layers as proof that a symptom belongs only to the layer where you noticed it.

**Quick fix:** Use layers as a diagnostic map: a lower-layer MTU mismatch can show up as an application timeout while small pings still pass.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l5-c8"}
- **Per-hop (changes at routers):** link-layer framing / MAC addresses and **TTL / Hop Limit** (-1 per hop; 0 → drop + ICMP Time Exceeded).
- **End-to-end (without NAT):** IP source and destination addresses.
- **Next-hop lookup:** **ARP** (IPv4 on Ethernet) or **Neighbor Discovery** (IPv6).
- **Headers:** Ethernet 14 B (+4 B FCS), IPv4 ≥20 B, IPv6 40 B, TCP ≥20 B.
- **MTU / MSS:** 1,500 B Ethernet MTU → **1,460 B** IPv4 TCP MSS (**1,440 B** IPv6).
:::
