---
{
  "id": 3,
  "title": "Create the isolated network",
  "optionalPhysical": false
}
---

Prerequisites: disposable Linux VM, administrator access and the base packages.

Read `labs/netlab.py` and run its unprivileged plan. The script uses only its named namespaces and temporary veth links. Confirm that those names do not belong to another project.

```bash
python3 labs/netlab.py plan
sudo python3 labs/netlab.py up
sudo python3 labs/netlab.py status
sudo python3 labs/netlab.py test
```

Pass: client-to-server IPv4 and IPv6 ping succeeds in the lab. Record the host's default route before and after; the lab must not replace it. The topology has no internet uplink. If namespace privileges are unavailable, retain the plan and move to a full Linux VM; do not claim the live test passed.

Cleanup: keep the lab for following exercises or run `sudo python3 labs/netlab.py down`. Evidence: topology, addresses, routes and exact test result.
