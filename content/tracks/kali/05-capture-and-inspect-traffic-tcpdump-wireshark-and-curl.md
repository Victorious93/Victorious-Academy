---
{
  "id": 5,
  "title": "Capture and inspect traffic: tcpdump, Wireshark and curl",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is the difference between a capture filter and a display filter?",
      "options": [
        "They are identical",
        "Display filters are only for Linux",
        "Capture filters limit what is recorded; display filters limit what you see of a recording"
      ],
      "answer": 2,
      "explanation": "Capture filters apply during recording and cannot be undone. Display filters are applied to recorded data."
    },
    {
      "question": "Which command writes DNS packets to a file?",
      "options": [
        "sudo tcpdump -i eth0 -w lab.pcap port 53",
        "cat lab.pcap",
        "ping -w"
      ],
      "answer": 0,
      "explanation": "-w writes raw packets; the BPF expression port 53 selects DNS."
    },
    {
      "question": "What can you normally see of an HTTPS conversation in a capture?",
      "options": [
        "All page content in plain text",
        "The handshake, timing and sizes, but not the content",
        "Nothing at all"
      ],
      "answer": 1,
      "explanation": "TLS encrypts application data but not all handshake metadata."
    },
    {
      "question": "Why treat capture files as sensitive?",
      "options": [
        "They are always huge",
        "They contain viruses",
        "They may contain credentials and personal data"
      ],
      "answer": 2,
      "explanation": "Plain-text protocols leak secrets and captures preserve them."
    },
    {
      "question": "What does Follow TCP Stream do in Wireshark?",
      "options": [
        "Reassembles one TCP conversation into readable order",
        "Blocks a connection",
        "Encrypts a stream"
      ],
      "answer": 0,
      "explanation": "It reconstructs both directions of the byte stream for easier reading."
    },
    {
      "question": "What does SSLKEYLOGFILE allow in Wireshark?",
      "options": [
        "Breaking anyone's HTTPS",
        "Decrypting TLS traffic from your own browser session",
        "Speeding up captures"
      ],
      "answer": 1,
      "explanation": "It exports session secrets for traffic you generate yourself."
    },
    {
      "question": "What is the purpose of a capture ring buffer?",
      "options": [
        "To encrypt packets",
        "To filter DNS",
        "To keep a fixed number of files so the disk does not fill"
      ],
      "answer": 2,
      "explanation": "Old files are overwritten as new ones are written."
    }
  ]
}
---

## In plain words

A packet capture is a security camera for a network cable. It records what really passed by, so you stop arguing about what should have happened.

## Learn

Packet capture is the microscope of networking: it shows what really crossed the wire, not what a log says should have. You capture with a **filter** so you collect only what you need, then analyse it. The most important distinction is between a **capture filter** (applied while recording, written in BPF syntax like `tcp port 80`) and a **display filter** (applied to a recording in Wireshark, like `http.request` or `dns`). Capture filters cannot be changed after the fact; display filters can.

On the command line, `tcpdump` records and prints. Examples: `sudo tcpdump -i eth0 -nn host 192.168.56.101` shows traffic to or from one host without resolving names, and `sudo tcpdump -i eth0 -w lab.pcap port 53` writes DNS traffic to a file for Wireshark. Wireshark's **Follow TCP Stream** reconstructs a conversation, and **Statistics > Conversations** shows who talked to whom.

Encryption changes what you can learn. Plain HTTP shows requests and responses. HTTPS shows the TLS handshake, server name (often), sizes and timing, but not the content. That is the correct outcome, not a limitation to defeat. Capture only on networks you own or are authorized to monitor, and treat captures as sensitive data because they can contain credentials.

## Worked example

Start a capture on the lab interface, then from Kali run `curl -v http://192.168.56.101/`. In Wireshark apply `http`. Find the GET request, the status code and the `Server` header. Then run `curl -v https://example.org/` and compare: the application data is not visible, but the DNS lookup and TLS handshake are. For the protocols involved, see [capture without guesswork](#lesson/23).

## Going deeper: smarter captures and decrypting your own traffic

For long captures use a **ring buffer** so the disk does not fill: `tcpdump -i eth0 -w cap -C 100 -W 10` keeps ten files of about 100 MB each, overwriting the oldest. Turn off name resolution (`-nn`) so capturing does not generate extra DNS traffic. In `tshark`, extract fields without opening the GUI: `tshark -r lab.pcap -Y "http.request" -T fields -e ip.src -e http.host -e http.request.uri`.

To study HTTPS *you generate yourself*, set the `SSLKEYLOGFILE` environment variable before starting a browser; it writes the session secrets to a file, and Wireshark (Preferences, Protocols, TLS, pre-master-secret log) can then decrypt that browser's traffic in your capture. This shows exactly how TLS works without breaking encryption on anyone else's connections. Never apply it to traffic that belongs to other people. Finally, record the **capture point** (which interface, which side of a firewall) in your notes, because the same packet looks different before and after address translation.

## Practice

1. Capture one ping and identify the ICMP echo request and reply.
2. Capture a DNS lookup with `dig` and find the query and the answer.
3. Write one capture filter and one display filter that both select "web traffic to my target" and explain why they differ.

## Common mistake

Capturing everything and then drowning. Decide the question first, filter at capture time, and keep captures short and labelled with date, interface and purpose.
