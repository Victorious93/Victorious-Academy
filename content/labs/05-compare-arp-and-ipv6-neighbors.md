---
{
  "id": 5,
  "title": "Compare ARP and IPv6 neighbors",
  "optionalPhysical": false
}
---

Prerequisites: Lab 03, Lessons 10 to 12.

Inspect the client neighbor table, generate a gateway exchange and inspect again:

```bash
sudo ip netns exec vn-client ip neigh
sudo ip netns exec vn-client ping -c 2 -W 2 10.10.0.1
sudo ip netns exec vn-client ip neigh
sudo ip netns exec vn-client ping -6 -c 2 -W 2 2001:db8:20::10
sudo ip netns exec vn-client ip -6 neigh
```

Pass: explain why the remote server's IP does not require a client-side ARP entry for the server itself. Identify the appropriate IPv6 next hop and the separate neighbor table. Note that the lab uses `nodad` for its deliberately controlled static addresses; a real LAN requires duplicate-address handling and must not blindly copy that shortcut.

Cleanup: no permanent changes beyond the owned lab. Evidence: neighbor states, routes and a two-link delivery drawing.
