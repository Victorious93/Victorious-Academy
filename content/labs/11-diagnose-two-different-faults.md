---
{
  "id": 11,
  "title": "Diagnose two different faults",
  "optionalPhysical": false
}
---

Prerequisites: Lab 03 and the service from Lab 09.

First repeat Lab 04's controlled missing-route fault. Restore it fully. Next stop only the foreground HTTP teaching server. Compare client ping with the known-content HTTP request. The two tests should tell different stories because the network stack can remain reachable without the application listener.

Restart `sudo python3 labs/netlab.py server` and repeat the exact HTTP request. For each fault, document a competing hypothesis, the distinguishing test, correction and successful retest. Use socket state inside `vn-server` to support the application diagnosis.

Pass: identify each mechanism without changing unrelated DNS or host firewall settings. Cleanup: restore the service if needed for later labs or stop it, then remove the owned lab when finished. Evidence: two concise incident records.
