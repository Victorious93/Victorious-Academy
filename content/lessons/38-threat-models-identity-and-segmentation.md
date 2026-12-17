---
{
  "id": 38,
  "title": "Threat models identity and segmentation",
  "level": 7,
  "visual": null,
  "references": [
    "S79",
    "S80",
    "S317",
    "S175"
  ],
  "quiz": [
    {
      "question": "What does authorization decide?",
      "options": [
        "What an authenticated identity may do",
        "Only whether bytes are encrypted",
        "Only which cable is used"
      ],
      "answer": 0,
      "explanation": "Identity, permission and transport protection are distinct controls."
    },
    {
      "question": "Why use per-device permissions for a sensor?",
      "options": [
        "To increase radio power",
        "To eliminate every route",
        "To limit its authority and blast radius"
      ],
      "answer": 2,
      "explanation": "A telemetry producer should not inherit unrelated administrative capability."
    },
    {
      "question": "Is private LAN location sufficient identity by itself?",
      "options": [
        "Only for addresses beginning with 10",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Network location does not establish device or user identity."
    },
    {
      "question": "Which STRIDE threat breaks authorization?",
      "options": [
        "Repudiation",
        "Elevation of privilege",
        "Tampering"
      ],
      "answer": 1,
      "explanation": "Doing something the identity was not granted is elevation of privilege (reference S317)."
    },
    {
      "type": "multi",
      "question": "Which are among the four questions in the OWASP threat modeling cheat sheet?",
      "options": [
        "What are we working on?",
        "What can go wrong?",
        "Which vendor is cheapest?",
        "Did we do a good enough job?"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The fourth is \"What are we going to do about it?\" (reference S317)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the lab, what HTTP status did sensor-01 get when it called /admin/reboot?",
      "answer": [
        "403"
      ],
      "explanation": "Its token was valid, but its allow list did not include that path."
    },
    {
      "question": "Why did the revoked sensor-02 get 401 even though its token still existed in the program?",
      "options": [
        "Its reading was too large",
        "The router dropped it",
        "The service refuses any device on the revoked list before checking paths"
      ],
      "answer": 2,
      "explanation": "Revocation is checked as part of identifying the device."
    },
    {
      "question": "From the client, the admin port timed out (curl exit 28), but the server's local check succeeded. What does that show?",
      "options": [
        "The router gave the client no path to a running service",
        "The admin service had crashed",
        "DNS failed"
      ],
      "answer": 0,
      "explanation": "Segmentation removes the path; the service itself was healthy."
    },
    {
      "question": "Which STRIDE threat does a missing audit record make possible?",
      "options": [
        "Spoofing",
        "Denial of service",
        "Repudiation"
      ],
      "answer": 2,
      "explanation": "Without accounting, someone can deny an action (reference S317)."
    }
  ]
}
---

## Learn

Identify assets and trust boundaries. Connect a threat to a specific control and test. Avoid treating network location as sufficient identity.

## Trust a request for a reason

A threat model identifies what matters, who or what can interact with it and which failures would cause harm. Start with assets such as service credentials, model files, personal data and device control. Draw where data crosses trust boundaries: phone to coordinator, sensor to broker and admin to management interface.

Authentication establishes an identity according to a mechanism. Authorization decides what that identity may do. Encryption protects a communication path under its assumptions. These controls complement each other. A device on a private LAN should not automatically gain every administrative capability.

Segmentation limits reachable paths and potential blast radius. Pair it with service-level identity and least privilege. A sensor can publish telemetry without receiving broad shell access. A worker can accept only supported tasks from the authenticated coordinator. Revocation should remove a retired or lost device's authority promptly.

"Zero trust" is a set of design principles, not a product that makes validation unnecessary. Consider identity, device posture, policy enforcement and continuing evaluation within a practical architecture. Do not put a complicated identity stack into a tiny offline lab unless the requirement justifies its maintenance and failure modes.

## Four questions and six kinds of threat

The OWASP Threat Modeling Cheat Sheet organizes the work around four questions: What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job? (reference S317). The first is answered by the asset list and the data-flow drawing. The fourth is answered by tests, not by a feeling that the design is careful.

For the second question, STRIDE is a checklist of six kinds of threat, each paired with the security property it violates (reference S317):

- **Spoofing:** pretending to be another device or user; it breaks authentication.
- **Tampering:** changing data or code; it breaks integrity.
- **Repudiation:** denying an action because nothing recorded it; it breaks accounting.
- **Information disclosure:** exposing data to the wrong party; it breaks confidentiality.
- **Denial of service:** making the service unavailable; it breaks availability.
- **Elevation of privilege:** doing something the identity was not granted; it breaks authorization.

Walk each trust boundary in your drawing and ask all six questions there. A sensor-to-service flow can face spoofing (a fake sensor), tampering (a changed reading), denial of service (a flood of readings) and elevation of privilege (a sensor calling an admin endpoint). Each answer needs a control and a test that would fail if the control were missing.

## Revocation is a test, not a promise

A revocation procedure is only real if a revoked credential is refused. Keep revocation per device, so retiring one sensor does not mean changing every device's secret. Then test it: send a request with the old credential and expect a refusal. The same goes for authorization. A sensor that is allowed to post readings should get a clear refusal when it calls an admin path, and an HTTP service can say which kind of refusal it is: 401 when the identity is missing or not accepted, and 403 when the identity is known but not allowed that action.

## Worked example

An ESP32 publishes a temperature reading to the Pi. Its credential grants only that topic or endpoint. Compromise of the sensor should not grant Pi administration or phone control. Network policy permits the sensor-to-service flow, and application policy limits its actions. A negative test attempts an unrelated endpoint and must be denied.

In STRIDE terms, that negative test checks elevation of privilege. Add one for spoofing as well: a request with no credential, or a made-up one, must be refused before the service reads the body.


## Lab: per-device authorization and a segmented admin port

This lab tests two separate controls: the application decides what each device may do, and the router decides which paths exist at all. Save this as `telemetry_api.py` in the `labkit` directory. It uses Python's standard `http.server` (reference S175), and the tokens are lab values, not real secrets:

```python
import json, sys
from http.server import BaseHTTPRequestHandler, HTTPServer

# Each device has its own token and only the paths it needs. Lab values only.
DEVICES = {
    "sensor-01": {"token": "lab-sensor-01-token", "allow": {"/telemetry/temp"}},
    "sensor-02": {"token": "lab-sensor-02-token", "allow": {"/telemetry/temp"}},
    "admin": {"token": "lab-admin-token", "allow": {"/telemetry/temp", "/admin/reboot"}},
}
REVOKED = {"sensor-02"}  # retired: its token still exists but no longer works

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        token = self.headers.get("Authorization", "").removeprefix("Bearer ")
        device = next((d for d, v in DEVICES.items() if v["token"] == token), None)
        if device is None or device in REVOKED:
            return self.reply(401, {"error": "unknown or revoked device"})
        if self.path not in DEVICES[device]["allow"]:
            return self.reply(403, {"error": f"{device} may not use {self.path}"})
        length = int(self.headers.get("Content-Length", 0))
        if length > 1024:
            return self.reply(413, {"error": "too large"})
        self.rfile.read(length)
        self.reply(200, {"accepted": self.path, "device": device})

    def reply(self, code, body):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *args):
        print(self.address_string(), fmt % args, file=sys.stderr)

HTTPServer((sys.argv[1], 8080), Handler).serve_forever()
```

Then run, as root in the disposable VM from the `labkit` directory. The practice service on port 8022 stands in for an admin interface, and the router allows only port 8080 from the client segment:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 telemetry_api.py 10.20.0.10 2>/tmp/vn-api.log &
api=$!
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8022 &
svc=$!
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8022/health && ip netns exec vn-client curl -s -o /dev/null -m 1 -X POST http://10.20.0.10:8080/; do sleep 1; done
ip netns exec vn-router nft -f - <<'NFT'
table inet vn_seg {
  chain forward {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    iifname "lan0" ip saddr 10.10.0.0/24 ip daddr 10.20.0.10 tcp dport 8080 accept
  }
}
NFT
for test in "sensor-01 /telemetry/temp lab-sensor-01-token" "sensor-01 /admin/reboot lab-sensor-01-token" "no-token /telemetry/temp none" "sensor-02 /telemetry/temp lab-sensor-02-token"; do
  set -- $test
  code=$(ip netns exec vn-client curl -s -o /dev/null -w '%{http_code}' -m 3 -X POST -H "Authorization: Bearer $3" -d '21.5' http://10.20.0.10:8080$2)
  echo "$1 $2 -> HTTP $code"
done
ip netns exec vn-client curl -s -o /dev/null -m 3 -w 'admin port 8022 from client: curl exit %{exitcode}\n' http://10.20.0.10:8022/health
ip netns exec vn-server curl -s -m 3 http://10.20.0.10:8022/health; echo
kill $api $svc
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, sensor-01 posting a reading got HTTP 200, sensor-01 calling `/admin/reboot` got 403, a request with no valid token got 401 and the revoked sensor-02 got 401. From the client, the admin port timed out with curl exit 28, because the router dropped the packets, while the server's own local check of port 8022 still returned `victorious-course-ok`. The admin service was running; the network simply gave the client no path to it.

## Practice

For each asset in your capstone, list one threat, control, failure signal and verification. Include lost-device revocation, a stolen configuration backup and an unreachable identity dependency. Describe the recovery route without assuming all keys and dashboards remain available.

For one trust boundary in your own design, write all six STRIDE questions and an answer for each, even if the answer is "accepted risk, because ...".


## Common mistake

A long password does not compensate for a service that accepts unauthenticated commands through another interface. Inventory all reachable administration paths.

## Evidence to keep

A threat-control-test table and a device revocation procedure. Reading: S79, S80. Further reading: S317.
