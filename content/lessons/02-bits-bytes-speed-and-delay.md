---
{
  "id": 2,
  "title": "Bits bytes speed and delay",
  "level": 1,
  "format": "cards",
  "hook": "Separate bandwidth from latency, convert bits and bytes accurately, and see why gigabit links top out near 949 Mb/s.",
  "evidence": "desk-checked",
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

## Why does a faster plan not speed up every video call?

**You'll learn** to convert bits and bytes cleanly, separate capacity from delay, and calculate realistic transfer times.

## Try it: upgrade the link

::: {.vblock data-type="predict" data-id="l2-c2"}
**Predict:** You upgrade your link from 100 Mb/s to 1 Gb/s. What happens to the minimum travel time across 1,000 km of fiber?

- It drops tenfold
- It stays at least 10 ms round trip because distance did not change
- It drops to zero

```json
{"answer":1,"why":"A faster link shrinks serialization delay, not propagation delay. Light in fiber travels at ~200,000 km/s (5 µs/km each way), so 1,000 km always adds at least 10 ms round trip."}
```
:::

## Bits, bytes, and prefixes

A **bit** (lowercase `b`) is one binary digit. A **byte** (uppercase `B`) is **8 bits**. Always state the exact unit so uppercase B and lowercase b are never mixed up.

Link rates use decimal prefixes (`100 Mb/s` = 100,000,000 bits/s). Memory and OS tools often use binary prefixes: **1 MiB = 1,048,576 bytes** (2^20), and **1 GiB** (1,073,741,824 bytes) is about 7.4% larger than 1 GB.

**Takeaway:** Multiply decimal megabytes by 8 to get megabits before dividing by a link rate.

::: {.vblock data-type="microcheck" data-id="l2-c3q"}
How many seconds does an ideal decimal 100 MB transfer take at 20 Mb/s? (100 MB = 800 Mb)

```json
{"type":"typed","numeric":true,"answer":["40"],"explanation":"100 decimal MB is 800 Mb. Dividing 800 Mb by 20 Mb/s gives 40 seconds (and at 16 Mb/s actual rate, 50 seconds)."}
```
:::

## Capacity, throughput, goodput, and delay

**Capacity** is the maximum rate a link can carry, **throughput** is the total rate observed over an interval, and **goodput** counts only useful application data. **Latency** (RTT) is travel time, **jitter** is delay variation, and **loss** means packets did not arrive.

::: {.vblock data-type="compare" data-id="l2-c4"}
- **Capacity:** rated maximum a link can carry.
- **Throughput:** total rate observed over an interval.
- **Goodput:** useful application data after headers and retransmissions.
- **Latency, jitter, loss:** travel time (RTT), delay variation, and missing packets.

```json
{"items":[{"name":"Capacity","summary":"The rate a link is specified to carry under ideal conditions.","specs":{"Example":"1 Gb/s Ethernet port","Includes overhead":"Yes"},"bestFor":"Knowing the hard ceiling of one link"},{"name":"Throughput","summary":"The total rate actually observed over a measurement interval.","specs":{"Depends on":"Slowest link, congestion, storage","Tool":"iperf3"},"bestFor":"Measuring real path delivery"},{"name":"Goodput","summary":"Useful application bytes delivered, excluding headers and retries.","specs":{"1 Gb/s TCP max":"~949 Mb/s (no options)","With timestamps":"~941 Mb/s"},"bestFor":"Estimating real file transfer time"},{"name":"Latency & Jitter","summary":"Elapsed travel time (RTT) and how much that delay varies.","specs":{"Parts":"Serialization, propagation, queueing, processing","Tool":"ping (idle vs loaded)"},"bestFor":"Explaining lag on calls and games"}]}
```
:::

**Takeaway:** Measure latency both idle and during a saturated upload—the jump is **queueing delay**.

## Where Ethernet capacity goes

Even a perfect link loses wire time to framing. On Ethernet, every 1,500-byte IPv4 packet takes **38 extra wire bytes** (8-byte preamble, 14-byte header, 4-byte check sequence, 12-byte inter-frame gap) for **1,538 wire bytes** total.

Subtracting 40 bytes of IPv4 and TCP headers leaves **1,460 bytes** of TCP payload: 1,460 / 1,538 ≈ **94.9%**, or roughly **949 Mb/s** on 1 Gb/s Ethernet (~941 Mb/s with TCP timestamps).

**Takeaway:** Measuring 930–945 Mb/s on gigabit Ethernet is healthy, not a fault.

## TCP window and bandwidth-delay product

A TCP sender can keep only a limited window of unacknowledged bytes in flight. With a 65,535-byte window and a 50 ms RTT, the ceiling is 65,535 × 8 ÷ 0.05 ≈ **10.5 Mb/s**, no matter how fast the link is.

To fill a 100 Mb/s path with a 50 ms RTT, TCP needs the **bandwidth-delay product** in flight: 5 Mb, or **625,000 bytes** (RFC 6349).

::: {.vblock data-type="microcheck" data-id="l2-c5q"}
A TCP sender allows 65,535 unacknowledged bytes in flight and RTT is 50 ms. What is the throughput ceiling?

- About 10.5 Mb/s
- 100 Mb/s
- 949 Mb/s

```json
{"answer":0,"explanation":"One window per RTT caps throughput at 65,535 × 8 / 0.05 ≈ 10.5 Mb/s. Filling a 100 Mb/s, 50 ms path needs 625,000 bytes in flight (RFC 6349)."}
```
:::

## Lab: diagnose lag vs speed

**No hardware needed.** Use `ping` for RTT and loss, and `iperf3 -s` / `iperf3 -c` only between hosts you own or are authorized to test.

::: {.vblock data-type="fault-finder" data-id="l2-c6"}
A gigabit Ethernet link hits 940 Mb/s in iperf3, yet ping jumps from 12 ms idle to 180 ms during an upload.

- The Ethernet port is faulty because it did not hit 1,000 Mb/s
- Queueing delay builds up while the upload saturates a buffer
- Propagation delay doubled during the upload

```json
{"symptom":"Idle ping is 12 ms, upload ping is 180 ms, and gigabit iperf3 reaches 940 Mb/s.","faults":["The Ethernet port is faulty because it did not hit 1,000 Mb/s","Queueing delay builds up while the upload saturates a buffer","Propagation delay doubled during the upload"],"answer":1,"fix":"940 Mb/s is normal gigabit TCP goodput. The 168 ms jump under load is queueing delay, not a bad port or longer cable."}
```
:::

::: {.vblock data-type="reveal" data-id="l2-c6a"}
**Practice math check:** A decimal 750 MB download (6,000 Mb) takes **120 s** at 50 Mb/s and **~171.4 s** at 35 Mb/s. **2.5 GiB** equals **2,684,354,560 bytes** (~2.68 GB). A 576-byte IP packet on Ethernet carries 536 TCP payload bytes over 614 wire bytes (~87.3% efficiency).
```json
{"label":"Check practice math","hideLabel":"Hide practice math"}
```
:::

## Common mistake → Quick fix

**Mistake:** Quoting a single speed-test number as "the network's speed" without context.

**Quick fix:** Record the server, direction, duration, parallel streams, and both idle and loaded latency, then repeat the test.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l2-c8"}
- **1 byte = 8 bits**; `B` is bytes, `b` is bits.
- **1 MiB = 1,048,576 bytes** (2^20); **1 GiB ≈ 1.074 GB**.
- **1 Gb/s Ethernet TCP ceiling:** ~949 Mb/s (1,460 / 1,538 bytes), ~941 Mb/s with timestamps.
- **Throughput ceiling:** window (bits) ÷ RTT (seconds); BDP = bandwidth × RTT (RFC 6349).
- **Four delays:** serialization, propagation (fiber ~5 µs/km one way), queueing, processing.
:::
