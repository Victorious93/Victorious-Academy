---
{
  "id": 33,
  "title": "WANs MPLS overlays VXLAN and SDN",
  "level": 6,
  "visual": "12-overlays",
  "references": [
    "S67",
    "S68",
    "S69",
    "S307",
    "S308"
  ],
  "quiz": [
    {
      "question": "What is the underlay's role in VXLAN?",
      "options": [
        "Automatically authenticate all inner hosts",
        "Provide IP reachability between tunnel endpoints",
        "Remove encapsulation overhead"
      ],
      "answer": 1,
      "explanation": "The overlay depends on a working outer IP path."
    },
    {
      "question": "Does VXLAN itself provide encryption?",
      "options": [
        "Only with VNI 10",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Encapsulation and confidentiality are different properties."
    },
    {
      "question": "What should you check when overlay hosts fail?",
      "options": [
        "Only the switch case label",
        "Underlay path, MTU and endpoint mapping",
        "Only the inner hostname"
      ],
      "answer": 1,
      "explanation": "Several dependent layers can produce the same inner symptom."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What inner MTU does a VXLAN interface get over a 1,500-byte IPv4 underlay?",
      "answer": [
        "1450"
      ],
      "explanation": "14 + 8 + 8 + 20 = 50 bytes of overhead, and 1,500 - 50 = 1,450, as the lab measured."
    },
    {
      "question": "How many bits long is the VXLAN Network Identifier?",
      "options": [
        "12",
        "24",
        "32"
      ],
      "answer": 1,
      "explanation": "A 24-bit VNI allows up to 16 million segments (reference S67)."
    },
    {
      "question": "In the lab, what did vxlan42 show while forwarding was off on the router?",
      "options": [
        "UP, while every inner ping was lost",
        "DOWN",
        "NO-CARRIER"
      ],
      "answer": 0,
      "explanation": "The overlay interface does not know that its underlay path is broken."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many bytes does one MPLS label stack entry add?",
      "answer": [
        "4"
      ],
      "explanation": "20-bit label, 3 experimental bits, a bottom-of-stack bit and an 8-bit TTL (reference S307)."
    },
    {
      "question": "Which EVPN route type advertises a MAC address, optionally with an IP address?",
      "options": [
        "Type 4",
        "Type 1",
        "Type 2"
      ],
      "answer": 2,
      "explanation": "Type 2 is the MAC/IP advertisement route (reference S69)."
    },
    {
      "type": "multi",
      "question": "What happened in the lab when dev eth0 was left off the VXLAN commands?",
      "options": [
        "The device kept an MTU of 1,500",
        "The outer UDP packet was fragmented",
        "The inner DF bit stopped the 1,472-byte ping"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "The ping got through only because the kernel fragmented the outer packet."
    }
  ]
}
---

## Learn

Separate underlay reachability from overlay service. Explain encapsulation overhead. Compare a routed service, a VPN and a virtual Ethernet overlay.

## Draw two topologies when there are two

A WAN connects locations across a wider provider or geographic domain. Its access link, provider core and service handoff have separate responsibilities. A private provider service is not automatically encrypted. A VPN can add encryption while depending on the underlying WAN for reachability, capacity and latency.

MPLS forwards using labels within a supporting architecture. It can carry services such as provider VPNs, but the presence of labels alone does not promise confidentiality. The customer should understand service boundaries, routing exchange and failure behavior rather than assuming a product label describes every property.

VXLAN carries an Ethernet overlay over an IP underlay using UDP encapsulation. Tunnel endpoints encapsulate and decapsulate, and a virtual network identifier distinguishes segments. VXLAN adds overhead and depends on working IP reachability. It does not itself provide encryption. An overlay can appear like one LAN while traffic actually crosses several routed links.

EVPN can provide a control plane for certain overlay deployments, including MAC/IP reachability distribution through BGP. This is different from blindly flooding every destination across a fabric. Software-defined networking separates or centralizes aspects of control and policy, but controller availability, state and enforcement still require a design.

## Count the overhead header by header

For an IPv4 underlay, VXLAN adds 50 bytes to every packet: the inner Ethernet header (14 bytes) travels inside an 8-byte VXLAN header (reference S67), an 8-byte UDP header and a 20-byte outer IPv4 header. 14 + 8 + 8 + 20 = 50, so on a 1,500-byte underlay the inner interface gets an MTU of 1,450. An IPv6 underlay uses a 40-byte outer header, so the overhead is 70 bytes and the inner MTU 1,430. An 802.1Q tag on the inner frame adds 4 bytes more. The lab measures the IPv4 case.

RFC 7348 says that VTEPs must not fragment VXLAN packets, and recommends raising the underlay MTU to fit the larger frames (reference S67). That is why many data-center fabrics run a 9,000-byte underlay.

## The VXLAN header and port

The VXLAN Network Identifier (VNI) is 24 bits, which allows up to 16 million segments, compared with 4,094 usable 802.1Q VLAN IDs (reference S67). IANA assigned UDP port 4789. The outer source port should be a hash of fields from the inner packet, in the range 49152 to 65535, so that underlays with several equal paths spread different inner flows across them. The Linux VXLAN driver predates that assignment and keeps its earlier default port, so set `dstport 4789` explicitly when Linux talks to other implementations (reference S308).

## MPLS and EVPN, briefly

An MPLS label stack entry is 4 bytes: a 20-bit label, 3 experimental bits, a bottom-of-stack bit and an 8-bit TTL. Labels 0 to 15 are reserved; label 3, implicit null, never appears on the wire and tells the upstream router to pop the stack instead (reference S307). A two-label VPN stack therefore adds 8 bytes.

EVPN uses BGP to advertise what an overlay would otherwise learn by flooding. RFC 7432 defines four route types: Ethernet auto-discovery (1), MAC/IP advertisement (2), inclusive multicast Ethernet tag (3) and Ethernet segment (4). A type 2 route can carry an IP address with the MAC, which lets an edge router answer ARP requests itself instead of flooding them (reference S69).

## Worked example

Two application segments are joined through VXLAN endpoints. A remote host becomes unreachable. First verify the underlay path between tunnel endpoints and its MTU. Then verify endpoint configuration, VNI mapping, learned or signaled destinations and inner VLAN membership. Testing only the inner host misses the transport dependency.

On the Linux VTEPs in the lab, that checklist maps to commands: `ip route get` for the remote VTEP address, `ip -d link show` for the VNI, port and MTU, and `bridge fdb show dev vxlan42` for learned or static forwarding entries (reference S308).


## Lab: a VXLAN segment across the routed lab

Run this as root in the disposable VM from the `labkit` directory. It builds the routed topology, then creates VNI 42 between vn-client (10.10.0.10) and vn-server (10.20.0.10), so that 192.168.42.1 and 192.168.42.2 share one virtual Ethernet segment across the router.

```sh
python3 labs/netlab.py up
ip -n vn-client link add vxlan42 type vxlan id 42 local 10.10.0.10 remote 10.20.0.10 dstport 4789 dev eth0
ip -n vn-server link add vxlan42 type vxlan id 42 local 10.20.0.10 remote 10.10.0.10 dstport 4789 dev eth0
ip -n vn-client addr add 192.168.42.1/24 dev vxlan42
ip -n vn-server addr add 192.168.42.2/24 dev vxlan42
ip -n vn-client link set vxlan42 up
ip -n vn-server link set vxlan42 up
ip -n vn-client -d link show vxlan42
ip netns exec vn-router timeout 5 tcpdump -ni lan1 -c 2 udp port 4789 &
sleep 1
ip netns exec vn-client ping -c 1 192.168.42.2
wait
ip netns exec vn-client ping -c 1 -M do -s 1422 192.168.42.2
ip netns exec vn-client ping -c 1 -M do -s 1423 192.168.42.2
ip netns exec vn-router sysctl -w net.ipv4.ip_forward=0
ip -n vn-client link show vxlan42
ip netns exec vn-client ping -c 2 -W 1 192.168.42.2
ip netns exec vn-router sysctl -w net.ipv4.ip_forward=1
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, `vxlan42` came up with an MTU of 1,450 and the inner ping got a reply. On the router's server-side link, tcpdump saw only outer packets between 10.10.0.10 and 10.20.0.10 on UDP 4789 with vni 42, and inside the first two was the overlay's own ARP request and reply for 192.168.42.2: a broadcast on the virtual segment crossed a routed hop inside UDP. A 1,422-byte ping with Don't Fragment set got through (1,422 + 28 = 1,450 bytes) and a 1,423-byte one failed locally with "message too long, mtu=1450". With forwarding off on the router, `vxlan42` still showed UP while every inner ping was lost: the overlay looked healthy and the underlay was broken. That Ubuntu build also printed "Using default fan map value", an Ubuntu-specific note that does not affect this lab.

One more finding from the same run: with `dev eth0` left off the two `ip link add` commands, the kernel left `vxlan42` at an MTU of 1,500. A 1,472-byte ping with Don't Fragment set then still got through, because the kernel fragmented the outer UDP packet; tcpdump showed a 1,500-byte first fragment with the more-fragments flag. The inner DF bit did not protect the path. Tie the VXLAN device to its underlay interface, or set its MTU yourself.

## Practice

Draw a three-layer dependency map: physical links, underlay IP routes and overlay segments. Mark the outer and inner addresses. Calculate an example overhead budget using the exact chosen headers rather than one memorized universal number. Explain which monitoring probe tests each layer.

Repeat the overhead budget for an IPv6 underlay carrying a tagged inner frame: 14 + 4 + 8 + 8 + 40 = 74 bytes, which leaves 1,426 bytes of inner MTU on a 1,500-byte path. Then work it out for a 9,000-byte underlay.


## Common mistake

Extending a broadcast domain over distance also extends some failure and operational behaviors. A routed design may be simpler when applications do not actually require one shared layer-2 segment.

## Evidence to keep

An underlay/overlay diagram and a failure-isolation procedure. Reading: S67, S68, S69. Further reading: S307, S308.
