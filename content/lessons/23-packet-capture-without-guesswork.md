---
{
  "id": 23,
  "title": "Packet capture without guesswork",
  "level": 4,
  "visual": null,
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

## Learn

Choose a capture point. Distinguish capture filters from display filters. Explain checksum offload and encrypted-payload limitations.

## Observe the relevant boundary

Packet analysis begins with a question. To investigate a missing response, capture near both sender and receiver when possible. To inspect forwarding, capture on the relevant router interfaces. A capture on the wrong interface can produce an empty file even while traffic crosses another path. A tap, mirror port and endpoint capture each have different visibility.

A capture filter determines what is stored while capturing. A display filter selects what a viewer shows from the stored file. Their syntaxes differ. For example, tcpdump uses expressions such as `tcp port 8080`; Wireshark's display syntax uses fields such as `tcp.port == 8080`. A display filter does not remove hidden packets from the file.

Capture only the required interface and scope, and use bounded duration or packet counts. Packet data can contain application content, tokens and identifying information. Course exercises use synthetic or isolated test traffic. Preserve the original capture and analyze a copy when evidence integrity matters; record tool versions and a file hash.

Host offloads can make a local capture look different from traffic on the wire. A checksum shown as unverified or incorrect near a sender can reflect offloading rather than actual corruption. Segmentation and receive coalescing can also change apparent packet sizes. Correlate the observation point before diagnosing a malformed-packet incident.

## A method card before you capture

Write five things down before you start: the question, the capture point, the capture filter, the time limit and where the file will go. Afterwards add the file's hash, the clock source and any surprises. A capture made without a question tends to become a large file nobody reads. A capture with a question usually needs only a few frames.

## Bounding a capture

tcpdump can limit itself. `-w file` writes raw packets to a file instead of printing them. `-c` stops after a number of packets. `-C` starts a new file when the current one reaches a size, `-W` limits how many files are kept, and `-G` rotates files after a number of seconds (reference S256). The capture filter language itself is documented in pcap-filter(7) (reference S257). In tshark, `-f` takes a capture filter and `-Y` a display filter, the same split as in Wireshark (reference S258). Both tools use dumpcap, Wireshark's capture engine, when they capture live (reference S259).

## Display filters that answer a question

A display filter should match the question. `tcp.port == 8080` keeps one service's conversation (reference S45). `dns.flags.rcode == 3` keeps only NXDOMAIN answers, because rcode 3 is "Name Error" (references S214, S202). Look up a field in the display filter reference before you trust it; a misspelt field shows an error rather than an empty result.

## File formats

Classic pcap files hold one link type and a simple header per packet. pcapng can hold several interfaces, comments and more metadata in one file. pcapng is described in an IETF Internet-Draft, which is still a draft and not an RFC (reference S260). Keep the original file in whatever format the tool wrote, and convert copies only.

## TLS and key logs

Encrypted traffic stays encrypted in a capture. For your own test client and your own lab server, a TLS key log file lets Wireshark decrypt the session: the client writes its session secrets to the file named by the SSLKEYLOGFILE environment variable (reference S261). RFC 9850 now documents that file format (reference S262). A key log unlocks everything in those sessions, so treat it like a password and never collect one from anyone else's device.

## Visibility pitfalls

Offloading can make a sender's own capture show bad checksums or oversized segments that never existed on the wire (reference S47). On a switched network you only see your own traffic, broadcasts and floods unless you capture at a mirror port or on the endpoints (reference S25, lesson 13).

## Capture ethics

Capture only your own devices and lab networks. Laws on intercepting communications differ between countries, and this course is not legal advice. Before you share a capture, remove real addresses, names, cookies and tokens, or share a synthetic one instead.

## Worked example

The client capture shows a SYN, and the server capture shows the same SYN plus a SYN-ACK leaving. The client never sees the SYN-ACK. This shifts the investigation toward the return path, policy or intermediate forwarding. It does not prove the application never received the request; the connection has not yet completed, and the evidence should say exactly that.

## Practice

Open `labs/data/synthetic-http.pcap`. It is explicitly generated teaching data, not a recording of a real network. Identify Ethernet, IPv4, TCP and the plain HTTP marker. Compare it with a capture you make inside the namespace lab. Use Lab 09 for the exact bounded command.

## Lab: one question, one capture

The question is: "Does the server's SYN-ACK get back to the client?" Run this as root in a disposable Linux VM, from the lab kit folder (references S256, S258).

```sh
python3 labs/netlab.py up
python3 labs/netlab.py server &
ip netns exec vn-client timeout 15 tcpdump -i eth0 -c 50 -w client.pcap 'tcp port 8080' &
ip netns exec vn-router timeout 15 tcpdump -i lan1 -c 50 -w router.pcap 'tcp port 8080' &
sleep 2
ip netns exec vn-client curl -sS http://10.20.0.10:8080/health
sleep 15
sha256sum client.pcap router.pcap
cp client.pcap client-copy.pcap
tshark -r client-copy.pcap -Y 'tcp.port == 8080'
```

Both captures stop by themselves after 15 seconds or 50 packets. Answer the question from frame numbers in the copy, and name the capture point. Then stop the server with `kill %1` and remove the lab with `python3 labs/netlab.py down`. When this lab was run for the course, each capture stopped on its own with 12 packets and 0 dropped, and the two files were the same size. The copy showed the SYN in frame 1, the SYN-ACK in frame 2 and the ACK in frame 3, so the answer was yes, and it was true at both capture points. Frames 4 to 12 are the request, the response and the close. tcpdump drops root privileges while it writes, so run the lab from a folder that other users can write to; otherwise it can fail with "Permission denied".

## On Android

To see your own phone's traffic, three routes stay within your own device. Android Studio's Network Inspector shows the network traffic of your own debuggable app (reference S264). adb is the supported link between your computer and your phone (reference S265). PCAPdroid is a third-party, open-source (GPL-3.0) app that records the phone's own traffic through Android's VPN service without root (reference S263). It is not part of this course app. Check its current licence and release before you install it, and use it only on your own phone.

## Common mistake

A retransmission label is an analyzer interpretation. Confirm sequence numbers, timing and capture completeness before treating every label as ground truth.

## Evidence to keep

A packet story supported by numbered frames and a documented capture point. Reading: S45, S46, S47. Further reading: S256, S257, S258, S259, S214, S202, S260, S261, S262, S25, S263, S264, S265.
