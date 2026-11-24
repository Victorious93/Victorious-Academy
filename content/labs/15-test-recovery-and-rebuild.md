---
{
  "id": 15,
  "title": "Test recovery and rebuild",
  "optionalPhysical": false
}
---

Prerequisites: a working teaching service and journal.

Define an RTO for this practice service and an RPO for its configuration. Stop the service deliberately and time detection, diagnosis and restart. Verify the expected marker from the client, not just process existence. Then remove and recreate the entire owned namespace lab from clean state using the README, restart the service and repeat the test.

Pass: record actual elapsed recovery and compare it with the target without claiming the target was automatically met. Identify which files reconstruct the service and whether any application data exists. Cleanup: remove the lab after recording the result. Evidence: restore steps, actual timing and a clean-rebuild result.
