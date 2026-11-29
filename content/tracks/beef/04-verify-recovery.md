---
{
  "id": 4,
  "title": "Restore and verify browser integrity",
  "tier": "Pro",
  "references": [
    "S81",
    "S170"
  ],
  "quiz": [
    {
      "question": "Which artifact should an owner deploy for recovery?",
      "options": [
        "Whichever asset is named in the alert",
        "A trusted release identified by the approved process",
        "A new unreviewed external script"
      ],
      "answer": 1,
      "explanation": "Known provenance supports recovery verification."
    },
    {
      "question": "What can keep old resources available on a client?",
      "options": [
        "A recorded timestamp alone",
        "An entirely unrelated domain's certificate",
        "Browser caches or a service worker"
      ],
      "answer": 2,
      "explanation": "Local state can persist after a server deployment."
    },
    {
      "question": "What makes a strong positive verification?",
      "options": [
        "Correct build, expected resources, and approved workflow success",
        "Only the removal of a notification",
        "A ticket whose title says recovered"
      ],
      "answer": 0,
      "explanation": "Integrity and function require measured evidence."
    },
    {
      "question": "Why preserve evidence before client cleanup?",
      "options": [
        "A cleaned profile automatically identifies the actor",
        "Cleanup may remove environment details needed by responders",
        "Cleanup replaces all other logs"
      ],
      "answer": 1,
      "explanation": "Original records can support the case and safe handoff."
    },
    {
      "question": "Which row remains under review?",
      "options": [
        "The confirmed clean workflow",
        "Every browser regardless of evidence",
        "The older profile still loading an unapproved asset"
      ],
      "answer": 2,
      "explanation": "Distinct environments can have different recovery status."
    },
    {
      "question": "Who should review identity actions after suspected exposure?",
      "options": [
        "The approved identity or incident owner",
        "Any viewer of a screenshot",
        "An unverified external sender"
      ],
      "answer": 0,
      "explanation": "The owner can make scoped account decisions safely."
    },
    {
      "question": "Which event supports reopening the issue?",
      "options": [
        "The recorder changes their display name",
        "An unapproved build or origin returns in the observed scope",
        "A new worksheet is printed"
      ],
      "answer": 1,
      "explanation": "A repeated integrity discrepancy is a measurable trigger."
    }
  ]
}
---

## In plain words

Bring the application back to a trusted state and show that ordinary workflows still run. Check both the deployment and the affected browser profiles because old resources may remain in a client's storage.

## Learn

Follow the service owner's incident response process. Preserve evidence about the affected build, script observations, policy reports, and any affected sessions before changes that could remove it. Identify the verified replacement artifact from the approved release process. Mark which deployments, routes, and client groups may have received the affected page so different teams can divide verification work by ownership.

Define acceptance tests for the recovered application. From a known clean profile, confirm the expected build and that ordinary approved page actions work. Check the expected script origins and the effective policy for the measured route. Where relevant, the account owner can verify approved session or authentication actions independently. Preserve a list of unresolved clients and the owner responsible for each follow-up.

## Going deeper

A browser can still request an older stored asset after server recovery. Service workers and local caches may affect which version is seen. Inspect the response build or asset identifiers relevant to the measured route and compare affected profiles under the organization's response process. Preserve important evidence before clearing storage or uninstalling a suspect extension. A clean profile confirms expected deployment behavior in that profile and supports comparison with other cases.

A close-out should include verified paths, evidence times, the actual release identifier, and the control changes. Assign a review period and a clear reopening condition. The team might monitor for the return of an unapproved script origin or deployment identifier in the affected scope. Record who reviews the resulting observations and who owns any unresolved client cleanup. Give your report enough specificity for another owner to verify the same recovery.

## Worked example

An owned training portal returns to approved build 13 after unexpected code was reported on build 14. A clean profile sees the correct scripts and approved read-only workflow. One previously affected profile continues to load an old asset. The team verifies the measured deployment and leaves the older client case open for owner-approved incident handling. Keep both observations visible in the matrix.

Use the requested asset and its observed release identifier in the follow-up record. That lets the client owner compare the resource with the trusted deployment and determine whether the outstanding discrepancy belongs to a cached asset or the current response.

## Practice

1. Write a matrix containing affected build, client profile, current scripts, expected workflow, time, and status.
2. Fill two rows from the synthetic example. Identify which row establishes the deployment's recovery and which needs follow-up.
3. Name one observation the owner should preserve before client cleanup.
4. Write an explicit positive workflow test and an origin or build integrity check for the next release.
5. Give the response owner a reopening criterion using an observed version, origin, or client state. Record which check would resolve the remaining case.

## Common mistake

Assuming a server recovery immediately changes every client's experience. Check the served release and relevant client state separately.

## References

- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
