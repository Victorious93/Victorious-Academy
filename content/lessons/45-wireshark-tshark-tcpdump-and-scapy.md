---
{
  "id": 45,
  "title": "Wireshark TShark tcpdump and Scapy",
  "level": 8,
  "visual": null,
  "references": [
    "S45",
    "S46",
    "S91",
    "S329",
    "S330",
    "S256",
    "S266"
  ],
  "quiz": [
    {
      "question": "Does wrpcap send a constructed packet onto the network?",
      "options": [
        "Only if the address is public",
        "No, it writes a file",
        "Yes, always"
      ],
      "answer": 1,
      "explanation": "Constructing a packet file and transmitting packets are separate actions."
    },
    {
      "question": "How should a generated packet file be labeled?",
      "options": [
        "Synthetic teaching data",
        "A verified live deployment",
        "A recorded incident"
      ],
      "answer": 0,
      "explanation": "The file's origin determines which claims it can support."
    },
    {
      "question": "Which tool is suited to scripted packet-file decoding?",
      "options": [
        "TShark",
        "A cable tester alone",
        "A DHCP reservation"
      ],
      "answer": 0,
      "explanation": "TShark can analyze stored captures with display-filter expressions."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many bytes long is the global header of a classic pcap file?",
      "answer": [
        "24"
      ],
      "explanation": "Magic, version, two reserved fields, snapshot length and link type (reference S329)."
    },
    {
      "question": "The file's first four bytes are d4 c3 b2 a1. What does that tell a reader?",
      "options": [
        "The file is corrupt",
        "The fields are little-endian and timestamps are in microseconds",
        "The link type is Wi-Fi"
      ],
      "answer": 1,
      "explanation": "0xA1B2C3D4 written little-endian; the nanosecond magic is 0xA1B23C4D."
    },
    {
      "question": "Which link type number means Ethernet frames?",
      "options": [
        "0",
        "105",
        "1"
      ],
      "answer": 2,
      "explanation": "LINKTYPE_ETHERNET is 1 (reference S330)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "The frame is 56 bytes. How many bytes is the whole file?",
      "answer": [
        "96"
      ],
      "explanation": "24 + 16 + 56 = 96."
    },
    {
      "question": "tcpdump read the model file with no checksum warning. What does that prove?",
      "options": [
        "The checksums are consistent, but not that the packet ever crossed a network",
        "The packet was captured live",
        "The target replied"
      ],
      "answer": 0,
      "explanation": "A constructed packet can be perfectly formed; label it as a model."
    },
    {
      "question": "A record's captured length is smaller than its original length. What happened?",
      "options": [
        "The packet was compressed",
        "The snapshot length cut the packet short, so bytes are missing",
        "The packet was a retransmission"
      ],
      "answer": 1,
      "explanation": "Captured length counts the bytes saved; original length counts the bytes on the wire."
    }
  ]
}
---

## Learn

Choose between interactive and scripted packet analysis. Create a packet file without sending it. Keep synthetic evidence clearly labeled.

## Observe and model separately

tcpdump provides bounded command-line capture using libpcap filter expressions. Wireshark provides interactive decoding and display filters. TShark supports scripted analysis. Scapy lets you construct and inspect packet structures. Each is useful, but a generated packet file is a teaching model unless it was actually captured from a live exchange.

Keep analysis repeatable. Record the capture hash, tool version, filter and frame numbers supporting your conclusion. A display filter can hide context, so examine the surrounding conversation. Missing packets, offloads and capture loss can change what the file appears to show.

## Worked offline procedure

With Scapy installed in the Kali VM, construct a file in the working directory:

```python
from scapy.all import Ether, IP, ICMP, wrpcap
p = Ether(src="02:00:00:00:00:01",
          dst="02:00:00:00:00:02") / IP(
    src="192.0.2.1", dst="192.0.2.2") / ICMP()
wrpcap("synthetic-echo.pcap", [p])
```

This writes a packet model and sends nothing. Open it in Wireshark or use:

