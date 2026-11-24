---
{
  "id": 10,
  "title": "Design NAT and inbound access",
  "optionalPhysical": false
}
---

Prerequisites: Lesson 22. No public server or router change required.

Write two simultaneous private-client tuples and distinct translated tuples sharing an example outside address from 203.0.113.0/24. Trace each response to its original client. Then draw a home gateway behind provider CGNAT and explain why a home port-forward rule may not create a full public inbound path.

Compare exposing an unauthenticated dashboard with private authenticated remote access. Choose a route and identity design for an owned management service. Include DNS, IPv6 and a lost-device revocation case.

Pass: the translation table preserves distinct conversations and the access design identifies every translation and permission boundary. Cleanup: none. Evidence: tuples, path drawing and an inbound-access decision. Do not use documentation addresses as real external test endpoints.
