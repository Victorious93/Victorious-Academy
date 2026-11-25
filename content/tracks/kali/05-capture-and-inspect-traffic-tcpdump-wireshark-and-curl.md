---
{
  "id": 5,
  "title": "Capture and inspect traffic: tcpdump, Wireshark and curl",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is the difference between a capture filter and a display filter?",
      "options": [
        "Capture filters limit what is recorded; display filters limit what you see of a recording",
        "They are identical",
        "Display filters are only for Linux"
      ],
      "answer": 0,
      "explanation": "Capture filters apply during recording and cannot be undone. Display filters are applied to recorded data."
    },
    {
      "question": "Which command writes DNS packets to a file?",
      "options": [
        "cat lab.pcap",
        "sudo tcpdump -i eth0 -w lab.pcap port 53",
        "ping -w"
      ],
      "answer": 1,
      "explanation": "-w writes raw packets; the BPF expression port 53 selects DNS."
    },
    {
      "question": "What can you normally see of an HTTPS conversation in a capture?",
      "options": [
        "All page content in plain text",
        "Nothing at all",
        "The handshake, timing and sizes, but not the content"
      ],
      "answer": 2,
      "explanation": "TLS encrypts application data but not all handshake metadata."
    },
    {
      "question": "Why treat capture files as sensitive?",
      "options": [
        "They may contain credentials and personal data",
        "They are always huge",
        "They contain viruses"
      ],
      "answer": 0,
      "explanation": "Plain-text protocols leak secrets and captures preserve them."
    },
    {
      "question": "What does Follow TCP Stream do in Wireshark?",
      "options": [
        "Blocks a connection",
        "Reassembles one TCP conversation into readable order",
        "Encrypts a stream"
      ],
      "answer": 1,
      "explanation": "It reconstructs both directions of the byte stream for easier reading."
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

## Practice

1. Capture one ping and identify the ICMP echo request and reply.
2. Capture a DNS lookup with `dig` and find the query and the answer.
3. Write one capture filter and one display filter that both select "web traffic to my target" and explain why they differ.

## Common mistake

Capturing everything and then drowning. Decide the question first, filter at capture time, and keep captures short and labelled with date, interface and purpose.
