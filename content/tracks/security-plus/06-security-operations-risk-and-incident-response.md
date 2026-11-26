---
{
  "id": 6,
  "title": "Security operations, risk and incident response",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the formula for annualised loss expectancy?",
      "options": [
        "SLE x ARO",
        "SLE + ARO",
        "ARO / SLE"
      ],
      "answer": 0,
      "explanation": "ALE equals the single loss expectancy times the annual rate of occurrence."
    },
    {
      "question": "Which phase includes isolating affected systems?",
      "options": [
        "Preparation",
        "Containment, eradication and recovery",
        "Post-incident activity only"
      ],
      "answer": 1,
      "explanation": "Containment limits spread while eradication removes the cause."
    },
    {
      "question": "What does a SIEM do?",
      "options": [
        "Prints reports",
        "Encrypts email",
        "Centralises and correlates logs for detection"
      ],
      "answer": 2,
      "explanation": "It aggregates logs and applies detection rules."
    },
    {
      "question": "Why synchronise clocks with NTP across systems?",
      "options": [
        "So log events can be correlated into a timeline",
        "To save power",
        "To speed disks"
      ],
      "answer": 0,
      "explanation": "Consistent timestamps are vital for investigations."
    },
    {
      "question": "Which is a valid risk response?",
      "options": [
        "Pretend it does not exist",
        "Transfer, for example by insurance",
        "Hide it from auditors"
      ],
      "answer": 1,
      "explanation": "Risks can be mitigated, transferred, accepted or avoided."
    },
    {
      "question": "Which evidence is collected first by the order of volatility?",
      "options": [
        "Archived backups",
        "Printed logs",
        "RAM contents"
      ],
      "answer": 2,
      "explanation": "RAM is lost when power is cut, so it comes before disk and archives."
    },
    {
      "question": "Which backup type copies changes since the last full backup?",
      "options": [
        "Differential",
        "Incremental",
        "Mirror"
      ],
      "answer": 0,
      "explanation": "A differential backup covers everything changed since the last full."
    }
  ]
}
---

## In plain words

Operations is the fire drill. You hope you never need it, you practise it anyway, and after a real fire you ask honestly what to change.

## Learn

Operations turns design into daily practice. Four activities matter.

**Vulnerability management.** Discover assets, scan, prioritise by **severity and exposure** (CVSS plus whether the system is internet-facing and whether exploitation is active), remediate or mitigate, and verify. Patching on a schedule beats heroic patching in emergencies.

**Monitoring and detection.** Centralise logs in a **SIEM**, keep clocks synchronised (NTP) so events line up, write detections for meaningful behaviours (impossible travel, new admin accounts, mass file changes), and tune out noise. Add **EDR** on endpoints and network monitoring. See [monitoring, logs and alerts](#lesson/27).

**Incident response.** NIST describes four phases: **preparation**; **detection and analysis**; **containment, eradication and recovery**; and **post-incident activity** (lessons learned). Preparation includes a plan, roles, contact lists and practised playbooks. During an incident: record a timeline, preserve evidence (and follow **chain of custody** if it may be needed legally), contain without destroying evidence where possible, eradicate the cause, recover and monitor, then review honestly. See [managing incidents](#lesson/39).

**Risk management.** Risk = likelihood × impact. Options for each risk: **mitigate**, **transfer** (insurance), **accept** (documented), **avoid**. Quantitative terms: **SLE** (single loss expectancy), **ARO** (annual rate of occurrence), **ALE = SLE × ARO**. Governance supplies **policies**, **standards** and **procedures**, plus compliance, audits, vendor risk and security awareness training.

## Worked example

A server holds data worth 200,000 in potential loss per breach (SLE) and a breach is expected once every four years (ARO 0.25). ALE = 200,000 × 0.25 = 50,000 per year. A control costing 10,000 per year that cuts ARO to 0.05 reduces ALE to 10,000. That is a 40,000 yearly reduction in expected loss against a 10,000 yearly cost, a net benefit of 30,000, which supports the spend. Always check assumptions, because the inputs are estimates.

## Going deeper: evidence, testing and recovery planning

In **forensics**, collect the most fragile evidence first, following the **order of volatility**: CPU registers and cache, then RAM, then swap and temporary files, then disk, then remote logs, then archival media. Work on copies using a **write blocker**, hash the original and the copy to prove they match, and maintain a **chain of custody** log of everyone who handled the evidence. A **legal hold** tells staff to preserve data that may be needed in litigation.

**Penetration tests** are classed by knowledge: **unknown (black box)**, **partially known (grey box)** and **known (white box)** environments. They must be authorised in writing, scoped and reported. **SOAR** platforms automate repetitive response steps, and a **threat hunting** team searches proactively for what alerts missed.

For recovery, know the **backup types**: a **full** backup copies everything, an **incremental** copies changes since the last backup of any kind (smallest, slowest to restore), and a **differential** copies changes since the last full (larger, simpler to restore). Alternate sites are **hot** (ready now, most expensive), **warm** (partly ready) and **cold** (empty space and a longer recovery). Related metrics: **MTBF** (mean time between failures) and **MTTR** (mean time to repair).

## Practice

1. Walk a ransomware scenario through the four IR phases and state one action in each.
2. Compute an ALE for a risk of your choice.
3. Write three detection ideas for your lab logs.

## Common mistake

Skipping the lessons-learned step. Incidents are the cheapest education you will ever get; wasting them repeats the cost.
