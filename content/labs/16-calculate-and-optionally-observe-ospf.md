---
{
  "id": 16,
  "title": "Calculate and optionally observe OSPF",
  "optionalPhysical": false
}
---

Prerequisites: Lesson 31. Paper graph; optional two isolated FRR routers.

For A-B cost 10, B-C cost 10 and A-C cost 30, calculate A's preferred path to C. Remove B-C and calculate the replacement. Explain what detection and convergence add beyond the final path cost.

For the optional implementation, use `frr/README.md` and the complete matching router files in disposable VMs. Confirm physical or virtual interface names, addresses, router IDs, area and advertised loopbacks. Use `show ip ospf neighbor`, `show ip ospf database` and `show ip route` in FRR's documented console. Record the actual version and any syntax adaptation.

Pass: correct calculation and, for the optional physical/VM extension, an observed learned route and controlled failover. Cleanup: shut down or revert only the practice VMs. Evidence: graph and clearly labeled observed versus paper results.