```bash
tshark -r synthetic-echo.pcap -Y icmp
```

Compare it with the bundled `synthetic-http.pcap`. Explain which fields were chosen by the generator and which checksums were calculated. The documentation ranges make the file clear as an example, not an instruction to contact an external host.

## What a capture file holds

A classic pcap file is a short global header followed by one record per packet. The IETF draft that documents the format describes a 24-byte header: a magic number, a version (2.4), two reserved 32-bit fields that are zero, a snapshot length, and a link type that says what kind of frame each record holds (reference S329). The magic number also tells a reader the byte order and the timestamp unit: 0xA1B2C3D4 means microseconds and 0xA1B23C4D means nanoseconds. Each packet then has a 16-byte record header with the timestamp in seconds, the fraction of a second, the captured length and the original length, followed by the captured bytes. The link type for Ethernet is 1, LINKTYPE_ETHERNET (reference S330).

The captured length can be smaller than the original length when the snapshot length cut the packet short. A file that shows a shorter captured length is telling you that bytes are missing, not that the packet was small.

## Worked example

Scapy is not installed in the environment used to check this course, so this example builds the same kind of synthetic echo request with Python's standard library. It computes the ICMP checksum the way RFC 792 describes, as the ones' complement of the ones' complement sum of the 16-bit words (reference S266), uses the same method for the IPv4 header checksum, and writes a pcap file. It sends nothing. Save it as `make_pcap.py`, and run it with an output file name, `python3 make_pcap.py model.pcap`:

```python
import struct, sys

# Build one ICMP echo request in Ethernet + IPv4, then write it as a classic pcap file.
def checksum(data):
    if len(data) % 2:
        data += b"\0"
    total = sum(struct.unpack(f"!{len(data)//2}H", data))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF

def icmp_echo(ident, seq, payload):
    head = struct.pack("!BBHHH", 8, 0, 0, ident, seq)
    csum = checksum(head + payload)
    return struct.pack("!BBHHH", 8, 0, csum, ident, seq) + payload

def ipv4(src, dst, proto, body, ttl=64):
    s = bytes(map(int, src.split(".")))
    d = bytes(map(int, dst.split(".")))
    head = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(body), 1, 0, ttl, proto, 0, s, d)
    csum = checksum(head)
    return head[:10] + struct.pack("!H", csum) + head[12:] + body

def ethernet(dst, src, ethertype, body):
    mac = lambda m: bytes.fromhex(m.replace(":", ""))
    return mac(dst) + mac(src) + struct.pack("!H", ethertype) + body

frame = ethernet("02:00:00:00:00:02", "02:00:00:00:00:01", 0x0800,
                 ipv4("10.10.0.10", "10.20.0.10", 1,
                      icmp_echo(0x1234, 1, b"victorious-lab")))

with open(sys.argv[1], "wb") as f:
    # Global header: magic, version 2.4, two reserved fields, snaplen, link type 1 (Ethernet).
    f.write(struct.pack("<IHHIIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
    # Record header: seconds, microseconds, captured length, original length.
    f.write(struct.pack("<IIII", 1700000000, 0, len(frame), len(frame)))
    f.write(frame)
print(f"wrote {len(frame)}-byte frame, file is {24 + 16 + len(frame)} bytes")
```

Its output, as run for the course with Python 3.13:

```text
wrote 56-byte frame, file is 96 bytes
```

The sizes add up: a 14-byte Ethernet header, a 20-byte IPv4 header, an 8-byte ICMP header and the 14-byte payload `victorious-lab` make 14 + 20 + 8 + 14 = 56 bytes, and the file adds 24 + 16 = 40 bytes of headers, for 96 bytes. The first 40 bytes, printed with `od -A d -t x1 -N 40 model.pcap`, are the two headers:

```text
0000000 d4 c3 b2 a1 02 00 04 00 00 00 00 00 00 00 00 00
0000016 ff ff 00 00 01 00 00 00 00 f1 53 65 00 00 00 00
0000032 38 00 00 00 38 00 00 00
0000040
```

