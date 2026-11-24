---
{
  "id": 33,
  "title": "WANs MPLS overlays VXLAN and SDN",
  "level": 6,
  "visual": "12-overlays",
  "references": [
    "S67",
    "S68",
    "S69"
  ],
  "quiz": [
    {
      "question": "What is the underlay's role in VXLAN?",
      "options": [
        "Automatically authenticate all inner hosts",
        "Provide IP reachability between tunnel endpoints",
        "Remove encapsulation overhead"
      ],
      "answer": 1,
      "explanation": "The overlay depends on a working outer IP path."
    },
    {
      "question": "Does VXLAN itself provide encryption?",
      "options": [
        "Only with VNI 10",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Encapsulation and confidentiality are different properties."
    },
    {
      "question": "What should you check when overlay hosts fail?",
      "options": [
        "Only the switch case label",
        "Underlay path, MTU and endpoint mapping",
        "Only the inner hostname"
      ],
      "answer": 1,
      "explanation": "Several dependent layers can produce the same inner symptom."
    }
  ]
}
---

## Learn

Separate underlay reachability from overlay service. Explain encapsulation overhead. Compare a routed service, a VPN and a virtual Ethernet overlay.

## Draw two topologies when there are two

A WAN connects locations across a wider provider or geographic domain. Its access link, provider core and service handoff have separate responsibilities. A private provider service is not automatically encrypted. A VPN can add encryption while depending on the underlying WAN for reachability, capacity and latency.

MPLS forwards using labels within a supporting architecture. It can carry services such as provider VPNs, but the presence of labels alone does not promise confidentiality. The customer should understand service boundaries, routing exchange and failure behavior rather than assuming a product label describes every property.

VXLAN carries an Ethernet overlay over an IP underlay using UDP encapsulation. Tunnel endpoints encapsulate and decapsulate, and a virtual network identifier distinguishes segments. VXLAN adds overhead and depends on working IP reachability. It does not itself provide encryption. An overlay can appear like one LAN while traffic actually crosses several routed links.

EVPN can provide a control plane for certain overlay deployments, including MAC/IP reachability distribution through BGP. This is different from blindly flooding every destination across a fabric. Software-defined networking separates or centralizes aspects of control and policy, but controller availability, state and enforcement still require a design.

## Worked example

Two application segments are joined through VXLAN endpoints. A remote host becomes unreachable. First verify the underlay path between tunnel endpoints and its MTU. Then verify endpoint configuration, VNI mapping, learned or signaled destinations and inner VLAN membership. Testing only the inner host misses the transport dependency.

## Practice

Draw a three-layer dependency map: physical links, underlay IP routes and overlay segments. Mark the outer and inner addresses. Calculate an example overhead budget using the exact chosen headers rather than one memorized universal number. Explain which monitoring probe tests each layer.

## Common mistake

Extending a broadcast domain over distance also extends some failure and operational behaviors. A routed design may be simpler when applications do not actually require one shared layer-2 segment.

## Evidence to keep

An underlay/overlay diagram and a failure-isolation procedure. Reading: S67, S68, S69.
