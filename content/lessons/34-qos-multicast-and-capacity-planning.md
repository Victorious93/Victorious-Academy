---
{
  "id": 34,
  "title": "QoS multicast and capacity planning",
  "level": 6,
  "visual": null,
  "references": [
    "S70",
    "S71",
    "S72",
    "S309",
    "S310",
    "S311"
  ],
  "quiz": [
    {
      "question": "What does shaping usually do to excess traffic?",
      "options": [
        "Create additional physical capacity",
        "Delay it to fit a configured profile",
        "Authenticate its sender"
      ],
      "answer": 1,
      "explanation": "Shaping controls timing; policing commonly drops or remarks according to policy."
    },
    {
      "question": "Does a DSCP mark guarantee identical treatment across every provider?",
      "options": [
        "No",
        "Yes",
        "Only for video"
      ],
      "answer": 0,
      "explanation": "Each domain applies its own trust and queueing policy."
    },
    {
      "question": "What do IGMP and MLD help communicate?",
      "options": [
        "Local multicast membership",
        "BGP public ownership",
        "TLS certificate chains"
      ],
      "answer": 0,
      "explanation": "Membership signaling supports appropriate local multicast distribution."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What decimal DSCP value does RFC 4594 give telephony (EF)?",
      "answer": [
        "46"
      ],
      "explanation": "EF is 46, which appears as 0xB8 in the old type-of-service byte (reference S70)."
    },
    {
      "question": "In HTB, what does a class's ceil set?",
      "options": [
        "The guaranteed rate",
        "The most it may use when the parent has spare bandwidth",
        "The queue length in packets"
      ],
      "answer": 1,
      "explanation": "rate is guaranteed; ceil is the borrowing limit and defaults to the rate (reference S311)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many milliseconds does a 1,500-byte packet take to send at 1 Mb/s?",
      "answer": [
        "12"
      ],
      "explanation": "1,500 x 8 = 12,000 bits; 12,000 / 1,000,000 b/s = 0.012 s."
    },
    {
      "question": "Which IPv4 range is administratively scoped multicast?",
      "options": [
        "224.0.0.0/24",
        "232.0.0.0/8",
        "239.0.0.0/8"
      ],
      "answer": 2,
      "explanation": "RFC 2365 sets aside 239.0.0.0 to 239.255.255.255 (reference S309)."
    },
    {
      "question": "In the lab, why did EF-marked pings stay fast while the upload ran?",
      "options": [
        "They went to class 1:10 and did not wait behind the bulk queue",
        "EF packets skip the router",
        "The upload stopped during the pings"
      ],
      "answer": 0,
      "explanation": "The u32 filter sent DSCP EF to 1:10, so only default-class pings saw the full queue."
    },
    {
      "type": "multi",
      "question": "Which multicast groups map to the Ethernet address 01:00:5e:01:02:03?",
      "options": [
        "239.1.2.3",
        "239.129.2.3",
        "239.2.2.3"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Only the low 23 bits are copied, so the bit that separates 1 from 129 is lost (reference S310)."
    }
  ]
}
---

## Learn

Explain classification, marking, policing, shaping and queue scheduling. Recognize multicast dependencies. Plan for a constrained bottleneck.

## Control contention where it exists

Quality of Service organizes traffic treatment during contention. Classification identifies traffic, marking communicates a desired class, and scheduling determines service among queues. A DSCP mark is a request or policy input, not an end-to-end guarantee that every network honors it. Define the trust boundary where untrusted markings are rewritten.

Policing can drop or remark traffic that exceeds a profile. Shaping delays traffic to fit a profile. A shaper can place the controlled bottleneck where your queue management operates, which is useful when an upstream service otherwise accumulates delay. Neither mechanism creates additional physical capacity.

Strict priority can help a small delay-sensitive class but can starve other classes if admission and limits are poor. Weighted scheduling distributes service differently. Plan for voice, interactive applications, bulk transfers and control traffic according to measured needs. Encrypted applications can complicate classification; avoid depending on payload inspection that is unavailable.

Multicast delivers traffic to groups rather than independent unicast copies from the source. IPv4 IGMP and IPv6 MLD communicate local membership; routed multicast needs additional design and control-plane support. A snooping switch needs enough valid membership information to avoid flooding or losing group traffic. Multicast does not cross every router by default.

## Classes and code points

RFC 4594 maps service classes to DSCP values. Network control uses CS6 (48), telephony EF (46), multimedia conferencing AF41 to AF43 (34, 36, 38), real-time interactive CS4 (32), broadcast video CS3 (24), low-latency data AF21 to AF23 (18, 20, 22), operations and management CS2 (16), high-throughput data AF11 to AF13 (10, 12, 14), standard DF (0) and low-priority data CS1 (8) (reference S70). DSCP is the top six bits of the old type-of-service byte, so EF's 46 appears in that byte as 46 × 4 = 184, or 0xB8. That is the value `ping -Q 0xb8` sets in the lab.

## Shaping with HTB

Linux's HTB queueing discipline splits one link into classes. A class's `rate` is what it and its children are guaranteed; its `ceil` is the most it may use when the parent has bandwidth to spare, and it defaults to the rate. The qdisc's `default` option names the class that unclassified traffic goes to (reference S311). Shaping on the router's egress makes the queue form where you control it.

## Serialization and the telephony budget

A 1,500-byte packet takes 1,500 × 8 / 20,000,000 = 0.6 ms to send at 20 Mb/s and 12 ms at 1 Mb/s. On a slow link, one bulk packet already being sent delays a voice packet behind it by that much, which is why slow links gain most from a priority queue. A G.711 call that sends 20 ms of audio per packet carries 160 bytes of payload plus 12 bytes of RTP, 8 of UDP and 20 of IPv4: 200 bytes, 50 times a second, or 80 kb/s in each direction before link-layer headers.

## Multicast addresses and scope

IPv4 multicast groups run from 224.0.0.0 to 239.255.255.255, and 224.0.0.1 is the group of all hosts on the local network (reference S310). 239.0.0.0/8 is administratively scoped, with 239.255.0.0/16 as the local scope and 239.192.0.0/14 as the organization-local scope (reference S309). On Ethernet, a group maps to the MAC prefix 01:00:5e followed by the low 23 bits of the group address (reference S310). A group address has 28 significant bits, so 2^28 / 2^23 = 32 groups share each MAC address: 239.1.2.3 and 239.129.2.3 both map to 01:00:5e:01:02:03, and a switch that filters on the MAC alone cannot tell them apart.

## Worked example

A 20 Mb/s uplink carries a call needing well under the whole link and a bulk upload that can consume it. A controlled queue design can preserve call responsiveness under load while limiting the bulk flow. Simply marking all traffic as highest priority defeats classification and does not remove the bottleneck.

In numbers: on 20 Mb/s, give the call a priority class at its 80 kb/s plus headroom, set the bulk class's ceiling below the link rate if the provider queues upstream, and measure loaded delay in both classes rather than assuming the marks are honored.


## Practice

Create a capacity sheet with normal and peak workloads, direction, latency needs and acceptable degradation. Reserve headroom and define how you will measure whether the assumptions remain true. Use Lab 14's loaded-RTT exercise to connect queue behavior with application experience.

Work out the serialization delay of a 1,500-byte packet on your own uplink, and the bandwidth of two simultaneous G.711 calls. Then map 239.192.10.20 to its Ethernet MAC address by hand.


## Lab: a priority class under load, and a group that stays local

Run this as root in the disposable VM from the `labkit` directory. The first part shapes the router's server-side link to 2 Mbit/s with two HTB classes: 1:10 for EF-marked packets (rate 500 kbit, allowed to borrow up to 2 Mbit) and 1:20 as the default (rate 1,500 kbit). It runs an eight-second iperf3 upload and pings during it, once unmarked and once marked EF.

```sh
python3 labs/netlab.py up
ip netns exec vn-router tc qdisc add dev lan1 root handle 1: htb default 20
ip netns exec vn-router tc class add dev lan1 parent 1: classid 1:1 htb rate 2mbit
ip netns exec vn-router tc class add dev lan1 parent 1:1 classid 1:10 htb rate 500kbit ceil 2mbit prio 0
ip netns exec vn-router tc class add dev lan1 parent 1:1 classid 1:20 htb rate 1500kbit ceil 2mbit prio 1
ip netns exec vn-router tc filter add dev lan1 parent 1: protocol ip u32 match ip dsfield 0xb8 0xfc flowid 1:10
ip netns exec vn-server iperf3 -s -1 -B 10.20.0.10 &
sleep 1
ip netns exec vn-client iperf3 -c 10.20.0.10 -t 8 > /tmp/vn-qos.txt &
sleep 2
ip netns exec vn-client ping -c 5 -i 0.4 10.20.0.10 | tail -1
ip netns exec vn-client ping -c 5 -i 0.4 -Q 0xb8 10.20.0.10 | tail -1
wait
tail -4 /tmp/vn-qos.txt
ip netns exec vn-router tc -s class show dev lan1
```

For the multicast part, save these two programs in the `labkit` directory as `mcast_recv.py` and `mcast_send.py`:

```python
import socket, struct, sys

GROUP, PORT, IFACE_ADDR = "239.1.2.3", 5007, sys.argv[1]
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
sock.bind(("", PORT))
membership = struct.pack("4s4s", socket.inet_aton(GROUP), socket.inet_aton(IFACE_ADDR))
sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, membership)
sock.settimeout(5)
try:
    data, sender = sock.recvfrom(1500)
    print(f"received {data.decode()!r} from {sender[0]}")
except TimeoutError:
    print("nothing received in 5 s")
```

```python
import socket

GROUP, PORT = "239.1.2.3", 5007
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 8)
sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_IF, socket.inet_aton("10.10.0.10"))
for _ in range(5):
    sock.sendto(b"victorious-multicast", (GROUP, PORT))
print("sent 5 datagrams to", GROUP)
```

Then start a receiver on the router's client-side address and another on the server, send five datagrams from vn-client with a TTL of 8, and clean up:

```sh
ip netns exec vn-router python3 mcast_recv.py 10.10.0.1 &
ip netns exec vn-server python3 mcast_recv.py 10.20.0.10 &
sleep 1
ip -n vn-router maddr show dev lan0
ip netns exec vn-client python3 mcast_send.py
wait
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, pings in the default class averaged 1,169 ms during the upload, while EF-marked pings averaged 0.070 ms. The bulk transfer still received 1.82 Mbit/s, and `tc -s class show` counted 490 bytes in 5 packets in class 1:10 and 2,203,429 bytes in class 1:20. The queue was real, and the EF class simply did not wait in it. Two cautions: only the client-to-server direction was shaped, so the replies were not queued at all, and iperf3's sender figure (2.88 Mbit/s) counts what entered the queue rather than what arrived. In the multicast part, the router's `lan0` listed 01:00:5e:01:02:03 and 239.1.2.3 as memberships and its receiver got 'victorious-multicast' from 10.10.0.10, while the receiver on vn-server reported "nothing received in 5 s". A TTL of 8 is not enough: the router runs no multicast routing, so the group stayed on the client's link.

## Common mistake

A high average utilization threshold can miss brief bursts, while a low average utilization link can still have a short queueing incident. Choose measurement intervals that fit the problem.

## Evidence to keep

A traffic-class policy and a justified bottleneck plan. Reading: S70, S71, S72. Further reading: S309, S310, S311.
