---
{
  "id": 23,
  "title": "Packet capture without guesswork",
  "level": 4,
  "visual": null,
  "references": [
    "S45",
    "S46",
    "S47"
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
    }
  ]
}
---

## Learn

Choose a capture point. Distinguish capture filters from display filters. Explain checksum offload and encrypted-payload limitations.

## Observe the relevant boundary

Packet analysis begins with a question. To investigate a missing response, capture near both sender and receiver when possible. To inspect forwarding, capture on the relevant router interfaces. A capture on the wrong interface can produce an empty file even while traffic crosses another path. A tap, mirror port and endpoint capture each have different visibility.

A capture filter determines what is stored while capturing. A display filter selects what a viewer shows from the stored file. Their syntaxes differ. For example, tcpdump uses expressions such as `tcp port 8080`; Wireshark's display syntax uses fields such as `tcp.port == 8080`. A display filter does not remove hidden packets from the file.

Capture only the required interface and scope, and use bounded duration or packet counts. Packet data can contain application content, tokens and identifying information. Course exercises use synthetic or isolated test traffic. Preserve the original capture and analyze a copy when evidence integrity matters; record tool versions and a file hash.

Host offloads can make a local capture look different from traffic on the wire. A checksum shown as unverified or incorrect near a sender can reflect offloading rather than actual corruption. Segmentation and receive coalescing can also change apparent packet sizes. Correlate the observation point before diagnosing a malformed-packet incident.

## Worked example

The client capture shows a SYN, and the server capture shows the same SYN plus a SYN-ACK leaving. The client never sees the SYN-ACK. This shifts the investigation toward the return path, policy or intermediate forwarding. It does not prove the application never received the request; the connection has not yet completed, and the evidence should say exactly that.

## Practice

Open `labs/data/synthetic-http.pcap`. It is explicitly generated teaching data, not a recording of a real network. Identify Ethernet, IPv4, TCP and the plain HTTP marker. Compare it with a capture you make inside the namespace lab. Use Lab 09 for the exact bounded command.

## Common mistake

A retransmission label is an analyzer interpretation. Confirm sequence numbers, timing and capture completeness before treating every label as ground truth.

## Evidence to keep

A packet story supported by numbered frames and a documented capture point. Reading: S45, S46, S47.
