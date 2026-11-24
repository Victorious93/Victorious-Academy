---
{
  "id": 2,
  "title": "Subnet arithmetic and overlap",
  "optionalPhysical": false
}
---

Prerequisites: Lessons 07 to 09, Python 3. No network access.

Manually calculate 192.168.50.77/26, 10.4.8.200/27 and 192.0.2.8/31. State the point-to-point assumption for /31. Then check:

```bash
python3 tools/netcalc.py subnet 192.168.50.77/26
python3 tools/netcalc.py subnet 10.4.8.200/27
python3 tools/netcalc.py subnet 192.0.2.8/31
python3 tools/netcalc.py overlap 10.8.0.0/25 10.8.0.128/26
```

Pass: the first two conventional usable ranges are .65-.126 and .193-.222; the two planned 10.8 blocks do not overlap. Explain why a host address with a prefix can be normalized to a network but a network plan should use aligned boundaries. Cleanup: none. Evidence: manual work and calculator comparison.
