---
{
  "id": 23,
  "title": "Packet capture without guesswork",
  "level": 4,
  "visual": null,
  "format": "cards",
  "hook": "Choose a capture point, and distinguish capture filters from display filters.",
  "evidence": "desk-checked",
  "references": [
    "S45",
    "S46",
    "S47",
    "S256",
    "S257",
    "S258",
    "S259",
    "S214",
    "S202",
    "S260",
    "S261",
    "S262",
    "S25",
    "S263",
    "S264",
    "S265"
  ],
  "quiz": [
    {
      "question": "Which is a Wireshark display filter?",
      "options": [
        "tcp port 8080",
        "ip route 8080",
        "tcp.port == 8080"
      ],
      "answer": 2,
      "explanation": "Wireshark display fields use a different syntax from libpcap capture filters."
    },
    {
      "question": "Why can a sender capture show misleading checksum warnings?",
      "options": [
        "The DNS server changes every packet",
        "Checksum offload may occur after capture",
        "All checksums are fake"
      ],
      "answer": 1,
      "explanation": "The capture point can precede final NIC checksum processing."
    },
    {
      "question": "What should accompany a capture conclusion?",
      "options": [
        "Capture point, filter, time and supporting frames",
        "Only a screenshot title",
        "Only the file extension"
      ],
      "answer": 0,
      "explanation": "Evidence needs context and sufficient detail for another person to inspect it."
    },
    {
      "question": "Which tcpdump option writes packets to a file?",
      "options": [
        "-c",
        "-w",
        "-G"
      ],
      "answer": 1,
      "explanation": "-w writes raw packets to a file; -c stops after a packet count and -G rotates files by time (reference S256)."
    },
    {
      "question": "In tshark, which option takes a display filter?",
      "options": [
        "-f",
        "-w",
        "-Y"
      ],
      "answer": 2,
      "explanation": "-Y is the display filter and -f the capture filter (reference S258)."
    },
    {
      "question": "Which Wireshark display filter shows only NXDOMAIN answers?",
      "options": [
        "dns.flags.rcode == 3",
        "dns.flags.rcode == 2",
        "tcp.port == 53"
      ],
      "answer": 0,
      "explanation": "dns.flags.rcode holds the response code, and rcode 3 is Name Error (NXDOMAIN); 2 is Server failure (references S214, S202)."
    },
    {
      "type": "multi",
      "question": "What should a capture conclusion state?",
      "options": [
        "The capture point",
        "The filter used",
        "The capture time",
        "The frame numbers that support it"
      ],
      "answer": [
        0,
        1,
        2,
        3
      ],
      "explanation": "A conclusion is only checkable if it names where, how and when the capture was made and which frames show the claim."
    },
    {
      "question": "Is pcapng defined by an RFC today?",
      "options": [
        "No, it is described in an IETF Internet-Draft",
        "Yes, it is RFC 9850",
        "Yes, it is RFC 1035"
      ],
      "answer": 0,
      "explanation": "pcapng is still an Internet-Draft (reference S260). RFC 9850 is the SSLKEYLOGFILE format and RFC 1035 is DNS."
    },
    {
      "question": "Which file lets Wireshark decrypt TLS traffic from your own test client?",
      "options": [
        "The server's public certificate",
        "A TLS key log file written through SSLKEYLOGFILE",
        "The pcapng header"
      ],
      "answer": 1,
      "explanation": "A key log holds the session secrets; a public certificate cannot decrypt anything (references S261, S262)."
    },
    {
      "type": "order",
      "question": "Order the steps of an evidence-grade capture.",
      "items": [
        "Write the question and choose the capture point",
        "Capture with a filter and a limit",
        "Hash the original file",
        "Analyse a copy"
      ],
      "explanation": "Decide what you need before capturing, bound the capture, fix the original with a hash and work on a copy (references S256, S45)."
    }
  ]
}
---

## The capture is empty, but the traffic flowed. Where did you look?

