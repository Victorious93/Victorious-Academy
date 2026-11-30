---
{
  "id": 3,
  "title": "Correlate browser policy and network observations",
  "tier": "Advanced",
  "references": [
    "S81",
    "S170",
    "S171"
  ],
  "quiz": [
    {
      "question": "Which row proves the recorded denial?",
      "options": [
        "The proxy event at 09:15:02",
        "The report-only event",
        "The clean run on its own"
      ],
      "answer": 0,
      "explanation": "The proxy row shows the outcome of that one request."
    },
    {
      "question": "Why record a policy's disposition?",
      "options": [
        "To hide the affected route",
        "To distinguish prospective violations from enforced actions",
        "To decide which browser is fastest"
      ],
      "answer": 1,
      "explanation": "Disposition describes what the policy was doing."
    },
    {
      "question": "What should stay fixed in a clean profile comparison?",
      "options": [
        "The entire original browser history",
        "All unapproved dependencies",
        "The intended route and verified application build"
      ],
      "answer": 2,
      "explanation": "Matching the relevant app and route narrows variables."
    },
    {
      "question": "What can a clean profile test conclude?",
      "options": [
        "It measured behavior for the clean setup and time",
        "It recovered every old session event",
        "It proved all extensions are safe"
      ],
      "answer": 0,
      "explanation": "The result is scoped to the conditions measured."
    },
    {
      "question": "What should stay private in a capture?",
      "options": [
        "Every observation timestamp",
        "Session credentials and sensitive unrelated content",
        "The synthetic version number"
      ],
      "answer": 1,
      "explanation": "Raw captures can contain live account information."
    },
    {
      "question": "Which field helps relate two records from different sources?",
      "options": [
        "The analyst's display settings",
        "A generic alert label",
        "A matching affected resource and initiator or event identifier"
      ],
      "answer": 2,
      "explanation": "Correlation fields make the link auditable."
    },
    {
      "question": "What remains open after a single denial?",
      "options": [
        "Other possible requests or code execution outside that observation",
        "Whether the recorded time is an integer",
        "Ownership of all browsers automatically"
      ],
      "answer": 0,
      "explanation": "One denied operation is bounded evidence."
    }
  ]
}
---

## In plain words

A record of a proposed policy violation and a record of a blocked network request answer different questions. Align the page, build, profile, and time before deciding what the browser or network control allowed.

## Learn

Start a timeline with UTC timestamps and stable identifiers. Establish the document origin, release or artifact, affected browser profile, and scope of collection. For browser policy events record the directive and disposition. For network entries record the operation, destination, and result. If you have an initiator or shared event identifier, record it. This makes it easier to distinguish two unrelated requests to similar destinations.

An enforced browser violation can provide evidence of an operation restricted by that policy. A report-only event provides information about a draft policy evaluation. Network denial evidence comes from another layer and is scoped to the observed request. A result at one layer may prompt a review at another. Track the coverage of each source so your report avoids assigning a result to a different time, path, or browser profile.

## Going deeper

An observed difference between two profiles might relate to client state, extensions, or configuration. Compare the same version and authorized route in an approved clean profile to narrow the question. A clean-profile result becomes another observation with its own setup. Retain the original affected profile evidence according to the case procedure. Check deployment records and owner changes before attributing differences to a compromised app.

Browser records can expose cookies, tokens, private paths, and unrelated information. Keep the original capture protected if the authorized response process requires it. Create a redacted timeline with the details needed for a decision. Include the source, time, build, and affected profile for each row. If the evidence shows only what a control tried to report, flag the need for an independent network or browser observation before making an outcome assertion.

## Worked example

| UTC | Synthetic observation |
|---|---|
| 09:15:00 | Portal build 14 returns the expected document |
| 09:15:01 | A report-only script rule records an unexpected origin |
| 09:15:02 | A proxy denies one request to that origin |
| 09:16:18 | A clean profile on build 14 loads the expected resources |

The proxy record confirms a specific denial. The report-only event helps reconstruct the context. The clean comparison narrows the range of likely explanations but is a separate test.

## Practice

1. Mark which row identifies build, policy disposition, measured network result, and comparison.
2. Name the identifiers needed to link the first two browser records to the denied request.
3. Write one alternative hypothesis, such as an extension affecting the original profile. Identify what additional authorized evidence would help.
4. Redact a timeline for an internal coordination note and list which raw fields should stay private.
5. State the evidence limit for other requests and what your team would inspect next.

## Common mistake

Assigning one blocked operation to every observed event. Keep the effect of each control tied to the request it actually recorded.

## References

- [MDN report-only policy header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
