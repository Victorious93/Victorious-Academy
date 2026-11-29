---
{
  "id": 2,
  "title": "Stage and verify Content Security Policy",
  "tier": "Intermediate",
  "references": [
    "S170",
    "S171"
  ],
  "quiz": [
    {
      "question": "Which directive governs script sources here?",
      "options": [
        "base-uri",
        "object-src",
        "script-src"
      ],
      "answer": 2,
      "explanation": "The script directive describes which scripts can run under the policy."
    },
    {
      "question": "Which directive covers ordinary fetch connections?",
      "options": [
        "connect-src",
        "img-src",
        "font-src"
      ],
      "answer": 0,
      "explanation": "The connection directive applies to fetch and related browser APIs."
    },
    {
      "question": "What does a report-only violation establish?",
      "options": [
        "The operation was necessarily blocked",
        "The proposed policy would restrict that operation if enforced",
        "The app's deployed code changed"
      ],
      "answer": 1,
      "explanation": "Report-only collects prospective violations."
    },
    {
      "question": "What fits a positive policy check?",
      "options": [
        "Every unapproved origin works",
        "The policy stays undocumented",
        "Expected routes and resources still function"
      ],
      "answer": 2,
      "explanation": "Legitimate application behavior needs its own verification."
    },
    {
      "question": "What should accompany a new source allowance?",
      "options": [
        "An approved owner and a narrowly defined business need",
        "Any unrelated reported hostname",
        "A change to every applicable directive"
      ],
      "answer": 0,
      "explanation": "A specific requirement keeps the policy reviewable."
    },
    {
      "question": "Why review artifact integrity too?",
      "options": [
        "Policy makes every script secure automatically",
        "Approved origins may serve unexpected build content",
        "The same origin guarantees owner approval"
      ],
      "answer": 1,
      "explanation": "Content provenance and source policy are separate controls."
    },
    {
      "question": "What establishes a useful enforcement gate?",
      "options": [
        "One browser screenshot has the right colors",
        "The header was typed in a worksheet",
        "Expected functionality passes and recorded violations have been reviewed"
      ],
      "answer": 2,
      "explanation": "Deployments require tested behavior and policy evidence."
    }
  ]
}
---

## In plain words

Content Security Policy gives a browser rules about which resources and operations a page should use. Write rules that match your application's expected behavior, observe their impact in a staging environment, then verify an enforced policy.

## Learn

Begin with an owned training page that uses same-origin scripts and an API at its own origin. An illustrative policy uses `default-src 'self'`, `script-src 'self'`, `connect-src 'self'`, `object-src 'none'`, and `base-uri 'self'`. The script directive governs script sources. The connection directive covers mechanisms such as fetch and WebSocket. Different resource categories can use different directives, so map expected behavior to the relevant directive before distributing a new policy.

An owner may start with a `Content-Security-Policy-Report-Only` response header on an approved staging environment. It records prospective policy violations. The enforcement header is `Content-Security-Policy`. Read the event disposition and the surrounding evidence when determining which operations were prevented. A centralized reporting environment should use reviewed access and retention controls because report fields can reveal sensitive application URLs and context.

## Going deeper

Source restrictions help narrow which scripts the browser accepts. They also need support from a trustworthy deployment path. Review changes to package dependencies, build output, and distribution locations. Keep approvals narrow to the specific requirement. A future app that needs inline code may need a carefully managed nonce or hash design that is tested against its build process and server response.

Use positive and negative policy checks. Positive cases verify that the authorized page renders, expected scripts load, and ordinary features keep working. A negative case can use a synthetic record of an unapproved script against the stated policy. Record the exact effective directive and whether reporting or enforcement was expected. If a legitimate page needs an extra source, gather the owner's requirement and verify the least broad rule that fits it. This makes future policy changes easier to audit.

Check the policy on the response for the exact document. A reverse proxy and application can both set headers, and error or redirect responses can use distinct configurations. Save the measured response policy with the route and release identifier.

## Worked example

This policy is a staging example for the simple same-origin page.

```http
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'
```

The worksheet shows an external script origin would violate `script-src`, and the expected local script matches the rule. Use both observations when proposing enforcement and include a service health check for the ordinary page functions.

## Practice

1. Write down an approved script origin, the expected API destination, and a synthetic unexpected script origin.
2. Identify relevant directives for each. Predict the outcomes when the same proposed policy is used first for reporting and then for enforcement.
3. Design a rollout gate that includes approved functions and a reviewed set of violations.
4. Write an owner-approved rollback condition for a required feature that stops working.
5. Set a separate check for dependency integrity. Identify the build record you would use even after the source policy passes.

## Common mistake

Reading a report-only event as a completed block. Use the recorded disposition and network outcome when describing what happened.

## References

- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [MDN report-only policy header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only)
