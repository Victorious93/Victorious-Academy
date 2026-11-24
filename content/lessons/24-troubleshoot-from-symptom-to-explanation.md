---
{
  "id": 24,
  "title": "Troubleshoot from symptom to explanation",
  "level": 4,
  "visual": "10-troubleshooting",
  "references": [
    "S09",
    "S20",
    "S45"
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

## Worked example

The practice web service works on the server at 127.0.0.1 but fails from the client. A socket listing shows it bound only to loopback. Rebinding it to the server's intended lab address makes the remote test possible, subject to routing and policy. The fix belongs to service exposure, not DNS. Record the exact listener and the successful known-content test.

## Practice

Complete the broken-route and stopped-service scenarios in Lab 11. For each, write a competing hypothesis and the smallest distinguishing test. End with an explanation supported by observations, a successful retest and a cleanup check.

## Level 4 gate

Tell a complete DNS-to-HTTP packet story. Diagnose one route fault and one application fault without changing unrelated settings. Reading: S09, S20, S45.
