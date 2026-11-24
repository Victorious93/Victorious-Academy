---
{
  "id": 20,
  "title": "TCP UDP ports and QUIC",
  "level": 4,
  "visual": "09-tcp",
  "references": [
    "S02",
    "S37",
    "S38",
    "S39"
  ],
  "quiz": [
    {
      "question": "What does TCP provide to applications?",
      "options": [
        "A preserved message boundary per packet",
        "Guaranteed application transaction commit",
        "An ordered byte stream"
      ],
      "answer": 2,
      "explanation": "Applications need their own framing and transaction semantics above the stream."
    },
    {
      "question": "Which statement about UDP is correct?",
      "options": [
        "It can never carry reliable protocols",
        "It always outperforms TCP",
        "Applications may add reliability above it"
      ],
      "answer": 2,
      "explanation": "QUIC is one example of a transport built over UDP with additional mechanisms."
    },
    {
      "question": "What transport does HTTP/3 use?",
      "options": [
        "QUIC over UDP",
        "Only raw Ethernet",
        "TCP without TLS"
      ],
      "answer": 0,
      "explanation": "HTTP/3 maps HTTP semantics onto QUIC."
    }
  ]
}
---

## Learn

Describe a transport endpoint. Explain a TCP handshake, acknowledgments and retransmission. Compare UDP with an application that adds reliability above it.

## Connect processes across networks

IP identifies routed endpoints, while transport ports help applications share an address. A connection is commonly distinguished by source and destination IP, source and destination port and transport protocol. An ephemeral client port is a local choice; a familiar server port is a convention, not proof of which software is listening.

TCP provides an ordered byte stream with reliability mechanisms. A typical opening handshake uses SYN, SYN-ACK and ACK. Sequence numbers identify positions in the stream, and acknowledgments communicate received progress. Retransmission and reordering mean packet boundaries do not equal application-message boundaries. Applications must frame their own messages, for example with lengths or delimiters.

Flow control protects a receiver from being overwhelmed by a sender. Congestion control adapts to conditions along the path. These mechanisms answer different questions. Loss, RTT, receive buffers and congestion algorithms all influence throughput. An acknowledgment from the transport is not proof that a transaction was committed to application storage.

UDP sends datagrams without providing TCP's ordered stream and retransmission behavior. Applications can add their own timing, reliability or congestion mechanisms. QUIC is a secure transport built over UDP and supports multiple streams. HTTP/3 uses QUIC. Therefore, permitting only TCP 443 can affect clients that try HTTP/3, depending on application fallback and policy.

## Worked example

The practice client uses source TCP port 45000 to reach 10.20.0.10:8080. A second connection can use source port 45001. A captured SYN followed by a reset often indicates a reachable TCP stack with no accepting listener or an explicit rejection; repeated SYNs without responses have several possible causes. Compare the receiving host's capture and socket state before deciding.

## Practice

Open the supplied synthetic handshake capture and identify the three opening packets. Read `ss -lnt` inside the server namespace after starting the HTTP service. Explain what that socket listing proves and what it does not. Complete Lab 09's capture exercise.

## Common mistake

"UDP is always faster" ignores application behavior, congestion and reliability requirements. Select a protocol based on the service's semantics and measured constraints.

## Evidence to keep

A labeled transport tuple and handshake timeline. Reading: S02, S37, S38, S39.
