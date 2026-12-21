---
{
  "id": 24,
  "title": "Troubleshoot from symptom to explanation",
  "level": 4,
  "visual": "10-troubleshooting",
  "format": "cards",
  "hook": "Build a diagnostic sequence for a real service, and write a conclusion that matches the tests.",
  "evidence": "desk-checked",
  "references": [
    "S09",
    "S20",
    "S45",
    "S07",
    "S24",
    "S55",
    "S56",
    "S216",
    "S217",
    "S241",
    "S265",
    "S266",
    "S267",
    "S268",
    "S269",
    "S270",
    "S271",
    "S272",
    "S200"
  ],
  "quiz": [
    {
      "question": "What does successful ping prove?",
      "options": [
        "The web application is healthy",
        "The tested ICMP echo exchange worked",
        "Every packet size will work"
      ],
      "answer": 1,
      "explanation": "Ping tests a specific protocol and size, not every application requirement."
    },
    {
      "question": "An intermediate traceroute hop is silent but later hops reply. What follows?",
      "options": [
        "All traffic stops there",
        "That hop may be forwarding without answering probes",
        "The final server is imaginary"
      ],
      "answer": 1,
      "explanation": "Probe responses and transit forwarding are separate behaviors."
    },
    {
      "question": "A service works on loopback only. What should you inspect for remote failure?",
      "options": [
        "Only the browser color theme",
        "Only the ISP contract",
        "The listener bind address"
      ],
      "answer": 2,
      "explanation": "A loopback-only listener is not the same as listening on the lab-facing interface."
    },
    {
      "question": "What does ping -M do -s 1472 test on an Ethernet path?",
      "options": [
        "Whether DNS resolves the host",
        "Whether a 1,500-byte IPv4 packet passes without fragmentation",
        "Whether TCP port 1472 is open"
      ],
      "answer": 1,
      "explanation": "-M do sets Don't Fragment and -s 1472 sets the payload; 1,472 + 8 (ICMP) + 20 (IPv4) = 1,500 bytes (reference S270)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What ICMP echo payload size, in bytes, makes exactly a 1,500-byte IPv4 packet?",
      "answer": [
        "1472"
      ],
      "explanation": "1,500 − 20 bytes of IPv4 header − 8 bytes of ICMP header = 1,472 (references S266, S270)."
    },
    {
      "question": "Why is ICMP Source Quench not part of troubleshooting today?",
      "options": [
        "It only exists in IPv6",
        "It is deprecated by RFC 6633",
        "It is encrypted"
      ],
      "answer": 1,
      "explanation": "RFC 6633 deprecates Source Quench, so senders and routers should not use it (reference S267)."
    },
    {
      "question": "Which command shows the address a TCP service is listening on and which process owns it?",
      "options": [
        "ss -lntp",
        "ip route get",
        "ping -M do"
      ],
      "answer": 0,
      "explanation": "ss -l shows listening sockets, -n numbers, -t TCP and -p the owning process (reference S217)."
    },
    {
      "question": "Which Android NetworkCapabilities flag says the system found working internet connectivity on a network when it last checked?",
      "options": [
        "NET_CAPABILITY_CAPTIVE_PORTAL",
        "NET_CAPABILITY_VALIDATED",
        "NET_CAPABILITY_NOT_METERED"
      ],
      "answer": 1,
      "explanation": "NET_CAPABILITY_VALIDATED marks a network where connectivity was validated; CAPTIVE_PORTAL marks one that needs a sign-in (reference S200)."
    },
    {
      "type": "multi",
      "question": "A service works on the server but not from a client. Which are valid evidence that the remote network is not the problem?",
      "options": [
        "A local request on the server succeeds and ss shows it bound to 127.0.0.1 only",
        "After rebinding to the lab address, the client's request succeeds",
        "A traceroute hop shows * * *"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "The bind address explains the failure and the retest confirms it; a silent traceroute hop proves nothing on its own (references S217, S271)."
    },
    {
      "type": "order",
      "question": "Order the stages that curl's timing variables measure.",
      "items": [
        "time_namelookup",
        "time_connect",
        "time_appconnect",
        "time_starttransfer"
      ],
      "explanation": "curl reports cumulative times to the end of DNS, TCP connect, TLS, and the first response byte, in that order (reference S241)."
    }
  ]
}
---

## "It doesn't work." Where do you start?

**You'll learn** to build a diagnostic sequence, see when ping and traceroute give incomplete evidence, and write a conclusion that matches the tests.

## Try it: the ping that proves less than you think

::: {.vblock data-type="predict" data-id="l24-c2"}
**Predict:** A ping to a web server succeeds. What does that prove?

- The web application is healthy
- The tested ICMP echo exchange worked
- Every packet size will work

```json
{"answer": 1, "why": "Ping tests a specific protocol and size. A small ping can succeed alongside MTU problems, blocked TCP ports or an unhealthy application."}
```
:::

## Test the user's task, step by step

Reproduce the exact failing action and record source, destination, name, protocol, port and time. Then work outward from the earliest stage that fails.

::: {.vblock data-type="steps" data-id="l24-c3"}
1. Does the exact failing action fail for you too?
2. Does a local request on the server work?
3. What address is the service bound to?
4. Does the host firewall allow the port?
5. Which route will the client use?
6. Which resolver answered?
7. Does TLS succeed?
8. Is the content right?

```json
{"steps": [
  {"title": "1. Reproduce", "detail": "Does the exact failing action fail for you too?", "fail": "If not, compare the two clients."},
  {"title": "2. Local request", "detail": "Does a local request on the server work?", "fail": "If not, it is the service."},
  {"title": "3. Bind address", "detail": "ss -lntp shows listening TCP sockets, their local address and the owning process.", "fail": "A service bound only to 127.0.0.1 cannot be reached remotely."},
  {"title": "4. Host firewall", "detail": "Does the host firewall allow the port?"},
  {"title": "5. Route", "detail": "ip route get <address> shows the route and source address without sending anything."},
  {"title": "6. Resolver", "detail": "Which resolver answered, and what did it say? (lesson 19)"},
  {"title": "7. TLS", "detail": "Right name, trusted chain and correct clock? (lesson 21)"},
  {"title": "8. Content", "detail": "Does the application return the expected content?"}
]}
```
:::

## What ping and traceroute can tell you

A host can reject echo while serving HTTPS, and a failed ping can be rate limiting or filtering. Routers may limit ICMP errors. Source Quench is deprecated by RFC 6633.

**traceroute** lists routers that answer hop-limited probes; **mtr** repeats this with loss per hop. Asterisks at an intermediate hop do not prove traffic stops there, especially if later hops reply.

::: {.vblock data-type="microcheck" data-id="l24-c4q"}
An intermediate traceroute hop is silent but later hops reply. What follows?

- All traffic stops there
- That hop may be forwarding without answering probes
- The final server is imaginary

```json
{"answer": 1, "explanation": "Probe responses and transit forwarding are separate behaviors."}
```
:::

## MTU black holes and slow stages

If "packet too big" errors are dropped, small packets work and large ones vanish. `ping -M do -s 1472 <host>` sends Don't Fragment with 1,472 bytes of payload: with 8 bytes of ICMP and 20 of IPv4, exactly 1,500 bytes.

For slowness, `curl -w` times the stages: `time_namelookup` (DNS), `time_connect` (TCP), `time_appconnect` (TLS) and `time_starttransfer` (first byte). Investigate where the time jumps.

::: {.vblock data-type="microcheck" data-id="l24-c5q"}
What ICMP echo payload size, in bytes, makes exactly a 1,500-byte IPv4 packet?

```json
{"type": "typed", "numeric": true, "answer": ["1472"], "explanation": "1,500 − 20 bytes of IPv4 header − 8 bytes of ICMP header = 1,472."}
```
:::

## Lab: three faults, one report

```sh
ip netns exec vn-server ss -lntp
ip netns exec vn-client ping -c 1 -M do -s 1472 10.20.0.10
```

Recorded run: bound to 127.0.0.1, the client was refused and `ss -lntp` showed `127.0.0.1:8080`; rebinding fixed it. With the router link at MTU 1,400, the 1,472-byte probe failed with "Frag needed and DF set (mtu = 1400)" and 1,372 bytes passed.

::: {.vblock data-type="fault-finder" data-id="l24-c7"}
The service answers on the server, but the client is refused. ss -lntp shows 127.0.0.1:8080.

- The DNS resolver is broken
- The listener is bound to loopback only
- An intermediate traceroute hop is silent

```json
{"symptom": "The service works on the server at 127.0.0.1 but the remote client is refused.", "faults": ["The DNS resolver is broken", "The listener is bound to loopback only", "An intermediate traceroute hop is silent"], "answer": 1, "fix": "Rebind the service to the server's intended lab address, then retest from the client."}
```
:::

## Writing the conclusion, and Android

State the claim, the supporting tests, what was ruled out and what is still unknown, then the retest and cleanup check.

On Android, `NET_CAPABILITY_VALIDATED` means working internet was found at the last check; `NET_CAPABILITY_CAPTIVE_PORTAL` marks a sign-in network.

## Common mistake → Quick fix

**Mistake:** Fixing the first thing that looks wrong.

**Quick fix:** Change one thing only after a test shows it explains the symptom, then retest the user's exact action.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l24-c9"}
- **Ping** proves only the tested ICMP echo exchange.
- **Silent traceroute hop** with later replies: it may still forward.
- **ss -lntp:** listening address and owner. Loopback-only means no remote access.
- **ping -M do -s 1472:** a 1,500-byte IPv4 packet without fragmentation.
- **Conclusion:** claim, tests, ruled out, still unknown, retest, cleanup.
:::

## Level 4 gate

Tell a complete DNS-to-HTTP packet story. Diagnose one route fault and one application fault without changing unrelated settings. Reading: S09, S20, S45. Back every claim in your report with an excerpt of the command output that shows it. Further reading: S266, S07, S24, S267, S55, S56, S268, S269, S270, S271, S272, S217, S241, S216, S200, S265.
