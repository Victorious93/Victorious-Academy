---
{
  "id": 12,
  "title": "Apply and verify isolated forwarding policy",
  "optionalPhysical": false
}
---

Prerequisites: Lab 03, running HTTP service, nftables in the VM. The named table must not already exist.

First verify the known HTTP request succeeds. Read `labs/forward-policy.nft`, then apply it only within the router namespace:

```bash
sudo ip netns exec vn-router nft -f labs/forward-policy.nft
sudo ip netns exec vn-router nft list table inet vn_course
```

Repeat the allowed TCP 8080 request. Inspect an explicit policy counter. Attempting a TCP connection to 8081 is a denied-flow comparison; since there is no listener there either, packet/counter evidence is needed to attribute the failure to policy rather than merely the absent service.

Pass: allowed flow succeeds and a counter-supported denied transit attempt is observed. Restore by deleting only this table:

```bash
sudo ip netns exec vn-router nft delete table inet vn_course
```

Cleanup: confirm the table is gone or delete the owned topology. Never substitute a host-wide ruleset flush.
