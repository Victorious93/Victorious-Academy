---
{
  "id": 24,
  "title": "Troubleshoot from symptom to explanation",
  "level": 4,
  "visual": "10-troubleshooting",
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

## Learn

Build a diagnostic sequence for a real service. Recognize when ping and traceroute provide incomplete evidence. Write a conclusion that matches the tests.

## Test the user's task

First reproduce the exact failing action. Record source, destination, name, protocol, port and time. Compare a working source or destination if available. Then inspect the local prerequisites: interface, address, route, resolver, service binding and policy. Work outward using the earliest stage that fails to meet its expected behavior.

Ping tests ICMP echo behavior, not general application success. A host can reject echo while serving HTTPS normally. A successful small ping can coexist with MTU problems, blocked TCP ports or an unhealthy application. A failed ping can also reflect rate limiting, filtering or a broken return path rather than a dead host.

Traceroute-style tools infer path information from hop-limited probes and responses. Some hops do not respond, and paths can be asymmetric or change between probes. Asterisks at an intermediate hop do not prove that all transit traffic stops there, especially if later hops respond. Record probe type and viewpoint.

Use a decision tree, not a memorized command dump. If a local request fails, investigate the service before the remote network. If local service succeeds and remote TCP fails, inspect bind address and captures. If TCP works but TLS fails, inspect trust, names, time and protocol configuration. If the application responds slowly, measure phases rather than assuming capacity is the cause.

## A decision tree you can print

1. Does the exact failing action fail for you too? If not, compare the two clients.
2. Does a local request on the server work? If not, it is the service.
3. What address is the service bound to? `ss -lntp` shows listening TCP sockets, their local address and the owning process (reference S217).
4. Does the host firewall allow the port?
5. Which route and source address will the client use? `ip route get <address>` answers that without sending anything (reference S20).
6. Which resolver answered, and what did it say? (lesson 19, reference S216)
7. Does TLS succeed with the right name, a trusted chain and a correct clock? (lesson 21)
8. Does the application return the expected content?

## What ICMP can and cannot tell you

Ping uses ICMP echo request and echo reply. Destination unreachable and time exceeded are ICMP error messages from the same specification (reference S266). Routers may limit how many ICMP errors they send. RFC 1812 section 4.3.2.8 covers rate limiting for IPv4 routers (reference S07), and ICMPv6 builds rate limiting into its error messages (reference S24). So a missing reply can be a busy or policy-limited router rather than a broken one. ICMP Source Quench, which once asked senders to slow down, is deprecated by RFC 6633, so do not expect it (reference S267).

## MTU black holes

Path MTU discovery depends on routers sending "packet too big" errors back to the sender (references S55, S56). If a firewall drops those errors, small packets work and large ones vanish: pages start loading and then hang. Packetization-layer path MTU discovery lets a transport find the size by probing instead (references S268, S269). To test by hand, `ping -M do -s 1472 <host>` sends an echo with Don't Fragment set and a 1,472-byte payload (reference S270). Add 8 bytes of ICMP header and 20 bytes of IPv4 header and the packet is exactly 1,500 bytes, the usual Ethernet MTU. If that fails and a smaller size works, look for an MTU problem along the path. Lesson 28 goes deeper.

## Traceroute and mtr, read carefully

traceroute sends probes with increasing hop limits and lists the routers that answer with time exceeded (reference S271). mtr repeats the same idea continuously and shows loss per hop (reference S272). A hop that does not answer is not necessarily a hop that drops traffic, especially when later hops answer. Loss at one hop that does not continue to the final hop is usually that router limiting its own replies.

## Time every stage

When something is "slow", measure where. `curl -w` prints `time_namelookup`, `time_connect`, `time_appconnect` and `time_starttransfer`, the cumulative times to the end of DNS, TCP, TLS and the first response byte (reference S241). The stage where the time jumps is the stage to investigate.

## Writing the conclusion

A good conclusion has four parts: the claim, the tests that support it, what was ruled out and what is still unknown. Then add the retest after the fix and the cleanup check. If you change a Linux host's network configuration to fix it, make the change persistent the way lesson 30 shows. Netplan's tutorial (reference S09) is the reading for that step; it is not a troubleshooting reference.

## Worked example

The practice web service works on the server at 127.0.0.1 but fails from the client. A socket listing shows it bound only to loopback. Rebinding it to the server's intended lab address makes the remote test possible, subject to routing and policy. The fix belongs to service exposure, not DNS. Record the exact listener and the successful known-content test.

## Practice

Complete the broken-route and stopped-service scenarios in Lab 11. For each, write a competing hypothesis and the smallest distinguishing test. End with an explanation supported by observations, a successful retest and a cleanup check.

## Lab: three faults, one report

Run this as root in a disposable Linux VM, from the lab kit folder. Lab 11's broken-route and stopped-service faults come first; these two add a loopback-only listener and an MTU problem (references S217, S270).

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 127.0.0.1 --port 8080 &
sleep 1
ip netns exec vn-client curl -sS -m 5 http://10.20.0.10:8080/health
ip netns exec vn-server ss -lntp
kill $!
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
sleep 1
ip netns exec vn-client curl -sS -m 5 http://10.20.0.10:8080/health
kill $!
ip netns exec vn-client ping -c 1 -M do -s 1472 10.20.0.10
ip -n vn-router link set dev lan1 mtu 1400
ip netns exec vn-client ping -c 1 -M do -s 1472 10.20.0.10
ip netns exec vn-client ping -c 1 -M do -s 1372 10.20.0.10
python3 labs/netlab.py down
```

The first request is refused because `ss` shows the service listening on 127.0.0.1 only; rebinding it to the lab address fixes it. After the router's link drops to an MTU of 1,400, the 1,472-byte probe no longer fits and the router reports it; 1,372 bytes plus 28 bytes of headers is exactly 1,400 and passes. Write one report covering all the faults: symptom, tests, competing hypothesis, the smallest test that told them apart, retest and cleanup. When this lab was run for the course, the first request failed at once with "Could not connect to server", `ss -lntp` showed `127.0.0.1:8080` owned by python3, and after rebinding the request returned the `victorious-course-ok` status. The 1,472-byte probe succeeded at first; after the MTU change it failed with "Frag needed and DF set (mtu = 1400)" from 10.10.0.1, and the 1,372-byte probe (1,400 bytes on the wire) succeeded. `kill $!` stops the most recently started background job; job numbers such as `%1` change when you start a second one.

## On Android

Android records whether it found working internet access on a network when it last checked: NET_CAPABILITY_VALIDATED. NET_CAPABILITY_CAPTIVE_PORTAL marks a network that needs a sign-in page first (reference S200). Together they explain "connected, no internet" without a capture. adb is the supported way to run commands on your own phone from a computer (reference S265). Which network tools exist in the phone's shell varies, so check on your own device before relying on one.

## Common mistake

Fixing the first thing that looks wrong. A silent traceroute hop, a failed ping or a checksum warning can all be normal. Change one thing only after a test has shown that it explains the symptom, then retest the user's exact action.

## Level 4 gate

Tell a complete DNS-to-HTTP packet story. Diagnose one route fault and one application fault without changing unrelated settings. Reading: S09, S20, S45. Back every claim in your report with an excerpt of the command output that shows it. Further reading: S266, S07, S24, S267, S55, S56, S268, S269, S270, S271, S272, S217, S241, S216, S200, S265.
