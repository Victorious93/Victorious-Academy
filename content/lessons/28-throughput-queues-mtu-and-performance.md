---
{
  "id": 28,
  "title": "Throughput queues MTU and performance",
  "level": 5,
  "visual": null,
  "references": [
    "S03",
    "S04",
    "S55",
    "S56",
    "S218",
    "S292",
    "S293",
    "S294"
  ],
  "quiz": [
    {
      "question": "What is bufferbloat associated with?",
      "options": [
        "Excessive queueing delay under load",
        "A DNS record type",
        "A cable connector"
      ],
      "answer": 0,
      "explanation": "Large persistent queues can impair latency-sensitive traffic."
    },
    {
      "question": "What can a tunnel change about packet sizing?",
      "options": [
        "It forces all traffic to use UDP 53",
        "It removes every MTU limit",
        "It adds overhead that reduces available inner size"
      ],
      "answer": 2,
      "explanation": "Outer headers consume part of the underlying path's size budget."
    },
    {
      "question": "What is the BDP at 20 Mb/s and 50 ms RTT?",
      "options": [
        "125 bytes",
        "125000 bytes",
        "125000000 bytes"
      ],
      "answer": 1,
      "explanation": "20 million bits/s times 0.05 s divided by 8 gives 125000 bytes."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the bandwidth-delay product, in bytes, of a 100 Mb/s path with an 80 ms round-trip time?",
      "answer": [
        "1000000"
      ],
      "explanation": "100,000,000 bits/s x 0.08 s = 8,000,000 bits = 1,000,000 bytes."
    },
    {
      "question": "Without window scaling, a TCP sender has at most 65,535 bytes in flight. About what throughput can it reach over a 100 ms round trip?",
      "options": [
        "About 5.2 Mb/s",
        "About 52 Mb/s",
        "About 655 Mb/s"
      ],
      "answer": 0,
      "explanation": "65,535 x 8 / 0.1 s = 5,242,800 bits/s; RFC 7323 window scaling removes the 16-bit cap (reference S218)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A full 250,000-byte buffer sits in front of a 10 Mb/s link. How many milliseconds does a packet at the back wait?",
      "answer": [
        "200"
      ],
      "explanation": "250,000 x 8 = 2,000,000 bits; 2,000,000 / 10,000,000 b/s = 0.2 s = 200 ms."
    },
    {
      "question": "What target queueing delay does FQ-CoDel's CoDel use by default?",
      "options": [
        "100 ms",
        "5 ms",
        "1,514 ms"
      ],
      "answer": 1,
      "explanation": "The default target is 5 ms with a 100 ms interval; 1,514 bytes is the default quantum (reference S292)."
    },
    {
      "question": "In the course lab, why did RTT not rise while iperf3 ran?",
      "options": [
        "iperf3 was blocked by the firewall",
        "Ping has priority on Linux",
        "The virtual links had no slow bottleneck, so no queue built up"
      ],
      "answer": 2,
      "explanation": "Queueing delay needs a bottleneck; netem's rate option or a real slower link creates one (reference S294)."
    },
    {
      "type": "multi",
      "question": "Which describe what RFC 7567 recommends?",
      "options": [
        "Deploy active queue management in network devices by default",
        "Prefer algorithms that tune themselves",
        "Use RED with fixed settings everywhere"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "It recommends AQM by default and self-tuning algorithms, and no longer names RED as the default (reference S293)."
    }
  ]
}
---

## Learn

Find a bottleneck with measurements. Explain path MTU and bandwidth-delay product. Distinguish a load test from a production capacity promise.

## Measure one hypothesis at a time

Performance depends on the complete path: application, CPU, storage, transport, interfaces, links and competing workloads. Begin with a known workload and compare directions. A slow file copy can be constrained by encryption or disk speed even when a traffic generator reports good network throughput.

Queues absorb bursts but can create large delay under sustained load. Bufferbloat describes excessive queueing delay, often visible when an upload or download saturates a bottleneck. Measure latency during load as well as at idle. Queue management and shaping can help when configured at the actual bottleneck.

MTU is the maximum transmission unit at a layer or interface context. Tunnels add overhead, so an inner packet that fits a local link may not fit the complete tunneled path. IPv4 fragmentation behavior depends in part on the Don't Fragment flag. IPv6 routers do not fragment forwarded packets. Permit essential ICMP feedback and investigate path MTU when small requests work but larger exchanges stall.

The bandwidth-delay product estimates data needed in flight to fill a path. At 20 Mb/s and 50 ms RTT, it is 1 Mb, or 125,000 bytes. This is a simplified model, not a guaranteed socket setting. Congestion control, receive windows and application behavior all affect the actual result.

## Bandwidth-delay product, worked twice

The bandwidth-delay product is bandwidth multiplied by round-trip time. Work in bits, then divide by 8 for bytes. At 20 Mb/s and 50 ms, 20,000,000 × 0.05 = 1,000,000 bits, or 125,000 bytes. At 100 Mb/s and 80 ms, 100,000,000 × 0.08 = 8,000,000 bits, or 1,000,000 bytes: a sender needs about a megabyte unacknowledged in flight to keep that path full.

Run the model backwards to explain a slow transfer. TCP's original window field is 16 bits, so without window scaling at most 65,535 bytes can be in flight (reference S218). Over a 100 ms round trip that caps throughput at 65,535 × 8 / 0.1 = 5,242,800 bits per second, about 5.2 Mb/s, however fast the link is. RFC 7323's window scale option removes that cap by letting each side multiply its advertised window (reference S218). If a long-distance transfer settles near the window-limited figure, check the windows before blaming the link.

## Why a full queue means delay

A queue in front of a bottleneck holds packets the link cannot send yet. Its delay is its size divided by the drain rate. A buffer holding 250,000 bytes in front of a 10 Mb/s uplink takes 250,000 × 8 / 10,000,000 = 0.2 s to empty, so every packet behind a full buffer waits about 200 ms. That is bufferbloat: the link is busy and nothing is lost, but interactive traffic queues behind a bulk transfer.

Active queue management fixes this by dropping or marking packets before the buffer is full. The IETF recommends deploying AQM in network devices by default, and prefers algorithms that tune themselves rather than needing configuration (reference S293). FQ-CoDel, the Linux `fq_codel` queue discipline, hashes flows into separate queues (1,024 by default), serves them with a byte-based deficit round robin whose default quantum is 1,514 bytes, and runs CoDel on each queue with a 5 ms target delay and a 100 ms interval (reference S292). Queues that have just become active are served first, so a DNS lookup or an SSH keystroke does not wait behind a bulk download.

## Make the bottleneck on purpose

`tc netem` can add delay, jitter, loss or a rate limit to an interface's queue: `delay 40ms`, `loss random 1%` or `rate 10mbit` (reference S294). Add it only to an interface inside the course namespaces, never to your host's real interface, and remove it when you are done. A rate limit creates the bottleneck queue that a direct virtual link does not have.

## Worked example

An Ethernet interface has MTU 1500, and a tunnel introduces additional headers. You cannot assume a 1500-byte inner IP packet fits without fragmentation or another accommodation. Document the outer path MTU, encapsulation overhead and chosen inner MTU. Test both small and representative larger application transfers.

For a WireGuard tunnel over IPv6 the overhead is 80 bytes, so the inner MTU on a 1,500-byte path is 1,420. [Lesson 26](#lesson/26) works through where those 80 bytes come from.


## Practice

Run Lab 14's bounded iperf3 exercise only in the disposable topology. Compare throughput and ping RTT during the same test. If `tc netem` is available, add delay only inside the named lab namespace and then remove the course qdisc. Never run an unbounded bandwidth test against an unrelated public host.

For your own connection, look up or measure the uplink rate and idle RTT, calculate the bandwidth-delay product, and estimate how long a 250,000-byte full buffer would delay a packet on that uplink.


## Lab: throughput and loaded delay

Run this as root in the disposable VM from the `labkit` directory. It measures idle RTT, then RTT while a bounded four-second iperf3 test runs on the same path. The optional netem step adds a 10 Mb/s bottleneck and 20 ms delay on the router's server-side link.

```sh
python3 labs/netlab.py up
ip netns exec vn-server iperf3 -s -1 -B 10.20.0.10 &
sleep 1
ip netns exec vn-client ping -c 5 -i 0.2 10.20.0.10 | tail -1
ip netns exec vn-client ping -c 20 -i 0.2 10.20.0.10 > /tmp/vn-loaded.txt &
ip netns exec vn-client iperf3 -c 10.20.0.10 -t 4 | tail -4
wait
tail -1 /tmp/vn-loaded.txt
# optional, only if your kernel has netem:
# ip netns exec vn-router tc qdisc add dev lan1 root netem rate 10mbit delay 20ms
# repeat the three measurements, then:
# ip netns exec vn-router tc qdisc del dev lan1 root
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, iperf3 reported 14.7 Gbit/s over 4 seconds, idle RTT averaged 0.076 ms and RTT during the test averaged 0.048 ms. Loaded delay did not rise, and that is the lesson: a pair of virtual Ethernet links has no slow bottleneck, so no queue builds up. The netem step was not run for the course, because that kernel had no netem module (`tc` answered "Specified qdisc kind is unknown"); the same was true of `fq_codel`. With a real or emulated bottleneck, expect throughput near the limit and loaded RTT well above idle unless a queue manager such as `fq_codel` is in place. Lesson 24's lab shows the path MTU half of this lesson: a 1,472-byte ping with Don't Fragment set fails once a link's MTU drops to 1,400.

## Common mistake

Setting every MTU to a smaller number can hide a symptom without identifying the broken path or filtered control message.

## Evidence to keep

A test matrix with workload, direction, idle/load RTT, throughput and limitations. Reading: S03, S04, S55, S56. Further reading: S218, S292, S293, S294.
