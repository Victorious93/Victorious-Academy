---
{
  "id": 3,
  "title": "Correlate endpoint, service, and network evidence",
  "tier": "Advanced",
  "references": [
    "S81"
  ],
  "quiz": [
    {
      "question": "What makes timestamps comparable?",
      "options": [
        "Sorting screenshots by filename alone",
        "Reusing one time for every event",
        "A shared timezone and preserved original values"
      ],
      "answer": 2,
      "explanation": "Timing conversions and source details make the sequence auditable."
    },
    {
      "question": "Which source contains the request identifier?",
      "options": [
        "The proxy record",
        "The denied flow alone",
        "The change calendar"
      ],
      "answer": 0,
      "explanation": "The proxy row contains R-107."
    },
    {
      "question": "What does the network denial support?",
      "options": [
        "Every previous connection was denied",
        "One recorded connection was denied",
        "A named framework caused the activity"
      ],
      "answer": 1,
      "explanation": "The evidence supports the measured control outcome."
    },
    {
      "question": "What can help explain a possible routine change?",
      "options": [
        "The report font family",
        "The name of a public scanner",
        "Approved deployment and service records"
      ],
      "answer": 2,
      "explanation": "Changes can be reconciled with expected deployment records."
    },
    {
      "question": "What should a responder preserve with raw evidence?",
      "options": [
        "The asset identity, collection scope, and relevant times",
        "A speculative conclusion alone",
        "Unrelated private material"
      ],
      "answer": 0,
      "explanation": "Context helps independent review of evidence."
    },
    {
      "question": "Which record could tie activity to R-107?",
      "options": [
        "An unrelated firewall screenshot",
        "An application trace using the same request ID",
        "A search result about another project"
      ],
      "answer": 1,
      "explanation": "Shared identifiers strengthen correlation."
    },
    {
      "question": "How should the case report describe the implicated tool?",
      "options": [
        "As definitively named by the generic alert",
        "As the cause of all events on the domain",
        "As unknown unless supported by further evidence"
      ],
      "answer": 2,
      "explanation": "The synthetic records show behavior without tool attribution."
    }
  ]
}
---

## In plain words

Several observations close together can guide a response. Build a timeline that shows where events agree, where they differ, and which connection between them still needs evidence.

## Learn

Choose a narrow time window and a specific asset. Record original timestamps, timezones, and comparable UTC values. A collector's receive time can differ from when an event took place on the host. Keep both if they are relevant. Confirm fields that identify the same system, such as a stable endpoint ID or a service request ID. Then establish which parts of the sequence each source could actually see.

A reverse proxy often records the request and response for an application, including an identifier when configured. An endpoint provides evidence about process behavior and the result of a local protection decision. A network control can record a permitted or denied flow. Use each source to answer its own question. A record of an outbound connection being denied confirms that one network decision. A full interpretation still needs the application context and any earlier observations.

## Going deeper

Compare with expected behavior during that window. A maintenance record or a known service restart may explain an unexpected status change. Confirm the changed process with an owner or deployment record when available. Keep evidence and attribution distinct. A behavior may resemble activity described in security tooling, but the observation needs more support before naming a tool or actor.

Write a narrow decision and a condition for revisiting it. A defender may prioritize review when related unexpected events affect a sensitive service and a response control activates. A named owner can gather additional evidence and follow the approved incident policy. Record exactly which controls reported a result and which data sources were missing. Store raw telemetry in the approved evidence location and use a redacted timeline for ordinary collaboration.

## Worked example

| UTC | Source | Synthetic observation |
|---|---|---|
| 14:20:04 | Proxy | Service P replied 500 to request R-107 |
| 14:20:06 | Endpoint | An unexpected child process on P was blocked |
| 14:20:08 | Network | An outbound connection from P was denied |
| 14:20:40 | Change calendar | No approved release was recorded in this window |

The cluster is concerning and supports a scoped review. The exercise leaves the tool identity unknown. The next question is whether the service and endpoint evidence include an identifier related to R-107.

## Practice

1. Copy the four observations into a timeline with timestamps and evidence source.
2. Add a hypothesis and an alternative explanation such as an undocumented deployment. Make both distinguishable from the measured events.
3. Ask for a service or endpoint record that can connect request R-107 to a specific execution context.
4. Write the exact scope of each control outcome. Identify earlier activity that remains outside the record's coverage.
5. Prepare a handoff stating observed facts, what remains uncertain, the person responsible, and the next evidence expected.

## Common mistake

Assigning a toolkit from the title of an alert. Start with verified behavior and let corroborating evidence determine how much attribution the record supports.

## References

- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
