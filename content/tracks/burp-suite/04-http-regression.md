---
{
  "id": 4,
  "title": "Write a reproducible HTTP regression check",
  "tier": "Pro",
  "references": [
    "S164",
    "S165",
    "S81",
    "S175"
  ],
  "quiz": [
    {
      "question": "What pair of cases supplies useful baseline coverage?",
      "options": [
        "Two random external web pages",
        "One unrelated status code",
        "A known present and a known absent resource"
      ],
      "answer": 2,
      "explanation": "Expected success and expected error give complementary checks."
    },
    {
      "question": "What is the verdict when both paths produce 404?",
      "options": [
        "The known-file case fails and the absent-file case passes",
        "Both pass",
        "Both are confirmed successful visits to the known file"
      ],
      "answer": 0,
      "explanation": "Each observation is compared with its own expectation."
    },
    {
      "question": "What can a second client corroborate?",
      "options": [
        "The states of every external service",
        "The response for the same local request",
        "Every browser's trust configuration"
      ],
      "answer": 1,
      "explanation": "An independent client can verify a scoped result."
    },
    {
      "question": "Why retain the origin and port in notes?",
      "options": [
        "They replace the request path",
        "They change the result automatically",
        "They identify which listener the evidence describes"
      ],
      "answer": 2,
      "explanation": "The destination ties the report to the correct service."
    },
    {
      "question": "What should owner follow-up inspect after an unexpected known-file 404?",
      "options": [
        "The fixture's document root and file path",
        "An unrelated external server",
        "The display size of the terminal"
      ],
      "answer": 0,
      "explanation": "Those settings determine whether the fixture can serve the file."
    },
    {
      "question": "Which evidence can be shared in this practice report?",
      "options": [
        "A real bearer token",
        "Synthetic marker and measured status for the exact path",
        "Every browser session"
      ],
      "answer": 1,
      "explanation": "Minimal scoped evidence protects sensitive fields."
    },
    {
      "question": "What does a passing regression record prove?",
      "options": [
        "Every web application policy is correct",
        "An unrelated server passed its functions",
        "The two measured local requests matched their expected behavior"
      ],
      "answer": 2,
      "explanation": "The record supports the exact verified cases."
    }
  ]
}
---

## In plain words

A regression check records behavior that should survive a change. Take an expected success and an expected error. Verify that each matching request still gives the planned response.

## Learn

Use the local fixture from [lesson 1](#track/burp-suite/1). Define an expected successful request to `/status.txt` and an expected absence at `/missing.txt`. Include the fixed target and method and name the exact marker that identifies success. Create a row for each case before observing the results so a later status is judged against its own expectation.

Capture one exchange in Proxy history and repeat it in Repeater. Use a second client such as curl as a cross-check if an observation looks surprising. From another local terminal, run `curl --noproxy 127.0.0.1 -sS -D - http://127.0.0.1:18080/status.txt` for the known result. You can change the path to `/missing.txt` for the second case. Keep the two observations separate so a reviewer can distinguish expected success and expected error.

## Going deeper

A useful handoff gives the owner a way to reproduce the case, identifies the conditions used, and records where the result ends. If the previously expected resource becomes unavailable, check the configured document root, process identity, and exact path. A change in the status could indicate a new response or could come from a different listener. Your verification should connect the response to the intended service. Add a known control to identify broader service issues.

Keep a short report for ordinary coordination. Method, target, path, response status, relevant headers, and synthetic marker are usually enough for this exercise. More sensitive projects may require restricted raw evidence. Redact secrets and keep timing and scope visible. Record which specific case failed and the next owner-side verification you expect. This makes your regression note useful to a person who has never seen the original proxy project.

## Worked example

The test owner expects `200` for the known file and `404` for the absent file. Both return `404`. The positive case fails and the negative case passes. Inspect whether the known file is in the configured root. The next observation from the same listener can show whether restoring the correct fixture path resolved the failed case.

For a second measurement, record whether the client used the proxy or connected directly. That detail helps explain a response that differs across the two clients. A direct loopback comparison can isolate the known fixture from proxy history and browser behavior.

## Practice

1. Write the two expectations using the exact local destination.
2. Perform the checks with Burp and curl or use fictional records with the outcomes in the worked example.
3. For each record, include the request settings, expected result, observed response, and pass or fail.
4. Give a teammate a redacted report and ask them to identify which check they should repeat first if a future deployment changes the result.
5. Stop the local fixture and retain the worksheet. Mark any result simulated when you used the case study instead of a live service.

## Common mistake

Reporting every expected error as a bug. Decide the expected behavior for each case before reading the result.

## References

- [Burp Proxy HTTP history](https://portswigger.net/burp/documentation/desktop/tools/proxy/http-history)
- [Burp Repeater](https://portswigger.net/burp/documentation/desktop/tools/repeater)
