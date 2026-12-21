---
{
  "id": 20,
  "title": "TCP UDP ports and QUIC",
  "level": 4,
  "visual": "09-tcp",
  "format": "cards",
  "hook": "Describe a transport endpoint, explain the TCP handshake, and compare UDP with QUIC.",
  "evidence": "desk-checked",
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

## Connection refused, or silence? They mean different things

**You'll learn** to describe a transport endpoint, explain the TCP handshake, and compare UDP with QUIC.

## Try it: refused or timed out?

::: {.vblock data-type="predict" data-id="l20-c2"}
**Predict:** A client's TCP connection attempt gets a reset straight away. What is most likely?

- The path drops every packet
- The host is reachable but nothing accepts on that port
- DNS returned the wrong name

```json
{"answer": 1, "why": "A reset comes from a reachable TCP stack refusing the connection. A path that drops packets gives silence and a timeout instead."}
```
:::

## Ports and connections

**Transport ports** let applications share one IP address. A connection is commonly told apart by source and destination IP, source and destination port, and protocol. A familiar server port is a convention, not proof of which software listens.

`ss -lnt` shows listening TCP sockets; `ss -tn` shows current connections. Add `-p` for the owning process.

**Takeaway:** Name all four addresses and ports before comparing connections.

## TCP: an ordered, reliable byte stream

TCP gives an ordered byte stream. Sequence numbers mark positions; acknowledgments report progress. Packet boundaries are not message boundaries, so applications frame their own messages.

**Flow control** protects the receiver; **congestion control** adapts to the path. A transport acknowledgment does not prove a transaction reached storage.

The handshake is SYN, SYN-ACK, ACK. Only those opening segments carry MSS, window scaling and timestamps (RFC 7323). The side that closes first ends in **TIME-WAIT**, so late segments are not mistaken for a new connection (RFC 9293, which replaced RFC 793).

::: {.vblock data-type="microcheck" data-id="l20-c3q"}
Order the segments of a TCP opening handshake.

```json
{"type": "order", "items": ["SYN", "SYN-ACK", "ACK"], "explanation": "The client sends SYN, the server answers SYN-ACK and the client completes the handshake with ACK."}
```
:::

## UDP and QUIC

UDP gives datagrams and port numbers, nothing more. Ordering, loss recovery and congestion control are the application's job (RFC 8085).

**QUIC** runs over UDP and adds reliable, ordered streams, several streams per connection, loss detection and congestion control. TLS 1.3 is built into its handshake. A network that blocks UDP blocks QUIC.

**Takeaway:** UDP leaves reliability to the layer above; QUIC builds it in.

::: {.vblock data-type="microcheck" data-id="l20-c5q"}
What does QUIC add on top of UDP?

- Reliable, ordered streams
- TLS 1.3 built into the handshake
- Loss detection and congestion control
- IP routing between networks

```json
{"type": "multi", "answer": [0, 1, 2], "explanation": "QUIC provides streams, integrates TLS 1.3 and does its own loss recovery and congestion control; routing is still IP's job."}
```
:::

## How a client finds HTTP/3

A client usually starts with HTTPS over TCP. The server can advertise HTTP/3 with **Alt-Svc**, or the domain can publish it in an HTTPS DNS record. **ALPN** "h3" names HTTP/3. IANA lists port 443 for https over both TCP and UDP. If UDP fails, the client falls back to TCP.

**Happy Eyeballs** tries IPv6 and IPv4 in parallel. **SYN cookies** are a usual defence against SYN floods (RFC 4987).

**Takeaway:** Allowing only TCP 443 can make HTTP/3 fall back.

## Lab: ports, states and silence

In the disposable VM lab, a client curls the server on port 8080, then 8081.

```sh
ip netns exec vn-client curl -sS -m 5 http://10.20.0.10:8081/
```

Recorded run: port 8080 printed 200, port 8081 with no listener was refused at once, and after a router drop rule the same request timed out after 5,003 ms.

::: {.vblock data-type="fault-finder" data-id="l20-c7"}
A request to port 8081 fails at once with "connection refused". Which statement fits?

- The server is unreachable
- The host answered with a reset: nothing accepts on that port
- The router dropped the packets silently

```json
{"symptom": "curl to 10.20.0.10:8081 fails immediately with connection refused.", "faults": ["The server is unreachable", "The host answered with a reset: nothing accepts on that port", "The router dropped the packets silently"], "answer": 1, "fix": "A refusal proves the host is reachable. Silence, a timeout, proves nothing about the host."}
```
:::

## Common mistake → Quick fix

**Mistake:** "UDP is always faster."

**Quick fix:** Choose by the service's needs and measured constraints, not by the protocol name.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l20-c9"}
- **Handshake:** SYN → SYN-ACK → ACK. **TIME-WAIT** protects against late segments.
- **Reset:** reachable host, refused. **Timeout:** silence, cause unknown.
- **TCP:** RFC 9293. **https:** port 443 on TCP and UDP.
- **QUIC:** streams, TLS 1.3, loss and congestion control, over UDP.
:::
