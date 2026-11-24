---
{
  "id": 2,
  "title": "Bits bytes speed and delay",
  "level": 1,
  "visual": null,
  "references": [
    "S03",
    "S04"
  ],
  "quiz": [
    {
      "question": "How long is an ideal decimal 100 MB transfer at 20 Mb/s?",
      "options": [
        "400 seconds",
        "40 seconds",
        "5 seconds"
      ],
      "answer": 1,
      "explanation": "100 MB is 800 Mb, and 800 divided by 20 is 40."
    },
    {
      "question": "Which measurement reveals delay during a saturated upload?",
      "options": [
        "File size alone",
        "Loaded RTT",
        "Nominal interface rate alone"
      ],
      "answer": 1,
      "explanation": "Measuring RTT while load exists reveals queueing that an idle measurement can miss."
    },
    {
      "question": "How many bits are in one byte?",
      "options": [
        "1024",
        "10",
        "8"
      ],
      "answer": 2,
      "explanation": "A byte contains eight bits; decimal and binary size prefixes are a separate distinction."
    },
    {
      "question": "A TCP connection on 1 Gb/s Ethernet uses 1,500-byte packets and no TCP options. Roughly what TCP goodput is the best case?",
      "options": [
        "Exactly 1,000 Mb/s",
        "About 125 Mb/s",
        "About 949 Mb/s"
      ],
      "answer": 2,
      "explanation": "Each 1,500-byte packet occupies 1,538 bytes of wire time and carries 1,460 bytes of TCP payload, so the ceiling is about 94.9 percent of line rate."
    },
    {
      "question": "A sender may have 65,535 bytes unacknowledged and the RTT is 50 ms. What is the throughput ceiling?",
      "options": [
        "About 10.5 Mb/s",
        "About 1,310 Mb/s",
        "About 100 Mb/s"
      ],
      "answer": 0,
      "explanation": "One window per round trip: 65,535 bytes times 8 is 524,280 bits, divided by 0.05 seconds, is about 10.5 Mb/s, whatever the link speed."
    },
    {
      "question": "How many bytes are in one mebibyte (MiB)?",
      "options": [
        "1,000,000",
        "1,048,576",
        "1,024,000"
      ],
      "answer": 1,
      "explanation": "A mebibyte is 2 to the 20th power bytes, which is 1,048,576. A decimal megabyte is 1,000,000 bytes."
    }
  ]
}
---

## Learn

Convert bits and bytes. Separate capacity, actual throughput, latency, jitter and loss. Estimate an ideal transfer time and explain its limits.

## Measure the right thing

A bit is a binary digit. A byte is eight bits. Link rates commonly use decimal bits per second: 100 Mb/s means 100 million bits each second. File tools may use decimal megabytes or binary mebibytes; 1 MiB is 1,048,576 bytes. Always state the unit. Uppercase B and lowercase b are not interchangeable.

Capacity is the rate a link can carry under its specified conditions. Throughput is the rate observed over an interval. Goodput counts the useful application data rather than all protocol overhead and retransmissions. A nominal 1 Gb/s interface will not deliver exactly 1 GB of file data each second. A path's useful rate also depends on the slowest link, congestion, storage and application behavior.

Latency is elapsed travel time. A round-trip time, or RTT, includes outward and return travel plus processing and waiting. Jitter is variation in delay. Loss means expected packets did not arrive at the observation point. Averages can hide bad experiences, so compare distributions and measurements during load. A low idle ping does not show what happens while an upload fills a queue.

Serialization delay is the time required to place bits onto a link. Propagation delay is the time the signal travels through the medium. Queueing delay depends on competition for service. A wider pipe reduces serialization time, but cannot remove distance. This is why bandwidth and latency answer different questions.

## Prefixes: decimal and binary

Networking rates use decimal prefixes: kilo is 1,000, mega is 1,000,000 and giga is 1,000,000,000. Memory and many operating-system tools use binary prefixes: kibi is 1,024, mebi is 1,048,576 (2 to the 20th power) and gibi is 1,073,741,824 (2 to the 30th power). The names look alike and the sizes differ, so always state which you mean.

| Prefix | Symbol | Value in bytes |
|---|---|---|
| kilobyte | kB | 1,000 |
| kibibyte | KiB | 1,024 |
| megabyte | MB | 1,000,000 |
| mebibyte | MiB | 1,048,576 |
| gigabyte | GB | 1,000,000,000 |
| gibibyte | GiB | 1,073,741,824 |

