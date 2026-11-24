---
{
  "id": 67,
  "title": "Packet Squirrel and Plunder Bug observation",
  "level": 12,
  "visual": null,
  "references": [
    "S132",
    "S133",
    "S134",
    "S135"
  ],
  "quiz": [
    {
      "question": "Is Plunder Bug equivalent to a purely passive optical splitter?",
      "options": [
        "Yes",
        "No",
        "Only without USB"
      ],
      "answer": 1,
      "explanation": "Its documented Ethernet switching and USB observation behavior adds active dependencies."
    },
    {
      "question": "Why record link speed when inserting a tap-like tool?",
      "options": [
        "It eliminates capture loss",
        "It proves every application is encrypted",
        "It can change the measured path's capacity"
      ],
      "answer": 2,
      "explanation": "Observation hardware can affect the path it measures."
    },
    {
      "question": "Can an inline capture automatically decrypt TLS?",
      "options": [
        "Only at 100 Mb/s",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Traffic visibility does not remove end-to-end cryptographic protection."
    }
  ]
}
---

## Learn

Choose an inline observation point. Distinguish an active appliance from a mirrored tap arrangement. Account for speed, power and capture loss.

## Observe a path without confusing the observer with the service

Packet Squirrel is an inline Ethernet appliance with model-dependent network modes and payload capabilities. Mark I and Mark II differ, and the official payload repository separates legacy material. Read the selected mode's behavior: a mode that bridges or routes can change the path being measured. A device in the path is also a new failure dependency.

Plunder Bug combines an Ethernet tap-like observation workflow with an integrated USB Ethernet interface and switching behavior. It is not a purely passive optical splitter. The documented 10/100 Ethernet class matters: inserting it into an otherwise faster path can change the negotiated or effective link behavior. Compare the baseline with and without the tool rather than using the resulting throughput as proof of the original path's capacity.

A capture interface sees only the traffic delivered to it, and the capture system can drop packets under load. Encryption remains encryption. A tap can show connection timing and headers without revealing protected application content. Store only your practice traffic and keep a bounded duration and file size.

## Worked procedure

Place the chosen tool between the owned practice client and its dedicated test network. Confirm power and link roles from the exact manual before connecting. Select the documented transparent or observation configuration for that device, and verify that the ordinary HTTP marker request still succeeds. Identify the resulting capture interface by observed enumeration; do not guess that it is always `eth1`.

On the capture host, substitute the actual observed interface:

```bash
sudo tcpdump -i OBSERVED_CAPTURE_IF -nn -c 40 \
  -w owned-lab.pcap 'host 10.20.0.10 and tcp port 8080'
```

The address is valid only if your physical practice network actually uses the course topology. Otherwise use the verified owned target's address and record that change. Generate a few known-content requests, stop at the bounded packet count or interrupt after the short observation window, and inspect the file.

## Practice

Compare endpoint capture with inline capture. Record link speed, power behavior, observation interface, drop counters if available and encryption limits. Unplugging an inline tool can interrupt the path; plan the cable restoration before the exercise.

## Common mistake

Calling every inline device passive hides its power, switching and failure behavior. Characterize the actual hardware.

## Evidence to keep

A before-and-after topology and a bounded capture with known test traffic. Reading: S132, S133, S134, S135.
