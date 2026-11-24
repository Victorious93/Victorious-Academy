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
    "S56"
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

## Worked example

An Ethernet interface has MTU 1500, and a tunnel introduces additional headers. You cannot assume a 1500-byte inner IP packet fits without fragmentation or another accommodation. Document the outer path MTU, encapsulation overhead and chosen inner MTU. Test both small and representative larger application transfers.

## Practice

Run Lab 14's bounded iperf3 exercise only in the disposable topology. Compare throughput and ping RTT during the same test. If `tc netem` is available, add delay only inside the named lab namespace and then remove the course qdisc. Never run an unbounded bandwidth test against an unrelated public host.

## Common mistake

Setting every MTU to a smaller number can hide a symptom without identifying the broken path or filtered control message.

## Evidence to keep

A test matrix with workload, direction, idle/load RTT, throughput and limitations. Reading: S03, S04, S55, S56.