One gibibyte is about 7.4 percent larger than one gigabyte. That is why a disk sold as 500 GB appears smaller in a tool that reports GiB, and why a 1 Gb/s link does not move one gibibyte per second.

## Where the capacity goes

Even a perfect link cannot deliver its full rate as application data, because every frame carries headers and spacing. On Ethernet, each frame occupies 38 bytes of wire time beyond its IP packet: an 8-byte preamble, a 14-byte header, a 4-byte check sequence and a 12-byte inter-frame gap. A full-size 1,500-byte IP packet therefore occupies 1,538 bytes of wire time. Inside that packet, IPv4 and TCP headers take at least 40 bytes, leaving 1,460 bytes of TCP payload.

The best-case efficiency is 1,460 divided by 1,538, which is about 94.9 percent. On a 1 Gb/s Ethernet link that is roughly 949 Mb/s of TCP payload. With the common TCP timestamp option the payload shrinks to 1,448 bytes and the ceiling is about 941 Mb/s. Measurements of 930 to 945 Mb/s on gigabit Ethernet are therefore healthy, not a sign of a fault.

## Delay has several parts

The delay between two hosts is the sum of several different effects. Serialization delay is the time to put a packet's bits on a link, and it falls as the link gets faster. Propagation delay is the time the signal spends travelling, which depends on distance and the medium. Light in optical fiber travels at roughly two thirds of its speed in a vacuum, about 200,000 kilometers per second, which is 5 microseconds per kilometer each way. A path of 1,000 km of fiber therefore adds at least 5 ms one way and 10 ms round trip, before any equipment is counted. Queueing delay is time spent waiting behind other traffic, and it is the part that grows when a link is busy. Processing delay is the time a device needs to examine and forward a packet.

This breakdown explains a common surprise. Upgrading from 100 Mb/s to 1 Gb/s shortens serialization delay tenfold, but it leaves propagation delay untouched. A video call to another continent will not become faster because the plan became faster.

## Measuring honestly

`ping` sends ICMP echo requests and reports round-trip time and loss. It does not measure throughput. `iperf3` measures throughput between two hosts that you control: one runs `iperf3 -s` and the other runs `iperf3 -c` followed by the server's address, as described in the ESnet documentation. Run it only between machines you own or are authorized to test, state the direction, the duration and the number of parallel streams, and repeat the test, because one run is an anecdote.

When you measure latency, measure it twice: once on an idle link and once while the link is saturated by an upload or download. The difference is the queueing delay that users feel as lag.

## Worked example

A decimal 100 MB file contains 800 Mb. At an ideal constant 20 Mb/s goodput, transfer time is 40 seconds. If the observed useful rate is 16 Mb/s, it takes 50 seconds. These estimates exclude connection setup and do not predict future congestion. Show both the unit conversion and the assumption.

A 1,500-byte item serialized at 100 Mb/s takes 120 microseconds before considering framing overhead. That is not the full RTT. A 50 ms RTT and 100 Mb/s path have a bandwidth-delay product of 5 Mb, or 625,000 bytes. Transport behavior must keep enough data in flight to use such a path effectively.

A TCP sender can have only a limited amount of unacknowledged data in flight. Suppose the limit is 65,535 bytes and the RTT is 50 ms. The sender can deliver at most one window per round trip, so the ceiling is 65,535 times 8 divided by 0.05, which is about 10.5 Mb/s, regardless of how fast the link is. To fill a 100 Mb/s path with a 50 ms RTT the sender needs about 625,000 bytes in flight, the bandwidth-delay product. This is the relationship that RFC 6349 uses when it describes how to test TCP throughput properly.

## Practice

Calculate the ideal time for a decimal 750 MB download at 50 Mb/s. Then calculate at 35 Mb/s useful rate. Answer: 120 seconds and about 171.4 seconds. Record why an actual download might take longer. Use the app calculator to check your arithmetic after doing it yourself.

Convert 2.5 GiB to bytes and to decimal gigabytes. Answer: 2,684,354,560 bytes, or about 2.68 GB. Then calculate the Ethernet efficiency for a 576-byte IP packet: 576 divided by 614, about 93.8 percent for the whole packet, but only 536 of those bytes are TCP payload, so about 87.3 percent is TCP payload. Compare that with the large-packet case and explain why small packets are less efficient.

## Common mistake

A speed-test number is a measurement to one service at one time. Keep the server, direction, interval and workload with the number.

## Evidence to keep

Three unit conversions and one capacity-versus-latency explanation. Reading: S03, S04.
