---
{
  "id": 7,
  "title": "Plan DHCP without creating a rogue server",
  "optionalPhysical": false
}
---

Prerequisites: Lesson 18. Paper design; optional isolated packet capture.

For VLAN 10 at 10.10.0.0/24, choose gateway .1, infrastructure reservations .2-.19 and a non-overlapping dynamic pool .100-.199. Record resolver, lease lifetime and client identity convention. For VLAN 20, define its own scope and a relay if the server is elsewhere.

Trace initial Discover, Offer, Request and Acknowledge. Then describe a renewal that need not begin with Discover. Diagnose two cases: no offer arrives, and an offer arrives with an unexpected gateway. Identify likely evidence sources without assuming a particular cause from one packet.

Pass: pools, static allocations and gateways do not conflict, and relay responsibility is clear. Cleanup: no server is started on your normal LAN. An optional live server must exist only in a separately isolated virtual network with its own documented teardown. Evidence: scopes and exchange diagrams.
