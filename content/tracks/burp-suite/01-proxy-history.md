---
{
  "id": 1,
  "title": "Inspect one exchange in Proxy history",
  "tier": "Beginner",
  "references": [
    "S164",
    "S166",
    "S175"
  ],
  "quiz": [
    {
      "question": "Which result confirms the known fixture response?",
      "options": [
        "A favicon gets 404",
        "The proxy listener starts",
        "The intended GET produces 200 and the marker"
      ],
      "answer": 2,
      "explanation": "The status and known content apply to the intended path."
    },
    {
      "question": "How should the scope describe this lab?",
      "options": [
        "The exact local origin and port",
        "Every host found in browser history",
        "An unspecified private address range"
      ],
      "answer": 0,
      "explanation": "The loopback origin identifies the authorized fixture."
    },
    {
      "question": "What does a history display filter do?",
      "options": [
        "Starts a remote server",
        "Shows selected rows of recorded traffic",
        "Deletes every other request on the machine"
      ],
      "answer": 1,
      "explanation": "Filters affect which items in the view are displayed."
    },
    {
      "question": "How do you identify an automatic icon request?",
      "options": [
        "Select the last row without reading it",
        "Use only the browser window name",
        "Check its path and time separately from the intended file"
      ],
      "answer": 2,
      "explanation": "A distinct request path is evidence of a different exchange."
    },
    {
      "question": "Why use a fresh project and browser profile?",
      "options": [
        "To reduce the chance of capturing unrelated sensitive sessions",
        "To gain access to additional external targets",
        "To change the synthetic status code"
      ],
      "answer": 0,
      "explanation": "A clean context keeps unrelated credentials out of the lab."
    },
    {
      "question": "Which field belongs in a short report?",
      "options": [
        "A complete session cookie",
        "Method and path for the observed response",
        "The private token from another request"
      ],
      "answer": 1,
      "explanation": "Evidence can be shared without live credentials."
    },
    {
      "question": "Which address keeps the practice service local?",
      "options": [
        "A publicly advertised name",
        "The owner's external firewall address",
        "127.0.0.1"
      ],
      "answer": 2,
      "explanation": "The IPv4 loopback address limits connections to the local machine."
    }
  ]
}
---

## In plain words

A browser makes requests for the page, its assets, and sometimes extra files. Proxy history lets you find a particular exchange and check exactly what the server returned.

## Learn

Create a clean Burp Suite project and use Burp's built-in browser for this exercise. Its browser is configured to talk through Burp Proxy. Start a known local HTTP fixture and set the project's scope to `http://127.0.0.1:18080`. Use the scope filter to show the relevant rows. Display filters affect visibility. Review request handling separately if your setup requires dropping traffic outside your authorized target.

With interception off, browse to `/status.txt` on that origin. Locate the matching `GET` in Proxy HTTP history and inspect the request target, response status, and response body. The path identifies the file being requested and the method identifies the kind of request. The synthetic body marker gives an application-level check in addition to the success status. Different rows may belong to the browser's automatic favicon or related requests.

## Going deeper

Be explicit about what a record proves. Finding a row for a browser navigation gives evidence about that exchange. Seeing a `404` on a different path can be consistent with the intended request succeeding. Record method, destination, port, path, time, and status as a group. If you need to compare another request later, preserve the approved origin and note any differences in the client, target, or timing.

Keep personal accounts out of the proxy project. HTTP traffic can contain session cookies, credentials, and private query or body data. The exercise uses a temporary directory with a single harmless file. A clean browser profile and local fixture reduce the amount of data the project can accidentally collect. When sharing an approved report, retain the short evidence needed to explain the result and store any raw record according to the owner's process.

## Worked example

The local fixture responds to `GET /status.txt` with `200` and body `academy-http-ok`. A browser may also request a favicon and receive a `404`. Those are separate exchanges. A good note records the positive result with the exact path and labels the favicon row as unrelated to the file verification.

## Practice

Check that port 18080 is free on your own machine, then serve the temporary file.

```sh
lab_dir=$(mktemp -d) &&
printf 'academy-http-ok\n' > "$lab_dir/status.txt" &&
python3 -m http.server 18080 --bind 127.0.0.1 --directory "$lab_dir"
```

1. Visit `http://127.0.0.1:18080/status.txt` in Burp's browser.
2. In HTTP history, locate the expected request. Record its method, target, path, status, and marker.
3. If a related asset request appears, record how you identified its separate path. If Burp is unavailable, draw a mock table using both rows in the worked example and label it as simulated data.
4. Stop the foreground server with Ctrl+C. Keep the synthetic worksheet if you want to use it in the next lesson.

## Common mistake

Taking the last item in the table as the right one. Match the row to the action and route you intended to observe.

## References

- [Burp Proxy HTTP history](https://portswigger.net/burp/documentation/desktop/tools/proxy/http-history)
- [Burp Target scope](https://portswigger.net/burp/documentation/desktop/tools/target/scope)
