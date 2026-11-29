---
{
  "id": 2,
  "title": "Verify a local TCP listener",
  "tier": "Intermediate",
  "references": [
    "S161",
    "S162",
    "S175"
  ],
  "quiz": [
    {
      "question": "What does -sT ask the OS to do?",
      "options": [
        "Start a server",
        "Edit the firewall",
        "Establish TCP connections"
      ],
      "answer": 2,
      "explanation": "Connect mode uses ordinary TCP connections."
    },
    {
      "question": "Why choose IPv4 loopback?",
      "options": [
        "To confine the fixture listener to the local machine",
        "To expose the fixture on the WAN",
        "To test UDP"
      ],
      "answer": 0,
      "explanation": "Loopback limits access to the tester's own host."
    },
    {
      "question": "What supports the application identity?",
      "options": [
        "The service label alone",
        "Its owner process and expected response marker",
        "Its port number alone"
      ],
      "answer": 1,
      "explanation": "The local record and real response corroborate the application."
    },
    {
      "question": "What does -oX create?",
      "options": [
        "A new connection listener",
        "A copy of a remote password",
        "An XML result file"
      ],
      "answer": 2,
      "explanation": "The option writes structured inventory results."
    },
    {
      "question": "How should you handle an occupied practice port?",
      "options": [
        "Choose free ports and update both commands consistently",
        "Terminate the unrelated service",
        "Report the port as the intended fixture"
      ],
      "answer": 0,
      "explanation": "A free pair preserves the scope and prediction."
    },
    {
      "question": "What is the expected post-cleanup observation?",
      "options": [
        "The alternate port becomes open automatically",
        "The fixture port closes if no other listener starts",
        "The address changes to an IPv6 literal"
      ],
      "answer": 1,
      "explanation": "Removing the listener changes its measured TCP state."
    },
    {
      "question": "Why write the protocol with the port number?",
      "options": [
        "The address becomes a hostname",
        "All scans are UDP by default",
        "TCP and UDP use distinct port namespaces"
      ],
      "answer": 2,
      "explanation": "A numbered endpoint requires its protocol."
    }
  ]
}
---

## In plain words

A service listens on a port. Start a tiny web server you control, measure its port, and stop it. The change gives you a practical way to learn what a TCP inventory reports.

## Learn

Nmap's TCP connect mode, `-sT`, asks the operating system to open TCP connections. A completed connection supports an open-port finding. A TCP refusal commonly supports a closed finding, and unanswered attempts may indicate filtering. The exact scan type, reason, and observation point belong next to the port state. An application or system can record the connection attempt, so include it in the authorized measurement scope.

Use `-p` to name the two ports you intend to check. Check that 18080 and 18081 are free using `ss -ltn` and choose other free high ports if either belongs to an existing process. In this lab Python serves a temporary directory containing a single file. Explicitly binding to IPv4 loopback keeps it local. Run the foreground service in one terminal and keep the second terminal for the measurements.

## Going deeper

A scanner's service label can come from a database that maps familiar port numbers to names. Confirm application identity independently. Here you can compare the known Python process, the listener address, and the response marker. On an administered system, compare service-manager or package evidence to the inventory response. Keep the measurement separate from conclusions about what software runs and whether it is allowed.

A port number has a distinct meaning with a transport protocol and destination address. Checking `18080/tcp` at IPv4 loopback says nothing by itself about UDP or a remote IPv6 interface. Apply that rule when designing a baseline comparison. A fixed protocol and address family prevent a difference from being explained by a change in the measurement setup. Store a timestamp and an output name for each run.

## Worked example

While the fixture runs, expect port 18080 to report open and 18081 to report closed on your loopback interface. Later the same fixture port should close after you stop its process. If another local program listens on either port unexpectedly, record the observation, verify ownership, and choose an unused pair for a controlled repeat.

## Practice

Start the fixture on your own Linux machine.

```sh
lab_dir=$(mktemp -d) &&
printf 'academy-ok\n' > "$lab_dir/status.txt" &&
python3 -m http.server 18080 --bind 127.0.0.1 --directory "$lab_dir"
```

In another terminal check the marker and save the running inventory.

```sh
curl --noproxy 127.0.0.1 --fail http://127.0.0.1:18080/status.txt
nmap -n -sT -p 18080,18081 -oX nmap-local-running.xml 127.0.0.1
```

Read the marker and save both port observations with their time. Stop the foreground Python process with Ctrl+C. Repeat the same command using `nmap-local-stopped.xml` as the output filename. Leave the first file available so you can compare precisely. Record whether you changed the service and which part of the result you predicted. If you cannot run the lab, build the same two-row comparison from the worked example and label it as a simulated result.

## Common mistake

Serving an entire home directory or binding the fixture to every interface. Keep the document root small and verify the local bind address before testing.

## References

- [Nmap TCP connect scan](https://nmap.org/book/scan-methods-connect-scan.html)
- [Nmap XML output](https://nmap.org/book/man-output.html)
- [Python http.server](https://docs.python.org/3/library/http.server.html)
