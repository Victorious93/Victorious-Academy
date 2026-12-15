---
{
  "id": 5,
  "title": "Layers encapsulation and a packet journey",
  "level": 1,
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

## Learn

Use a layer model to organize questions. Explain encapsulation. Identify what usually changes at a router and what usually stays end to end.

## Build a useful model

The OSI model names seven layers: physical, data link, network, transport, session, presentation and application. Internet practice often uses a smaller TCP/IP model. Neither model forces every real protocol into a perfect box. Use layers to narrow responsibility: signal, local delivery, routed delivery, application conversation and application meaning.

Encapsulation places one protocol's data inside another protocol's payload. An application may create an HTTP message, TLS may protect it, TCP may carry its bytes, IP may carry TCP and Ethernet may carry the IP packet. A VPN adds another envelope. Capture software decodes these nested structures, but encryption can prevent it from seeing inner application data.

A local Ethernet frame contains a source and destination MAC address. The IP packet inside contains source and destination IP addresses. For a remote destination, the sender normally uses the next-hop router's MAC address on its local link. It does not ARP for the remote server across every router.

At an ordinary routed hop without NAT or tunneling, the router removes the incoming link-layer framing and creates framing for its outgoing link. The IP source and destination stay the same. The IPv4 TTL or IPv6 Hop Limit decreases. Address translation, tunnel encapsulation and proxying are important exceptions that you must recognize in a real design.

## What the headers contain

An Ethernet frame starts with a 14-byte header: a 6-byte destination MAC address, a 6-byte source MAC address and a 2-byte type field that says what the payload is. A 4-byte check sequence follows the payload. An IPv4 header is at least 20 bytes and holds the source and destination addresses, the time-to-live and a protocol number that says whether TCP, UDP or something else follows. An IPv6 header has a fixed length of 40 bytes with a Hop Limit field that plays the same role as the IPv4 time-to-live. A TCP header is at least 20 bytes and holds the source and destination ports, sequence and acknowledgement numbers and window information. The ports identify which application on each host the bytes belong to.

When the pieces are added up, one web request on Ethernet carries 14 bytes of Ethernet header, 20 of IPv4 and 20 of TCP before the first byte of application data. Capture tools show each layer separately, and learning to read them top to bottom is a core skill.

::: {.vdiagram data-kind="stack"}
**Diagram: one web request on Ethernet, built from the inside out.** Each layer carries the one before it.

1. Application data: an HTTP message
2. TLS: may protect the HTTP message
3. TCP header: at least 20 bytes, with the source and destination ports
4. IPv4 header: at least 20 bytes, with the source and destination addresses, the time-to-live and the protocol number
5. Ethernet header: 14 bytes (destination MAC, source MAC and type), with a 4-byte check sequence after the payload
:::

## Finding the next hop

Before a host can send a frame it needs the MAC address of the next hop. For IPv4 on Ethernet it uses the Address Resolution Protocol: it broadcasts a request asking who owns the next-hop IP address and the owner replies with its MAC address. IPv6 does the same job with Neighbor Discovery. The host keeps the answer in a neighbor cache for a short time. Whether the destination is on the local subnet or far away, the host asks for the MAC address of the next hop, which is the destination itself when it is local and the default gateway when it is not.

## Packet size

The largest payload an Ethernet link normally carries is 1,500 bytes, called the maximum transmission unit, or MTU. Subtracting 20 bytes of IPv4 header and 20 of TCP header leaves a maximum segment size of 1,460 bytes. For IPv6 the headers take 60 bytes, leaving 1,440. If a packet is larger than the MTU of a link along the path, IPv4 may fragment it where fragmentation is allowed, or a router may drop it and send back a message saying that it was too big. Tunnels such as VPNs add their own headers and reduce the usable MTU, which is why a VPN can make large transfers hang while small tests succeed.

## Time to live

Each router that forwards a packet decreases the IPv4 time-to-live, or the IPv6 Hop Limit, by one. A router that receives a packet whose value would reach zero discards it and sends back an ICMP Time Exceeded message. The `traceroute` tool uses this on purpose: it sends probes with a value of 1, then 2, then 3, and each router along the path reveals itself when it answers. The same mechanism prevents a routing loop from circulating a packet forever.

## Worked example

Client A and router R share the first Ethernet segment; R and server B share the second. On the first segment, the destination MAC identifies R while the destination IP identifies B. On the second segment, the destination MAC identifies B. A packet capture on each side shows different frame addresses around the same routed conversation. A packet with expired TTL is not forwarded to the next hop.

Add NAT to the example. At the router that performs address translation, the source IP address and the source port are rewritten as well as the frame addresses, and the destination stays the same. That is the main exception to the rule that IP addresses stay constant end to end, and it is why a server sees your router's public address rather than your private one. The packet simulator in this app (open it from the sidebar) steps through this exact journey, one hop at a time, and highlights which fields change at each router. Try it with NAT switched off and on, with a starting TTL of 1, 2 and 3, and with the default gateway removed. Predict what you expect before each step.

## Practice

Draw two nested sets of labeled boxes, one for each Ethernet segment in the course lab. Write the frame destination and IP destination in each. Add a tunnel to the drawing and explain which addresses belong to the outer packet. Use Infographic 02 as a check after drawing your own answer.

On a Linux practice host you own, test the usable MTU with `ping -M do -s 1472` followed by a target address on your own network. The 1,472 bytes of payload plus 8 bytes of ICMP header and 20 bytes of IPv4 header make a 1,500-byte packet, and the option forbids fragmentation. If this succeeds and a larger size fails, you have measured the MTU of the path. Record the command, the result and the path you tested.

## Common mistake

The layers are a diagnostic map, not proof that a fault occurs at only one level. A bad MTU can produce an application timeout while small ping packets succeed.

## Evidence to keep

A packet journey with per-link MAC addresses and end-to-end IP addresses. Reading: S01, S07, S08.
