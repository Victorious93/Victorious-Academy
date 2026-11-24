---
{
  "id": 17,
  "title": "Review and optionally observe BGP policy",
  "optionalPhysical": false
}
---

Prerequisites: Lesson 32, optional FRR VM pair with no external BGP peers.

Read `frr/bgp-r1.conf` and its companion. Identify private ASNs, peer addresses, advertised loopbacks and exact import/export filters. Predict which prefix is accepted and which is denied. Explain why an established session with no usable routes can be correct under a restrictive policy.

For the optional implementation, follow the isolated FRR README and inspect `show bgp ipv4 unicast summary`, `show bgp ipv4 unicast` and the routing table. Confirm both next-hop reachability and route installation. Do not add provider-facing peers or public route advertisements.

Pass: correct policy explanation, and observed accepted/denied behavior if the extension is run. Cleanup: revert the test VMs. Evidence: reviewed configuration, prediction, actual version and results.