The magic number appears as `d4 c3 b2 a1` because the writer used little-endian byte order, and a reader that sees those bytes knows to read every other field the same way. The version follows as `02 00 04 00`, and the link type is the `01 00 00 00` that ends the second line. Reading the file with tcpdump, `TZ=UTC tcpdump -r model.pcap -nn -v` (reference S256), printed:

```text
22:13:20.000000 IP (tos 0x0, ttl 64, id 1, offset 0, flags [none], proto ICMP (1), length 42)
    10.10.0.10 > 10.20.0.10: ICMP echo request, id 4660, seq 1, length 22
```

tcpdump decoded every field and printed no checksum warning. Flipping one byte of the stored IPv4 checksum and reading the file again made tcpdump print `bad cksum 99a1 (->66a1)!`: the stored value was 0x99a1 and the correct one is 0x66a1. A decoder that checks checksums can catch a damaged model, but nothing in the file says whether a packet was generated or captured. That label is yours to keep.

## Lab: capture real traffic and compare it with a fixture

Run this as root in the disposable VM from the `labkit` directory. It captures two pings at the router, prints the capture without timestamps, prints the first three packets of the bundled synthetic HTTP file, and hashes both:

```sh
python3 labs/netlab.py up
ip netns exec vn-router timeout 6 tcpdump -nni lan0 -w real.pcap -c 4 icmp 2>/dev/null &
cap=$!
sleep 1
ip netns exec vn-client ping -c 2 -W 1 10.20.0.10 >/dev/null
wait $cap
tcpdump -r real.pcap -nn 2>/dev/null | cut -c17-
tcpdump -r labs/data/synthetic-http.pcap -nn 2>/dev/null | head -3 | cut -c17-
sha256sum real.pcap labs/data/synthetic-http.pcap | cut -c1-16,65-
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed (the hashes are shortened to 16 characters, and the ping identifier and the capture's hash change on every run):

```text
IP 10.10.0.10 > 10.20.0.10: ICMP echo request, id 32081, seq 1, length 64
IP 10.20.0.10 > 10.10.0.10: ICMP echo reply, id 32081, seq 1, length 64
IP 10.10.0.10 > 10.20.0.10: ICMP echo request, id 32081, seq 2, length 64
IP 10.20.0.10 > 10.10.0.10: ICMP echo reply, id 32081, seq 2, length 64
IP 192.0.2.10.45000 > 192.0.2.20.8080: Flags [S], seq 1000, win 32768, length 0
IP 192.0.2.20.8080 > 192.0.2.10.45000: Flags [S.], seq 9000, ack 1001, win 32768, length 0
IP 192.0.2.10.45000 > 192.0.2.20.8080: Flags [.], ack 1, win 32768, length 0
22786c34e704d4f9  real.pcap
9c0b2b5f05e9c3a9  labs/data/synthetic-http.pcap
```

The capture holds four packets because two echo requests each drew a reply. The synthetic file uses 192.0.2.0/24, an address block reserved for documentation, and round sequence numbers such as 1000 and 9000, both signs that someone chose them. Hash a capture as soon as you stop it, and record the hash next to the filter and the interface.

## Practice

Complete the real namespace capture in Lab 09 and compare it with a synthetic file. Find a TCP handshake, the plain HTTP marker and the capture point's MAC addresses. State exactly which evidence came from actual lab traffic and which came from construction.

Where TShark is installed, run `tshark -r model.pcap` and `tshark -r real.pcap` and compare what it decodes with tcpdump's output. Write one sentence for each file that says whether it was captured or constructed, and how you know.


## Common mistake

A beautifully decoded packet file is not proof that the same traffic ever traversed a network. Label synthetic fixtures and observed captures differently.

## Evidence to keep

One synthetic model, one observed lab capture if available, and a comparison. Reading: S45, S46, S91. Further reading: S329, S330.
