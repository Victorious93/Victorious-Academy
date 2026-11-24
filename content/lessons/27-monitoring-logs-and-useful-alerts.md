---
{
  "id": 27,
  "title": "Monitoring logs and useful alerts",
  "level": 5,
  "visual": null,
  "references": [
    "S53",
    "S54"
  ],
  "quiz": [
    {
      "question": "What is a counter rate derived from?",
      "options": [
        "Change over a time interval",
        "Only its current total",
        "The counter's font size"
      ],
      "answer": 0,
      "explanation": "Rates require a difference and elapsed time, with resets handled correctly."
    },
    {
      "question": "Why include a known-content application check?",
      "options": [
        "It replaces every infrastructure metric",
        "It guarantees future availability",
        "Reachability alone can miss application failures"
      ],
      "answer": 2,
      "explanation": "The check exercises a defined service outcome from a particular viewpoint."
    },
    {
      "question": "What makes an alert useful?",
      "options": [
        "An owner, impact and actionable diagnostic steps",
        "Maximum possible frequency",
        "A vague red icon"
      ],
      "answer": 0,
      "explanation": "Alerts should help a person decide and act."
    }
  ]
}
---

## Learn

Choose service and network indicators. Distinguish counters, rates and distributions. Design an alert that leads to an action.

## Measure a meaningful outcome

Monitoring should connect infrastructure signals to the user's task. Interface availability, error counters, loss, RTT and application response all provide different evidence. A device can be reachable while its disk is full and its service cannot write results. Include a check that exercises the expected content or operation.

A cumulative counter becomes a rate when you compare its change over a time interval. Handle resets and wrap behavior. A gauge describes a current level. A histogram or distribution reveals behavior that an average hides, such as the slowest request tail. Label units and sample intervals; "latency 40" is incomplete without milliseconds and context.

Logs describe events, metrics summarize numerical behavior and traces connect stages of an application request. Their usefulness depends on timestamps and correlation. Time synchronization and time-zone clarity are operational requirements. Store enough information to investigate an incident without turning telemetry into an unnecessary repository of credentials or private content.

Alert on conditions that matter and have an owner. Include a duration to avoid responding to every transient sample, but do not delay a critical service failure until its evidence is stale. An alert should name the affected service, time, viewpoint, likely impact and first diagnostic steps. Review noisy alerts rather than training yourself to ignore them.

## Worked example

CPU utilization rises to 90 percent while the dashboard still meets its response target. This can be a capacity warning rather than an immediate outage. Conversely, CPU remains low while every request times out due to a missing route. Service success rate and latency reveal the second incident more directly than CPU alone.

## Practice

Use the supplied local HTTP check script to record timestamp, success and elapsed time. Stop the practice server and observe the failure record, then restart it. Define a small alert rule based on repeated failures. Keep the test bounded and use only your isolated service.

## Common mistake

"No alert" is not evidence of health unless the monitoring path itself is working. Test the alert pipeline with a controlled failure.

## Evidence to keep

A small dashboard specification and an alert with a runbook. Reading: S53, S54.
