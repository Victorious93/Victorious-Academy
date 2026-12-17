---
{
  "id": 54,
  "title": "Integrate Pi ESP32 and a learning dashboard",
  "level": 9,
  "visual": null,
  "references": [
    "S97",
    "S103",
    "S106"
  ],
  "quiz": [
    {
      "question": "What should a dashboard show after a device disconnects?",
      "options": [
        "A clear failed or stale state",
        "A fabricated healthy reading",
        "An unchanged value labeled current forever"
      ],
      "answer": 0,
      "explanation": "The last known value needs freshness context and actual failure evidence."
    },
    {
      "question": "Should a read-only telemetry collector automatically gain shell control?",
      "options": [
        "Only when on a private LAN",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Observation and control require separate authority."
    },
    {
      "question": "Does a simulated endpoint verify electrical compatibility?",
      "options": [
        "Yes",
        "Only if the UI looks realistic",
        "No"
      ],
      "answer": 2,
      "explanation": "Simulation can test software behavior while leaving physical properties unverified."
    },
    {
      "question": "In the lab record, what did the collector's exit status 1 tell you?",
      "options": [
        "That the service is down now",
        "That at least one check failed, not when or for how long",
        "That the URL was not allowed"
      ],
      "answer": 1,
      "explanation": "The JSON lines show when the failures happened."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many checks failed in the lab record?",
      "answer": [
        "6"
      ],
      "explanation": "Checks from 10:13:23 to 10:13:28 were refused."
    },
    {
      "question": "A board loses power during the run. How will the collector's failed checks most likely end?",
      "options": [
        "At the 3-second timeout, because nothing is there to refuse the connection",
        "With Connection refused",
        "With HTTP 404"
      ],
      "answer": 0,
      "explanation": "A refusal needs a running host to answer; a silent board leaves only the timeout."
    },
    {
      "question": "Why did the lab wait for one successful check before starting the record?",
      "options": [
        "The collector needs a warm-up",
        "To hide failures",
        "So start-up delay is not recorded as an outage"
      ],
      "answer": 2,
      "explanation": "The service took about 7 seconds to start answering in the lab."
    },
    {
      "question": "Which addresses will the course collector accept?",
      "options": [
        "Any URL, through the configured proxy",
        "Literal loopback or private-network http addresses only",
        "Only HTTPS addresses"
      ],
      "answer": 1,
      "explanation": "It refuses names, public addresses and redirects."
    },
    {
      "type": "multi",
      "question": "Which should a dashboard show after the last check failed?",
      "options": [
        "That the device is failing now",
        "The time of the last successful check",
        "The last healthy value labelled as current",
        "That the record is simulated, if it is"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "Old data must be labelled as old."
    }
  ]
}
---

## Learn

Trace an embedded system end to end. Keep control paths separate from telemetry. Demonstrate recovery after a device disconnects.

## Build a small observable system

An integrated project can use an ESP32 as a simple telemetry endpoint and a Pi or PC as collector and dashboard host. Begin with the non-sensitive `/health` endpoint before adding sensors or commands. Record device identity, address, service path and expected response. Stable naming or a reservation prevents an address change from looking like a firmware failure.

The included collector reads a user-specified local lab HTTP URL with a timeout and a bounded response size, then records timestamp, outcome and latency. It is a practice polling tool, not a production identity system. For deployment beyond the isolated lab, add authenticated TLS, per-device permissions, integrity checks and a maintained update path.

Separate observation from control. A dashboard that displays uptime should not need authority to reboot the device or run shell commands. If you later add control, define allowed operations, authentication, replay handling, rate limits and audit records. A compromised sensor should not become unrestricted access to the collector.

## Worked system

ESP32 joins the test AP and exposes the health marker. The collector reaches it from an allowed segment and records successful reads. Disconnecting the board produces a clear timeout record rather than a fabricated healthy value. Reconnection creates fresh evidence. The dashboard should label old data as old instead of silently presenting the last result as current.

## Worked example

No ESP32 or Raspberry Pi was available when this lesson was revised, so this record is simulated: the teaching service on `vn-server` plays the board's health endpoint, and the course collector runs on `vn-client` as it would on the Pi or PC. The collector, `tools/collector.py`, accepts only literal loopback or private-network `http` addresses, does not use a proxy or follow redirects, waits at most 3 seconds and reads at most 64 KiB. It prints one JSON line per check and exits 0 only if every check succeeded.

Run this as root in the disposable VM from the `labkit` directory. It waits until the service answers, starts 12 checks one second apart, stops the service after about 2.5 seconds, starts it again 2 seconds later and prints the record:

```sh
python3 labs/netlab.py up
start() { ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8765 >/dev/null 2>&1 & SVC=$!; }
ready() { for i in $(seq 20); do ip netns exec vn-client curl --noproxy "*" -fsS -m 1 -o /dev/null http://10.20.0.10:8765/health 2>/dev/null && { echo "service answered after about ${i} s"; return 0; }; sleep 1; done; echo "service never answered"; return 1; }
start; ready
ip netns exec vn-client python3 tools/collector.py http://10.20.0.10:8765/health --count 12 --interval 1 > /tmp/vn-checks.jsonl & COL=$!
sleep 2.5; kill $SVC; wait $SVC 2>/dev/null
sleep 2; start
wait $COL; echo "collector exit status $?"
python3 -c '
import json
for line in open("/tmp/vn-checks.jsonl"):
    r = json.loads(line)
    print(r["time_utc"][11:19], "ok  " if r["ok"] else "FAIL", r.get("http_status") or r.get("error", "")[:60])
'
kill $SVC; rm /tmp/vn-checks.jsonl
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
service answered after about 7 s
collector exit status 1
10:13:20 ok   200
10:13:21 ok   200
10:13:22 ok   200
10:13:23 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:24 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:25 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:26 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:27 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:28 FAIL URLError: <urlopen error [Errno 111] Connection refused>
10:13:29 ok   200
10:13:30 ok   200
10:13:31 ok   200
```

This is the sequence Lab 23 asks for: normal operation, a disconnect, clear failed checks and recovery. Three checks succeeded, six failed with `Connection refused`, and the last three succeeded again. No check reported a healthy value while the service was down, and none was retried silently. The exit status of 1 says only that something failed; the record says when, and how long for. Here the outage lasted about six seconds, from 10:13:23 to the first success at 10:13:29.

A real board would fail differently. When a powered-off board or a lost Wi-Fi link stops answering at all, there is nobody to refuse the connection, so each check ends at the collector's 3-second timeout instead. A dashboard that reads this record should show the failure and the time of the last success, not the last healthy value as if it were current.

## Practice

Use Lab 23 to connect one physical board if available. Submit a sequence showing normal operation, a disconnect, a failed check and recovery. If using a simulated endpoint, label it simulated and explain what electrical, wireless and firmware behavior remains untested. Do not claim a physical integration from a browser mock-up.

If you use a physical board, pull its power or switch off the test access point during the run instead of stopping a service, and note whether the failed checks end in a refusal or a timeout. Mark a software-only record as simulated.


## Common mistake

Treating the first failed checks as an outage when the service had simply not started yet. In the lab, the service took about 7 seconds to answer, and a collector started straight after it would have recorded failures that were never an outage. The cause in the lab VM was the teaching service's start-up: Python's `http.server` looks up the name of the address it binds to, the namespace had no reachable DNS server, and that lookup took about 4 seconds, during which the port was bound but not yet accepting connections. Wait for one successful check before you start the record, as the lab does, and on a Pi let systemd start the collector after the service it watches.

## Level 9 gate

Explain your board's electrical and network capabilities, show one service request and describe recovery and identity. A software-only learner can pass the conceptual gate, but the physical-hardware evidence remains pending until tested on actual equipment. Reading: S97, S103, S106.
