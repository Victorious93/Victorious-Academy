---
{
  "id": 34,
  "title": "QoS multicast and capacity planning",
  "level": 6,
  "visual": null,
  "references": [
    "S70",
    "S71",
    "S72"
  ],
  "quiz": [
    {
      "question": "What does shaping usually do to excess traffic?",
      "options": [
        "Create additional physical capacity",
        "Delay it to fit a configured profile",
        "Authenticate its sender"
      ],
      "answer": 1,
      "explanation": "Shaping controls timing; policing commonly drops or remarks according to policy."
    },
    {
      "question": "Does a DSCP mark guarantee identical treatment across every provider?",
      "options": [
        "No",
        "Yes",
        "Only for video"
      ],
      "answer": 0,
      "explanation": "Each domain applies its own trust and queueing policy."
    },
    {
      "question": "What do IGMP and MLD help communicate?",
      "options": [
        "Local multicast membership",
        "BGP public ownership",
        "TLS certificate chains"
      ],
      "answer": 0,
      "explanation": "Membership signaling supports appropriate local multicast distribution."
    }
  ]
}
---

## Learn

Explain classification, marking, policing, shaping and queue scheduling. Recognize multicast dependencies. Plan for a constrained bottleneck.

## Control contention where it exists

Quality of Service organizes traffic treatment during contention. Classification identifies traffic, marking communicates a desired class, and scheduling determines service among queues. A DSCP mark is a request or policy input, not an end-to-end guarantee that every network honors it. Define the trust boundary where untrusted markings are rewritten.

Policing can drop or remark traffic that exceeds a profile. Shaping delays traffic to fit a profile. A shaper can place the controlled bottleneck where your queue management operates, which is useful when an upstream service otherwise accumulates delay. Neither mechanism creates additional physical capacity.

Strict priority can help a small delay-sensitive class but can starve other classes if admission and limits are poor. Weighted scheduling distributes service differently. Plan for voice, interactive applications, bulk transfers and control traffic according to measured needs. Encrypted applications can complicate classification; avoid depending on payload inspection that is unavailable.

Multicast delivers traffic to groups rather than independent unicast copies from the source. IPv4 IGMP and IPv6 MLD communicate local membership; routed multicast needs additional design and control-plane support. A snooping switch needs enough valid membership information to avoid flooding or losing group traffic. Multicast does not cross every router by default.

## Worked example

A 20 Mb/s uplink carries a call needing well under the whole link and a bulk upload that can consume it. A controlled queue design can preserve call responsiveness under load while limiting the bulk flow. Simply marking all traffic as highest priority defeats classification and does not remove the bottleneck.

## Practice

Create a capacity sheet with normal and peak workloads, direction, latency needs and acceptable degradation. Reserve headroom and define how you will measure whether the assumptions remain true. Use Lab 14's loaded-RTT exercise to connect queue behavior with application experience.

## Common mistake

A high average utilization threshold can miss brief bursts, while a low average utilization link can still have a short queueing incident. Choose measurement intervals that fit the problem.

## Evidence to keep

A traffic-class policy and a justified bottleneck plan. Reading: S70, S71, S72.
