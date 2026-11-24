---
{
  "id": 46,
  "title": "Web tools curl OpenSSL and Burp",
  "level": 8,
  "visual": null,
  "references": [
    "S40",
    "S41",
    "S92"
  ],
  "quiz": [
    {
      "question": "Why use a separate browser profile for an intercepting proxy?",
      "options": [
        "Its certificate trust and traffic are sensitive",
        "It eliminates target authentication",
        "It increases Ethernet capacity"
      ],
      "answer": 0,
      "explanation": "A test CA and proxied sessions should not silently affect ordinary browsing."
    },
    {
      "question": "What does changing only /health to /missing help teach?",
      "options": [
        "How to change the server's subnet",
        "How request path affects application response",
        "How to bypass TLS"
      ],
      "answer": 1,
      "explanation": "A controlled one-variable change clarifies HTTP semantics."
    },
    {
      "question": "Can a proxy pause make a healthy target appear stalled?",
      "options": [
        "Yes",
        "No",
        "Only for DNS"
      ],
      "answer": 0,
      "explanation": "The observation path itself can hold or change a request."
    }
  ]
}
---

## Learn

Inspect an HTTP exchange. Understand where a proxy sits. Keep a practice browser's certificate trust separate from your normal browsing profile.

## Inspect the application boundary

curl makes explicit requests and reports response data and timing. OpenSSL tools help inspect certificates and TLS behavior. Burp Suite provides a proxy and request-analysis workflow. For this course, the target is the local practice application, and the learning goal is understanding headers, cookies, status codes and trust boundaries.

A proxy can change the path and observation point. Plain HTTP can be inspected directly. Intercepting HTTPS in a test browser typically involves that browser trusting the test proxy's certificate authority. That trust is powerful; use a separate practice profile or Burp's dedicated browser and avoid unrelated accounts or sensitive browsing in it. Remove the practice trust when the exercise is finished.

Do not confuse a proxy response with the target response. Record whether the request reached the target and whether a pause or intercept rule held it. Browser caching and redirects can produce more requests than the first page URL suggests. Use a fresh test state when comparing results.

## Worked procedure

On the machine that runs the bundled local teaching server, start it on loopback port 8765. Inspect its known route directly:

```bash
python3 labs/local_service.py
curl -i --max-time 3 http://127.0.0.1:8765/health
```

The expected body includes `victorious-course-ok`. Open the same URL in the practice browser. In Burp, observe the request in HTTP history, send that request to Repeater and resend it unchanged. Then change only the path to `/missing` and compare status and body. No exploit is required to learn how the transaction works.

## Practice

Complete Lab 21's local web observation. Identify the method, path, response status and expected marker. Explain what would change if a real TLS terminator sat between browser and application. Close the server and restore the practice proxy settings afterward.

## Common mistake

Suppressing certificate errors hides evidence about identity and trust. Fix the intended name, trust chain and time rather than making verification permanently optional.

## Evidence to keep

A sanitized request/response pair and a proxy-path drawing. Reading: S40, S41, S92.
