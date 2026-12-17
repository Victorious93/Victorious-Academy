---
{
  "id": 29,
  "title": "Availability redundancy and backups",
  "level": 5,
  "visual": null,
  "references": [
    "S54",
    "S57",
    "S297",
    "S296",
    "S279",
    "S298"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many minutes of downtime does 99.99% availability allow over a 365-day year?",
      "answer": [
        "52.56"
      ],
      "tolerance": 0.01,
      "explanation": "365 x 24 x 60 x 0.0001 = 52.56 minutes (reference S297)."
    },
    {
      "question": "A request needs two parts in series, each 99.9% available. What is the combined availability?",
      "options": [
        "About 99.80%",
        "99.9%",
        "About 99.9999%"
      ],
      "answer": 0,
      "explanation": "Series availabilities multiply: 0.999 x 0.999 = 0.998001. 99.9999% is the result for two independent parts in parallel."
    },
    {
      "question": "In VRRP, which priority is reserved for the router that owns the virtual router's address?",
      "options": [
        "100",
        "0",
        "255"
      ],
      "answer": 2,
      "explanation": "255 is the owner, backups use 1 to 254 with 100 as the default, and 0 means the Active router is stepping down (reference S296)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "With a 1-second advertisement interval, a VRRP backup at priority 100 waits 3 x 1 + (256 - 100) / 256 seconds. About how many seconds is that, to two decimal places?",
      "answer": [
        "3.61"
      ],
      "tolerance": 0.01,
      "explanation": "Skew_Time = 156 / 256 = 0.609 s, so Active_Down_Interval is about 3.61 s (reference S296)."
    },
    {
      "question": "Configuration is backed up nightly at 02:00 and the device fails at 17:00. Which RPO does that meet?",
      "options": [
        "4 hours",
        "24 hours",
        "Neither"
      ],
      "answer": 1,
      "explanation": "Up to 15 hours of changes can be lost, which is within 24 hours but outside 4."
    },
    {
      "type": "order",
      "question": "Order the steps of the lab's restore test.",
      "items": [
        "Save the ruleset without counters",
        "Create an empty namespace",
        "Load the saved ruleset into it",
        "Compare the restored listing with the backup"
      ],
      "explanation": "Back up, restore into a clean place, then compare, so the result is evidence rather than an assumption (reference S279)."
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

## Availability as a number

Availability is the fraction of an interval during which the service did its job. Measured by time, it is uptime divided by total time; measured by requests, it is successful requests divided by all requests, which is how Google's SRE book defines it for distributed services (reference S297). Each extra nine costs far more than the one before. Over a 365-day year, 99.99% availability allows 365 × 24 × 60 × 0.0001 = 52.56 minutes of downtime (reference S297), while 99.9% allows about 8.8 hours.

Components combine in two ways. When a request needs two parts in series, such as a router and the server behind it, their availabilities multiply: two 99.9% parts give 0.999 × 0.999 = 0.998001, about 99.80%, which is worse than either. When either of two independent parts in parallel will do, the service fails only if both fail: 1 − (0.001 × 0.001) = 0.999999, or 99.9999%. The word independent carries the whole calculation. Two routers on one power strip are not independent, and their real availability is closer to that of the power strip.

## A first-hop router that fails over

Hosts usually have a single default gateway address. VRRP lets several routers share that address as one virtual router, with a 1-to-255 identifier, so hosts never need reconfiguring. One router is Active and forwards traffic; Backup routers watch for its advertisements, sent by default every second to 224.0.0.18 for IPv4 or ff02::12 for IPv6 using IP protocol 112 (reference S296). Priority 255 belongs to the router that owns the address, backups use 1 to 254 with a default of 100, and priority 0 means the Active router is stepping down.

A backup declares the Active router down after Active_Down_Interval = 3 × the advertisement interval + Skew_Time, where Skew_Time = (256 − priority) × the interval / 256 (reference S296). With the 1-second default and priority 100, the skew is 156 / 256 ≈ 0.61 s and the backup waits about 3.61 s. A backup at priority 200 has a skew of 56 / 256 ≈ 0.22 s and waits about 3.22 s, so the higher-priority backup takes over first. Those seconds are the minimum a client will notice, and existing NAT or firewall state on the failed router is not copied by VRRP.

## Backups you have restored

Recovery Point Objective is about when the last good copy was made. If configuration is backed up nightly at 02:00 and the device fails at 17:00, up to 15 hours of changes can be lost: within a 24-hour RPO, outside a 4-hour one. Recovery Time Objective is about how long the restore takes, so time a real restore rather than estimating it. A configuration backup is complete when it records what it is (device, date, software version), can be applied to a clean device and produces the same result. Comparing a hash of the restored configuration with a hash of the backup turns "it looks right" into evidence.

## Worked example

A service has two Pi endpoints but one microSD image backup created months ago. Losing one Pi may be tolerated, while corruption of the shared configuration could affect both. The design needs current configuration backups, a tested rebuild procedure and an explanation of which data is replicated versus backed up.

Write the targets down as numbers: for example, a restore within 30 minutes (RTO) losing at most one day of changes (RPO). The monthly microSD image meets neither until the configuration is also backed up nightly and a rebuild has been timed.


## Practice

Complete Lab 15's recovery tabletop. List five failure modes for your course topology and match each to a detection and recovery method. Choose one safe failure to simulate, such as stopping the practice HTTP service. Time recovery and compare the result with your stated objective.

Calculate the availability of your topology's path as a series of parts, then again with one part duplicated, and say which of the parts you duplicated still share a power supply, uplink or configuration.


## Lab: back up a ruleset and prove the restore

Run this as root in the disposable VM from the `labkit` directory. It loads the course policy on `vn-router`, saves it without counters, restores it into a brand-new namespace and checks that the two are identical.

```sh
python3 labs/netlab.py up
ip netns exec vn-router nft -f labs/forward-policy.nft
ip netns exec vn-router nft -s list ruleset > /tmp/vn-backup.nft
sha256sum /tmp/vn-backup.nft
ip netns add vn-restore
ip netns exec vn-restore nft -f /tmp/vn-backup.nft
ip netns exec vn-restore nft -s list ruleset | sha256sum
ip netns exec vn-restore nft -s list ruleset | diff /tmp/vn-backup.nft - && echo "restore matches backup"
ip netns del vn-restore
python3 labs/netlab.py down
```

`nft -s` leaves out stateful information such as counter values, so the backup describes the policy rather than the traffic it has seen (reference S279). When this lab was run for the course, on an IPv4-only copy of the routed topology, the backup and the restored ruleset had the same SHA-256 hash and `diff` reported no difference. An earlier run saved the ruleset with its counters, restored it the same way and compared stateless listings of the original and the copy; they were also identical. Comparing listings without `-s` would also compare counter values, which differ as soon as traffic flows. The restore went into an empty namespace, the same way you would rebuild a replaced device, rather than over the running one.

## On Android

Android's Auto Backup copies an app's data to the user's Google Drive about once a day, when the phone is idle and on Wi-Fi, up to 25 MB per app, and restores it when the app is reinstalled. Only the most recent backup is kept, so it is a recovery point, not a history (reference S298). This app keeps your progress in that backed-up storage and also offers **Export progress backup** under My progress, which writes a JSON file you choose where to keep. An exported file is an independent copy; restoring it with **Import progress backup** replaces the current progress, so it is worth testing on a copy before you rely on it.

## Common mistake

Replication can copy accidental deletion or corruption. It is not automatically an independent historical backup.

## Evidence to keep

A failure-domain map, recovery targets and a restore record. Reading: S54, S57. Further reading: S297, S296, S279, S298.
