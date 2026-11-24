---
{
  "id": 29,
  "title": "Availability redundancy and backups",
  "level": 5,
  "visual": null,
  "references": [
    "S54",
    "S57"
  ],
  "quiz": [
    {
      "question": "What does RPO describe?",
      "options": [
        "Only router reboot time",
        "Targeted tolerated data-loss interval",
        "The current TCP source port"
      ],
      "answer": 1,
      "explanation": "RPO concerns data recovery; RTO concerns time to restore service."
    },
    {
      "question": "Why test application sessions during failover?",
      "options": [
        "A route table proves everything",
        "Applications never notice failures",
        "Routes can recover while stateful sessions fail"
      ],
      "answer": 2,
      "explanation": "NAT, firewall and application state can affect continuity."
    },
    {
      "question": "Is replication automatically an independent backup?",
      "options": [
        "No",
        "Only if both devices are on Ethernet",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Replication can reproduce deletion or corruption and needs a separate recovery strategy."
    }
  ]
}
---

## Learn

Define a failure domain. Compare recovery objectives. Test that redundant components do not share the same hidden dependency.

## Design for what can actually fail

Availability is a service outcome over a defined interval, not a count of devices. A second router does little for availability if both routers depend on one power supply, one upstream path and one untested configuration. Identify shared power, cabling, provider, storage, identity, DNS and management dependencies.

Recovery Time Objective is the targeted time to restore service. Recovery Point Objective is the tolerated data-loss interval. These are design goals that must be tested. A backup that has never been restored provides incomplete assurance. Configuration backups should include version, device identity and the procedure needed to apply them safely.

Active/standby and active/active designs have different state and convergence challenges. A routing failover can change the path while a stateful firewall or NAT mapping remains on the old device. Test an actual application session during failover rather than looking only for a replacement route.

Use a change window and a bounded failure experiment. State which component will be removed, what should remain available, how you will observe it and when you will stop. Restore the original state and verify recovery. A real outage is an expensive time to discover that management access shared the failed link.

## Worked example

A service has two Pi endpoints but one microSD image backup created months ago. Losing one Pi may be tolerated, while corruption of the shared configuration could affect both. The design needs current configuration backups, a tested rebuild procedure and an explanation of which data is replicated versus backed up.

## Practice

Complete Lab 15's recovery tabletop. List five failure modes for your course topology and match each to a detection and recovery method. Choose one safe failure to simulate, such as stopping the practice HTTP service. Time recovery and compare the result with your stated objective.

## Common mistake

Replication can copy accidental deletion or corruption. It is not automatically an independent historical backup.

## Evidence to keep

A failure-domain map, recovery targets and a restore record. Reading: S54, S57.
