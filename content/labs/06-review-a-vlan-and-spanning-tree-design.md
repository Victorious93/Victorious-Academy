---
{
  "id": 6,
  "title": "Review a VLAN and spanning-tree design",
  "optionalPhysical": false
}
---

Prerequisites: Lessons 13 to 15. This is a design lab; no physical switch required.

Draw switches A and B with a tagged link carrying VLANs 10 and 20. Attach one user to VLAN 10 on each switch and an IoT endpoint to VLAN 20. Give each VLAN a different IP subnet and a routed gateway. Write the permitted flows to a service VLAN.

Introduce two paper faults: VLAN 20 missing from B's allowed list, and a second parallel cable with no aggregation or loop-control plan. Explain the expected symptoms and the evidence you would collect. Then correct the design with consistent VLAN admission and a documented loop-free or properly aggregated topology.

Pass: correctly predict local broadcast scope, cross-VLAN policy and both faults. Cleanup: none. Evidence: original, broken and corrected diagrams. Physical extension: apply only in a disconnected lab switch pair using matching vendor manuals and console recovery access.
