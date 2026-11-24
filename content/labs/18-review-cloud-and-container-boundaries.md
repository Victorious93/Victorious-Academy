---
{
  "id": 18,
  "title": "Review cloud and container boundaries",
  "optionalPhysical": false
}
---

Prerequisites: Lessons 33 to 35. No paid cloud account required.

Draw a public listener, private application and private database. Mark route tables, stateful resource policy, stateless subnet rules and application identities. Trace request and response ports. Then redraw the application as containers and identify which loopback belongs to which namespace.

Create one Kubernetes NetworkPolicy requirement and specify the implementation and positive/negative tests needed to establish enforcement. A submitted object is not a passing network test. Include DNS egress where the application needs it.

Pass: every policy has an enforcement point and a return-path explanation. Cleanup: none for the design lab. If using a test account or cluster, list and delete only created resources through the appropriate owner-controlled workflow. Evidence: diagrams and test matrix.
