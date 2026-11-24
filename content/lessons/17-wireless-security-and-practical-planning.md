---
{
  "id": 17,
  "title": "Wireless security and practical planning",
  "level": 3,
  "visual": null,
  "references": [
    "S28",
    "S30"
  ],
  "quiz": [
    {
      "question": "Does stronger AP transmit power guarantee a balanced wireless link?",
      "options": [
        "No, the client must transmit back too",
        "Only for a hidden SSID",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Coverage and usable performance depend on both directions and shared airtime."
    },
    {
      "question": "What matters in an enterprise EAP deployment?",
      "options": [
        "The EAP method and certificate validation",
        "Only the SSID spelling",
        "Only the AP case color"
      ],
      "answer": 0,
      "explanation": "Authentication security depends on the actual method and trust configuration."
    },
    {
      "question": "What distinguishes coverage from capacity?",
      "options": [
        "Signal reach versus ability to serve concurrent demand",
        "They are identical",
        "Capacity is only the internet plan"
      ],
      "answer": 0,
      "explanation": "Good signal can coexist with insufficient airtime or upstream capacity."
    }
  ]
}
---

## Learn

Compare personal and enterprise authentication. Plan coverage and airtime. Investigate roaming and isolation with measurements.

## Build for the client experience

WPA2-Personal and WPA3-Personal use different authentication mechanisms; WPA3-Personal uses SAE. Enterprise deployments commonly use 802.1X with an EAP method and an authentication service. The exact EAP method and certificate validation configuration matter. A client that ignores server certificate checks can lose an important part of the intended trust model.

Protected management frames protect selected management traffic when supported and configured. They do not make a wireless network immune to interference or every denial of service. Guest isolation, separate management access and up-to-date firmware address other parts of the design. Encryption on the wireless link does not replace end-to-end application encryption.

Plan for where clients use the service, not where an AP is convenient to mount. Walls, floor materials, antenna orientation and neighboring networks affect coverage. More APs at high transmit power can increase contention rather than improve service. The client must also be able to transmit back; strong AP signal is not proof of a balanced link.

Measure a representative task while moving through the space. Record location, device, band, signal, retries if available, RTT and application behavior. A simple floor-plan survey can reveal a coverage gap. A capacity problem instead requires understanding concurrent clients and airtime. Keep the two questions separate.

## Worked example

A hallway has strong signal from two APs but a phone remains attached to a distant one. Investigate client roaming behavior, AP placement and minimum-rate policy. Do not assume the controller can force every client to roam gracefully. Compare a stationary baseline with a walking test and check whether the application tolerates a brief transition.

## Practice

Design a small home lab with one trusted SSID and one isolated IoT or guest SSID. List required flows, management access and the method used to verify isolation. If your AP lacks those controls, document the limitation and use an isolated router or virtual design rather than claiming the SSID name itself creates separation.

## Common mistake

Copying enterprise security settings without understanding certificate distribution can create a network that users bypass or configure unsafely. Include enrollment and recovery in the design.

## Evidence to keep

A coverage-versus-capacity analysis and a wireless security checklist tied to actual features. Reading: S28, S30.
