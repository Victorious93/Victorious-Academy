---
{
  "id": 4,
  "title": "Break and restore one route",
  "optionalPhysical": false
}
---

Prerequisites: active Lab 03. Run all mutation commands only inside `vn-client`.

Predict the route to 10.20.0.10, then inspect it:

```bash
sudo ip netns exec vn-client ip route get 10.20.0.10
sudo ip netns exec vn-client ip route del default
sudo ip netns exec vn-client ping -c 2 -W 2 10.20.0.10
```

The remote test should fail while the directly connected gateway can still be tested. Restore the known route immediately:

```bash
sudo ip netns exec vn-client ip route add default via 10.10.0.1
sudo ip netns exec vn-client ping -c 2 -W 2 10.20.0.10
```

Pass: the same remote test fails under the controlled missing-route state and succeeds after restoration. Cleanup: verify the default route is present or remove the entire owned lab. Evidence: before/fault/after results and an explanation of the selected prefix.