**You'll learn** to choose a capture point, tell capture filters from display filters, and explain offload and encryption limits.

## Try it: capture filter or display filter?

::: {.vblock data-type="predict" data-id="l23-c2"}
**Predict:** Which of these is a Wireshark display filter?

- tcp port 8080
- ip route 8080
- tcp.port == 8080

```json
{"answer": 2, "why": "Wireshark display fields use a different syntax from libpcap capture filters. tcpdump uses expressions such as tcp port 8080."}
```
:::

## Start with a question and a capture point

For a missing response, capture near both sender and receiver when possible. A capture on the wrong interface can be empty while traffic crosses another path.

Write down first: the question, capture point, capture filter, time limit and file location. Afterwards add the file's hash.

**Takeaway:** A capture with a question usually needs only a few frames.

## Two kinds of filter

A **capture filter** decides what is stored. A **display filter** selects what is shown from the stored file and never removes packets from it.

| Tool | Capture filter | Display filter |
|---|---|---|
| tcpdump | `tcp port 8080` | not its job |
| Wireshark | libpcap syntax | `tcp.port == 8080` |
| tshark | `-f` | `-Y` |

`dns.flags.rcode == 3` shows only NXDOMAIN answers.

::: {.vblock data-type="microcheck" data-id="l23-c3q"}
In tshark, which option takes a display filter?

- -f
- -w
- -Y

```json
{"answer": 2, "explanation": "-Y is the display filter and -f the capture filter."}
```
:::

## Bound the capture, keep the evidence

- `-w file` writes raw packets to a file; `-c` stops after a packet count.
- `-C` and `-W` split and limit files by size; `-G` rotates by seconds.

Classic **pcap** holds one link type; **pcapng** holds more metadata and is an IETF Internet-Draft, not an RFC. Hash the original and analyse a copy.

For your own test client, a TLS key log written through **SSLKEYLOGFILE** lets Wireshark decrypt the session (format in RFC 9850). Treat it like a password.

::: {.vblock data-type="microcheck" data-id="l23-c5q"}
Order the steps of an evidence-grade capture.

```json
{"type": "order", "items": ["Write the question and choose the capture point", "Capture with a filter and a limit", "Hash the original file", "Analyse a copy"], "explanation": "Decide what you need before capturing, bound the capture, fix the original with a hash and work on a copy."}
```
:::

## Why a capture can mislead

Offloads can make a local capture differ from the wire: a bad checksum near a sender can be offloading, not corruption, and apparent packet sizes can change.

On a switched network you see only your own traffic, broadcasts and floods unless you use a mirror port or the endpoints (lesson 13).

**Takeaway:** Correlate the observation point before diagnosing a malformed packet.

## Lab: one question, one capture

The question: "Does the server's SYN-ACK get back to the client?" Capture on the client and the router with `tcpdump ... -c 50 -w` and `'tcp port 8080'`, then read a copy:

```sh
tshark -r client-copy.pcap -Y 'tcp.port == 8080'
```

Recorded run: 12 packets and 0 dropped in each file. The copy showed the SYN in frame 1, the SYN-ACK in frame 2 and the ACK in frame 3, so yes, at both capture points.

**Ethics and Android:** capture only your own devices and labs. On your own phone, Network Inspector, adb or PCAPdroid (third-party) can show its traffic.

## Common mistake → Quick fix

**Mistake:** Treating every retransmission label as ground truth.

**Quick fix:** Confirm sequence numbers, timing and capture completeness first.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l23-c9"}
- **Capture filter** stores; **display filter** shows. `tcp port 8080` vs `tcp.port == 8080`.
- **tcpdump:** `-w` write, `-c` count, `-G` rotate. **tshark:** `-f` capture, `-Y` display.
- **Conclusion:** capture point, filter, time and supporting frames.
- **pcapng:** an Internet-Draft, not an RFC.
- **Bad checksum near a sender:** suspect offload.
:::
