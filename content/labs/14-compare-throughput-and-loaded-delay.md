---
{
  "id": 14,
  "title": "Compare throughput and loaded delay",
  "optionalPhysical": false
}
---

Prerequisites: active namespace topology and iperf3. Keep the exercise short.

In one terminal:

```bash
sudo ip netns exec vn-server iperf3 -s -1
```

In another:

```bash
sudo ip netns exec vn-client iperf3 -c 10.20.0.10 -t 5
```

Measure ping before and during the test. This in-memory virtual topology is not a benchmark of your ISP, physical cable or Wi-Fi. To model delay optionally apply `tc qdisc add dev eth0 root netem delay 25ms` only inside `vn-client`, repeat a small test and remove that qdisc with `tc qdisc del dev eth0 root` in the same namespace.

Pass: correct units and a clear interpretation of the measured environment. Cleanup: stop any remaining test server and remove the added course qdisc or the owned topology. Evidence: workload, direction, duration, RTT and limits.
