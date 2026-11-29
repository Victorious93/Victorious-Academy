---
{
  "id": 2,
  "title": "Repeat a known read-only request",
  "tier": "Intermediate",
  "references": [
    "S164",
    "S165",
    "S166"
  ],
  "quiz": [
    {
      "question": "What should you inspect in the Repeater tab first?",
      "options": [
        "The exact loopback destination",
        "The title of an unrelated site",
        "The visual theme"
      ],
      "answer": 0,
      "explanation": "The target controls where Repeater connects."
    },
    {
      "question": "What should change between the two lab requests?",
      "options": [
        "The connection target",
        "The path",
        "The HTTP method"
      ],
      "answer": 1,
      "explanation": "The path difference is the independent variable."
    },
    {
      "question": "What response do you expect for the missing file?",
      "options": [
        "200 with the success marker",
        "A successful remote redirect",
        "404"
      ],
      "answer": 2,
      "explanation": "The local fixture reports the deliberately absent file."
    },
    {
      "question": "Why repeat the known-good request after the other one?",
      "options": [
        "Check that the positive case still works",
        "Make both paths return the same result",
        "Erase the prior response"
      ],
      "answer": 0,
      "explanation": "The repeat supplies an independent control for fixture health."
    },
    {
      "question": "Which header can change incidentally?",
      "options": [
        "The policy value specifically under test",
        "Date",
        "The chosen path"
      ],
      "answer": 1,
      "explanation": "Response dates can vary between otherwise equivalent observations."
    },
    {
      "question": "What should you check if both paths return 404?",
      "options": [
        "Every external site you can reach",
        "The number of tabs in Burp",
        "The configured document root and listener ownership"
      ],
      "answer": 2,
      "explanation": "Owner-side records establish where the fixture looks for files."
    },
    {
      "question": "Which evidence supports a useful comparison?",
      "options": [
        "Matching method and target with an explicit path change",
        "Two screenshots without URLs",
        "A list of status codes without request details"
      ],
      "answer": 0,
      "explanation": "The controlled conditions tie a response difference to the intended change."
    }
  ]
}
---

## In plain words

Repeater sends an HTTP request again so you can compare the result. Hold the target steady and change one harmless input at a time.

## Learn

Run the local server from [lesson 1](#track/burp-suite/1) and use the successful `GET /status.txt` in Proxy HTTP history. Send it to Repeater. Review the tab's destination and confirm the host and port match `127.0.0.1:18080`. The request's `Host` field is part of the HTTP message. It is useful to verify separately from the Repeater connection target. For this exercise keep redirect following disabled so the response comes directly from the selected request.

Send the original request and note its status and body. Duplicate the tab and change the request path to `/missing.txt`. Keep the method, target, and ordinary request headers steady. Predict the result then send the changed request once. Repeat the original afterwards as a positive control. With a local static file fixture the intended differences are easy to interpret.

## Going deeper

A controlled comparison needs to name the variable and the observed behavior. Different status codes on the two routes support a path-specific difference when the destination and method match. The `Date` header can change naturally, and response sizes depend on the body. Timing can also depend on connection reuse, host load, and the current state of the client. Use the fields that answer your question instead of treating every difference as a failure.

Record the conditions that would make your result ambiguous. For example, two unexpected `404` responses could mean the file is absent, the expected directory was changed, or another listener answered. A check in the local terminal can verify which process owns the listener and which folder it serves. Protect the proxy record even when it came from an authorized exercise. Keep only the relevant observations in the report and label synthetic examples as such.

## Worked example

Both requests reach the same fixture. `GET /status.txt` returns `200` with `academy-http-ok`. `GET /missing.txt` returns `404` without that marker. The original request succeeds again. That sequence supports a specific difference between a present and absent file. If the requested path and the target changed together, you would need to repeat the comparison in controlled conditions.

## Practice

1. Capture or reconstruct the positive exchange using the lesson fixture and verify its target.
2. Create a second request whose path is the only intentional change. Predict the expected status before observing it.
3. Repeat the first request after the second observation. Record all results in time order with method, path, target, and marker where applicable.
4. If working offline, use the worked example and write one example of an invalid comparison. Explain which additional variables would prevent a useful conclusion.
5. Write one owner-side check for an unexpected result, such as opening the configured document root locally and comparing the requested file name.

## Common mistake

Editing several request attributes before reading the first result. Pin the purpose and target, then change just the input you are trying to understand.

## References

- [Burp Repeater HTTP messages](https://portswigger.net/burp/documentation/desktop/tools/repeater/http-messages)
- [Burp Target scope](https://portswigger.net/burp/documentation/desktop/tools/target/scope)
