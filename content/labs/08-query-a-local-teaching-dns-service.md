---
{
  "id": 8,
  "title": "Query a local teaching DNS service",
  "optionalPhysical": false
}
---

Prerequisites: Python 3, `dig`, Lesson 19. No internet or root needed.

Start the UDP-only loopback fixture in one terminal:

```bash
python3 labs/dns_fixture.py
```

In a second terminal:

```bash
dig @127.0.0.1 -p 1053 course.test A
dig @127.0.0.1 -p 1053 missing.test A
```

Pass: `course.test` returns the lab A address 10.20.0.10, while the absent name returns NXDOMAIN. Explain why this answer does not establish that the lab route or web service exists. Stop the fixture and repeat a query to compare an absent timely answer with the explicit negative answer.

Cleanup: Ctrl-C the fixture. It does not change the host resolver. Evidence: the three distinct observations. Limitation: this is intentionally not a full recursive DNS implementation and does not model all negative-caching or TCP behavior.
