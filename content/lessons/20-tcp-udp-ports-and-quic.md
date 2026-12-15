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
    "S39",
    "S217",
    "S218",
    "S219",
    "S220",
    "S221",
    "S222",
    "S223",
    "S224",
    "S225",
    "S226",
    "S227",
    "S228",
    "S273",
    "S175",
    "S213"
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
    },
    {
      "question": "A client's TCP connection attempt gets a reset straight away. What is the most likely explanation?",
      "options": [
        "The path drops every packet",
        "The host is reachable but nothing accepts connections on that port",
        "DNS returned the wrong name"
      ],
      "answer": 1,
      "explanation": "A reset comes from a reachable TCP stack refusing the connection; a path that drops packets gives silence and a timeout instead (reference S02)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Which port does IANA list for https over both TCP and UDP?",
      "answer": [
        "443"
      ],
      "explanation": "The IANA registry lists https on port 443 for both tcp and udp, which HTTP/3 over QUIC uses (reference S226)."
    },
    {
      "question": "Which RFC replaced RFC 793 as the TCP specification?",
      "options": [
        "RFC 768",
        "RFC 9000",
        "RFC 9293"
      ],
      "answer": 2,
      "explanation": "RFC 9293 obsoletes RFC 793 (reference S02); RFC 768 is UDP and RFC 9000 is QUIC."
    },
    {
      "question": "Which TCP state keeps a closed connection's identity for a while so that late segments are not mistaken for a new connection?",
      "options": [
        "TIME-WAIT",
        "SYN-SENT",
        "LISTEN"
      ],
      "answer": 0,
      "explanation": "The side that closes first waits in TIME-WAIT before the same addresses and ports can be reused safely (reference S02)."
    },
    {
      "type": "multi",
      "question": "What does QUIC add on top of UDP?",
      "options": [
        "Reliable, ordered streams",
        "TLS 1.3 built into the handshake",
        "Loss detection and congestion control",
        "IP routing between networks"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "QUIC provides streams, integrates TLS 1.3 and does its own loss recovery and congestion control; routing is still IP's job (references S38, S222, S223)."
    },
    {
      "type": "order",
      "question": "Order the segments of a TCP opening handshake.",
      "items": [
        "SYN",
        "SYN-ACK",
        "ACK"
      ],
      "explanation": "The client sends SYN, the server answers SYN-ACK and the client completes the handshake with ACK (reference S02)."
    },
    {
      "question": "A firewall allows only TCP port 443. What happens when a browser tries HTTP/3?",
      "options": [
        "The HTTP/3 attempt fails and the browser falls back to HTTPS over TCP",
        "HTTP/3 switches to TCP port 443 by itself",
        "The page loads over plain HTTP"
      ],
      "answer": 0,
      "explanation": "HTTP/3 needs QUIC over UDP; when UDP is blocked the client uses HTTP/2 or HTTP/1.1 over TCP instead (references S39, S226)."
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

## The socket table

Every connection lives in a socket table on each end. A server has a listening socket that waits for new connections, and every accepted connection gets its own established socket, named by its four addresses and ports. `ss` reads that table on Linux. `-t` selects TCP, `-l` shows only listening sockets, `-n` prints numbers instead of names, `-p` shows the owning process and `-i` adds internal TCP details such as the measured round-trip time (reference S217). `ss -lnt` answers "is anything listening, and on which address?" and `ss -tn` answers "which conversations exist right now?".

## TCP states from open to close

RFC 9293, which replaced RFC 793, names the states a connection passes through (reference S02). The side that opens goes from SYN-SENT to ESTABLISHED. The side that accepts goes from LISTEN through SYN-RECEIVED to ESTABLISHED. On close, the side that sends the first FIN moves through FIN-WAIT states and ends in TIME-WAIT, while the other side passes through CLOSE-WAIT and LAST-ACK. TIME-WAIT holds the old connection's identity for a while so that late segments cannot be mistaken for a new connection with the same addresses and ports. A reset (RST) ends a connection at once and is how a host says "nothing here accepts that" or "this connection is broken".

## Options on the SYN

The opening segments carry options both ends agree on. The maximum segment size (MSS) says how much data fits in one segment. Window scaling lets the receive window grow beyond 64 KiB, and timestamps help measure round-trip time; both are in RFC 7323 (reference S218). These options are only exchanged on the SYN and SYN-ACK, so a capture that starts mid-connection cannot show them.

## Why throughput ramps up

A new connection does not start at full speed. Slow start grows the congestion window quickly until loss or a threshold, then congestion avoidance grows it slowly (reference S219). CUBIC is one widely used congestion control algorithm, published as RFC 9438 (reference S273). When an acknowledgment does not arrive in time, the retransmission timer fires; RFC 6298 defines how TCP computes it from measured round-trip times (reference S220). Loss, round-trip time and receive buffers together limit throughput; lesson 28 measures it.

## What UDP leaves to the application

UDP gives you datagrams and port numbers and nothing more (reference S37). Ordering, loss recovery and congestion control are the application's job. RFC 8085 tells application designers what they must handle when they choose UDP, including congestion control and message sizes (reference S221).

## QUIC in brief

QUIC runs over UDP and adds what applications usually build themselves: reliable, ordered streams, several streams in one connection, loss detection and congestion control (references S38, S223). Its handshake uses TLS 1.3 inside QUIC, so the transport itself is encrypted (reference S222). Because it lives in UDP, a network that blocks UDP blocks QUIC.

## How a client finds HTTP/3

A client usually starts with HTTPS over TCP. The server can advertise HTTP/3 with an Alt-Svc header (reference S224), or the domain can publish it in an HTTPS DNS record, as lesson 19 showed (reference S213). Both sides then agree on the protocol with ALPN, where "h3" names HTTP/3 (references S225, S39). IANA lists port 443 for https over both TCP and UDP (reference S226). If the UDP attempt fails, the client falls back to TCP.

## Racing and defending

Happy Eyeballs has a client try IPv6 and IPv4 connections in parallel and keep whichever works first, so one broken address family does not cost the user a long timeout (reference S227). On the server side, a SYN flood fills the table of half-open connections; RFC 4987 describes the usual defences, such as SYN cookies (reference S228).

## Worked example

The practice client uses source TCP port 45000 to reach 10.20.0.10:8080. A second connection can use source port 45001. A captured SYN followed by a reset often indicates a reachable TCP stack with no accepting listener or an explicit rejection; repeated SYNs without responses have several possible causes. Compare the receiving host's capture and socket state before deciding.

## Practice

Open the supplied synthetic handshake capture and identify the three opening packets. Read `ss -lnt` inside the server namespace after starting the HTTP service. Explain what that socket listing proves and what it does not. Complete Lab 09's capture exercise.

## Lab: ports, states and silence

Run this as root in a disposable Linux VM, from the lab kit folder, with the routed lab (references S175, S217).

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 -m http.server 8080 --bind 10.20.0.10 &
sleep 1
ip netns exec vn-server ss -lnt
ip netns exec vn-client curl -sS -o /dev/null -w '%{http_code}\n' http://10.20.0.10:8080/
ip netns exec vn-client curl -sS -m 5 http://10.20.0.10:8081/
ip netns exec vn-router nft add table ip vnlab20
ip netns exec vn-router nft 'add chain ip vnlab20 guard { type filter hook forward priority filter; }'
ip netns exec vn-router nft add rule ip vnlab20 guard tcp dport 8081 drop
ip netns exec vn-client curl -sS -m 5 http://10.20.0.10:8081/
kill %1
python3 labs/netlab.py down
```

The first curl gets a status code from the listener. The second reaches a port with no listener and fails at once with "connection refused": the server's TCP answered with a reset. After the router drops that port, the same request waits until curl gives up after five seconds: silence. A refusal proves the host is reachable; silence proves nothing about the host. When this lab was run for the course, `ss -lnt` showed `LISTEN` on `10.20.0.10:8080`, the first curl printed 200, the request to port 8081 failed immediately with "Failed to connect ... Could not connect to server" (a refusal), and after the drop rule the same request timed out after 5,003 ms. Note that the web server lists the folder you started it from; run the lab from the lab kit folder only.

`guard` is just a chain name. Some obvious names, such as `fwd`, are nft keywords and give a syntax error.

## Common mistake

"UDP is always faster" ignores application behavior, congestion and reliability requirements. Select a protocol based on the service's semantics and measured constraints.

## Evidence to keep

A labeled transport tuple and handshake timeline. Reading: S02, S37, S38, S39. Further reading: S217, S218, S219, S220, S221, S222, S223, S224, S225, S226, S227, S228, S273, S175.
