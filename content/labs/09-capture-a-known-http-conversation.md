---
{
  "id": 9,
  "title": "Capture a known HTTP conversation",
  "optionalPhysical": false
}
---

Prerequisites: Lab 03, tcpdump, curl and an available Wireshark or TShark viewer.

In one terminal start `sudo python3 labs/netlab.py server`. In another, capture only the practice interface and service. Use a 15-second outer bound:

```bash
sudo timeout 15 ip netns exec vn-client tcpdump -i eth0 \
  -nn -w /tmp/vn-http.pcap 'tcp port 8080'
```

While capture runs, use a third terminal:

```bash
sudo ip netns exec vn-client curl --max-time 3 \
  http://10.20.0.10:8080/health
```

The timeout may return its timeout status by design. Open the file, apply display filter `tcp.port == 8080` and locate handshake and marker content. Compare with `labs/data/synthetic-http.pcap` and label origins correctly. Pass: explain the observed frames and capture position. Cleanup: stop the service and retain only sanitized lab evidence.
