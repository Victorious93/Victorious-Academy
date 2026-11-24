---
{
  "id": 45,
  "title": "Wireshark TShark tcpdump and Scapy",
  "level": 8,
  "visual": null,
  "references": [
    "S45",
    "S46",
    "S91"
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

## Practice

Complete the real namespace capture in Lab 09 and compare it with a synthetic file. Find a TCP handshake, the plain HTTP marker and the capture point's MAC addresses. State exactly which evidence came from actual lab traffic and which came from construction.

## Common mistake

A beautifully decoded packet file is not proof that the same traffic ever traversed a network. Label synthetic fixtures and observed captures differently.

## Evidence to keep

One synthetic model, one observed lab capture if available, and a comparison. Reading: S45, S46, S91.
