---
{
  "id": 3,
  "title": "Compare responses and verify a cache policy",
  "tier": "Advanced",
  "references": [
    "S167",
    "S176"
  ],
  "quiz": [
    {
      "question": "What is the intended policy addition?",
      "options": [
        "A 404 on the receipt",
        "Cache-Control: no-store on the successful receipt",
        "A different request target"
      ],
      "answer": 1,
      "explanation": "The requirement concerns one response header on the known route."
    },
    {
      "question": "What does no-store direct caches to do?",
      "options": [
        "Keep the result forever",
        "Change the request method",
        "Avoid storing the response"
      ],
      "answer": 2,
      "explanation": "The directive concerns storage of the response."
    },
    {
      "question": "What can no-cache permit?",
      "options": [
        "Storage with revalidation before reuse",
        "Unconditional reuse",
        "Permanent deletion of the route"
      ],
      "answer": 0,
      "explanation": "Revalidation is required before reuse."
    },
    {
      "question": "What other fields help verify this policy change?",
      "options": [
        "The browser window color",
        "The expected path, status, and body",
        "The file system's free space"
      ],
      "answer": 1,
      "explanation": "These fields link the policy to the intended response."
    },
    {
      "question": "Why check a separate control resource?",
      "options": [
        "Presume it inherits the same policy",
        "Change the receipt's method",
        "Confirm its intended policy independently"
      ],
      "answer": 2,
      "explanation": "Each resource may have distinct policy goals."
    },
    {
      "question": "What can one response conclusively show?",
      "options": [
        "The policy value reported for that exchange",
        "Identical behavior by every intermediary",
        "The success of every app route"
      ],
      "answer": 0,
      "explanation": "A single exchange supports a scoped claim."
    },
    {
      "question": "Which result should keep the receipt case open?",
      "options": [
        "Both expected cases pass",
        "The new header appears on an unrelated 404",
        "The expected marker and new policy appear together"
      ],
      "answer": 1,
      "explanation": "An unrelated response cannot satisfy the intended path and success criteria."
    }
  ]
}
---

## In plain words

A response can keep the same body while its instructions to caches change. Compare two records of the same request to find the policy change and verify the application still returns the expected result.

## Learn

Use a fictional receipt route to practice. The owner expects `GET /demo-receipt` to return a synthetic receipt and include `Cache-Control: no-store`. The prior response lacks that directive. The new response should still be successful and contain the same marker. Inspect the records in a plain text editor or in Burp Comparer by adding the two synthetic excerpts as separate entries. Words or bytes can highlight different kinds of change.

`no-store` directs HTTP caches to avoid storing the response. `no-cache` allows storage but requires revalidation before reuse. Use the appropriate directive for the owner's stated requirement. Read the request and response together. A new header found on an unrelated error response is evidence for that different response, and you still need the expected path and successful body.

## Going deeper

A policy observed in a single response is the policy expressed on that exchange. Understanding how a browser, service worker, or intermediary handled it may require its own authorized evidence. Be precise about whether you measured a response header or observed actual cache behavior. A source such as a controlled second request at the same vantage can answer a different operational question from just comparing two records.

Before declaring a deployment change verified, compare known conditions. Record the same method and path, target environment, time, expected status and body, and measured header value. Date differences and unrelated headers might be incidental to this check. Verify a separate positive control for another resource when the owner needs assurance that it keeps its intended cache behavior.

## Worked example

| Field | Before | After |
|---|---|---|
| Request | GET /demo-receipt | GET /demo-receipt |
| Status | 200 | 200 |
| Cache-Control | absent | no-store |
| Body | receipt-demo-01 | receipt-demo-01 |

Your verification record says the known successful receipt now declares the owner's no-store policy. It also states exactly which route you observed so the team can repeat the check and decide which other responses need their own evidence.

## Practice

1. Copy the two synthetic records into a local worksheet and mark the header as the intended difference. Compare them using Burp Comparer or your editor.
2. Define an acceptance criterion containing the expected path, status, marker, and header.
3. Replace the after row in your worksheet with a hypothetical `404` that still carries `Cache-Control: no-store`. Explain which checks fail and which observation remains true.
4. Write a separate control for a static resource with a different policy. Describe how you would capture the evidence from a service you own.
5. Add a short explanation of what further evidence would support a statement about observed cache behavior.

## Common mistake

Closing the change based on a matching header somewhere in history. Check the exact response and all the relevant expected fields.

## References

- [Burp Comparer](https://portswigger.net/burp/documentation/desktop/tools/comparer)
- [MDN Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
