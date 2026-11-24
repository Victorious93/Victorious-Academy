---
{
  "id": 39,
  "title": "Manage incidents and communicate clearly",
  "level": 7,
  "visual": null,
  "references": [
    "S54",
    "S81"
  ],
  "quiz": [
    {
      "question": "What should a recovery statement verify?",
      "options": [
        "Only one ping",
        "Only a reboot completion message",
        "The actual user task from representative viewpoints"
      ],
      "answer": 2,
      "explanation": "Restoration should match the affected service, not an unrelated low-level signal."
    },
    {
      "question": "Does a deployment preceding failure prove causation?",
      "options": [
        "Yes",
        "No",
        "Only if within one minute"
      ],
      "answer": 1,
      "explanation": "Temporal correlation is a lead that needs mechanism and supporting tests."
    },
    {
      "question": "What belongs in an incident timeline?",
      "options": [
        "Event time, source and confidence",
        "Only the preferred explanation",
        "Only screenshots without timestamps"
      ],
      "answer": 0,
      "explanation": "A coherent timeline separates observations and uncertainty."
    }
  ]
}
---

## Learn

Stabilize a service while preserving useful evidence. Build a timeline. Distinguish root cause, trigger and contributing conditions.

## Restore service with a coherent record

During an incident, first establish impact and ownership. Identify the failing user task, affected scope and time. Preserve relevant logs, configuration versions and captures before destructive cleanup. Stabilization can be more urgent than a complete root-cause explanation; record why an emergency action is justified.

Use a working timeline with event time, observation time, source and confidence. Clock differences can mislead correlation. A deployment shortly before a failure is a plausible lead, not proof of causation. Test whether reverting or changing the suspected component produces the predicted result and whether other evidence supports the explanation.

A trigger begins the visible incident. A root cause is a supported underlying mechanism or set of mechanisms. Contributing conditions made the incident more likely or harder to recover. For example, a route change can trigger a loss of access while missing preflight checks and a shared management path increase impact.

Communicate facts, hypotheses, actions and next checks separately. Avoid declaring a full recovery after one successful ping. Verify the user's actual operation from representative sources, then monitor for recurrence. A post-incident review should produce owned, testable improvements rather than a list of vague promises.

## Worked example

At 14:00 a firewall change is applied; at 14:02 the dashboard reports failures. The application still works locally. A router capture shows requests stopped at the new policy boundary. Reverting the specific rule restores known-content checks. The report should cite those observations and investigate why the change lacked a negative-impact test.

## Practice

Complete Lab 19's incident tabletop. Produce an initial update, timeline, recovery statement and follow-up action. Give the next maintainer enough evidence to reproduce the fault in the isolated lab without reproducing an outage on a real network.

## Common mistake

"It worked after a reboot" describes sequence, not necessarily cause. Preserve the distinction and state what evidence is still missing.

## Evidence to keep

A concise incident report with a verified recovery test. Reading: S81, S54.
