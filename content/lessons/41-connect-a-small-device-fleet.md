---
{
  "id": 41,
  "title": "Connect a small device fleet",
  "level": 7,
  "visual": null,
  "references": [
    "S35",
    "S79",
    "S83",
    "S323",
    "S324",
    "S325"
  ],
  "quiz": [
    {
      "question": "Does discovering a device name authenticate it?",
      "options": [
        "Yes",
        "No",
        "Only with mDNS"
      ],
      "answer": 1,
      "explanation": "Discovery provides candidate reachability information, not trusted identity."
    },
    {
      "question": "Why use job IDs and idempotency semantics?",
      "options": [
        "To handle retries and duplicate work",
        "To increase Ethernet speed",
        "To avoid storing any state"
      ],
      "answer": 0,
      "explanation": "A network acknowledgment does not establish unique successful application execution."
    },
    {
      "question": "What should a worker capability record prevent?",
      "options": [
        "All concurrent work",
        "Every reconnect",
        "Assigning unsupported privileged tasks"
      ],
      "answer": 2,
      "explanation": "Capability-aware scheduling avoids treating different devices as equivalent."
    },
    {
      "question": "In DNS-SD, which record gives a service instance's host and port?",
      "options": [
        "SRV",
        "PTR",
        "TXT"
      ],
      "answer": 0,
      "explanation": "PTR lists instances, SRV gives host and port, and TXT carries attributes (reference S323)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "If five layers each make three attempts, how many attempts can one request cause at the bottom layer?",
      "answer": [
        "243"
      ],
      "explanation": "3^5 = 243, which is why retries belong at one layer (reference S324)."
    },
    {
      "question": "In the lab, why did the retry without a key create a second job?",
      "options": [
        "The coordinator crashed",
        "The first attempt never arrived",
        "The first attempt did create a job; only its reply was late, and nothing linked the retry to it"
      ],
      "answer": 2,
      "explanation": "A timeout does not tell the client whether the work happened."
    },
    {
      "type": "multi",
      "question": "Which practices does the retries article recommend?",
      "options": [
        "Exponential backoff with a cap",
        "Jitter",
        "A limit on the number of attempts",
        "Retrying at every layer"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Retrying at every layer multiplies load (reference S324)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many hexadecimal characters does a SHA-256 digest have?",
      "answer": [
        "64"
      ],
      "explanation": "The digest is 32 bytes, and each byte is two hex characters (reference S325)."
    },
    {
      "question": "What does a matching SHA-256 hash on an uploaded result prove?",
      "options": [
        "Who sent it",
        "That the stored bytes match the digest the sender supplied",
        "That the job succeeded on the phone"
      ],
      "answer": 1,
      "explanation": "Integrity is separate from identity and from task success."
    }
  ]
}
---

## Learn

Design discovery, pairing and task traffic separately. Handle offline workers and retries. Keep network success separate from task success.

## A connected worker still needs a protocol

A small fleet can use a central coordinator on a PC or Pi and workers on phones or embedded devices. Discovery helps find a candidate address; pairing establishes the trusted device identity; a task protocol defines authorized work and result delivery. These are distinct functions. Finding an mDNS name is not authentication.

Use capability records so the coordinator knows what each worker supports. A phone without root should not be assigned a root-only operation. Keep per-device permissions and an explicit revocation path. Network policy should expose only the services required for coordination and management.

Mobile and wireless devices disconnect. A reliable queue uses persistent job IDs, clear states, timeouts and cancellation. Retries can cause duplicate work, so an idempotency key or equivalent application design matters. Do not infer a job succeeded because a TCP connection was established or a request was acknowledged by a proxy.

File handoffs need identity, integrity and bounded storage. Verify content hashes for transferred artifacts and constrain accepted paths and sizes. Combined reports should distinguish completed, failed, cancelled and unverified tasks. If a worker is offline, keep its state explicit instead of silently treating missing data as success.

## What discovery actually tells you

DNS-Based Service Discovery names a service instance as `<Instance>.<Service>.<Domain>`, for example `Pi Telemetry._http._tcp.local`. Browsing asks for PTR records that list the instances of a service type, an SRV record gives each instance's host and port, and a TXT record, which must exist even if it is empty, carries small key=value attributes (reference S323). Keep TXT data small: the specification recommends keys of at most 9 characters, says a typical record should stay under 200 bytes, and recommends against going over 1,300 bytes (reference S323). With multicast DNS on the local link (reference S35), any device on that link can answer, so a discovered name, port or attribute is a hint about where to connect, never proof of who answered. Pairing and per-device credentials provide the identity.

## Timeouts, retries and backoff

A client that waits forever ties up resources, so every network call needs a timeout. A timeout, though, does not tell you whether the work happened: the request may have arrived and the reply may be what was lost. Retrying is how clients recover from short failures, and Marc Brooker calls retries "selfish", because each one asks the server for more work exactly when it may be struggling (reference S324). Retry at one layer, not at every layer: if five layers each make three attempts, one user request can become 3^5 = 243 attempts at the bottom. Back off exponentially between attempts, with a cap and a limit on the number of attempts, and add random jitter so many clients do not retry in step (reference S324).

## Make repeats safe

An operation is idempotent when doing it twice has the same effect as doing it once. An HTTP PUT that sets a value is idempotent by design (reference S83); a POST that creates a job is not, unless the server makes it so. The usual way is a client-supplied key: the worker sends the same Idempotency-Key with every attempt, and the coordinator returns the job it already created for that key instead of creating another. Brooker gives EC2's RunInstances client token as an example of this pattern (reference S324).

## Check what arrived

A file hash lets the receiver check that the bytes it stored are the bytes the sender meant. SHA-256 produces a 32-byte digest, written as 64 hexadecimal characters, and Python's `hashlib` computes it for bytes or, since Python 3.11, for a whole file with `hashlib.file_digest` (reference S325). A hash shows that the content matches; it does not show who sent it, so it complements the worker's credential rather than replacing it. Check names and sizes too: a result named `../etc/passwd` must be refused before anything is written.

## Worked example

Three phone workers inspect their own device state while a Pi serves telemetry. The PC schedules independent tasks concurrently and waits for a dependency before assembling a report. The network design supplies stable service naming and an authenticated route; the application design supplies job identity and result semantics. Both layers are necessary.

In that design, each phone sends a stable job key with every submission and a SHA-256 digest with every result, and the coordinator records which jobs are queued, running, done, failed, cancelled or unverified. A phone that drops off the network halfway through an upload leaves a job marked unverified, not done.


## Lab: an idempotent job queue and checked uploads

Save these two programs in the `labkit` directory. The coordinator delays its first reply by 3 seconds, which is longer than the worker's 1-second timeout, so the worker's first attempt fails even though the job was created:

```python
import hashlib, json, sys, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

jobs, by_key, lock = {}, {}, threading.Lock()
runs = {"count": 0}  # how many times work actually started
slow_first = {"left": 1}  # the first reply is delayed past the worker's timeout

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path == "/jobs":
            key = self.headers.get("Idempotency-Key")
            with lock:
                if key and key in by_key:
                    return self.reply(200, jobs[by_key[key]] | {"repeat": True})
                job_id = str(uuid.uuid4())[:8]
                jobs[job_id] = {"id": job_id, "task": json.loads(body)["task"], "state": "queued"}
                if key:
                    by_key[key] = job_id
                runs["count"] += 1
                delay = slow_first["left"] > 0
                slow_first["left"] -= 1
            if delay:
                time.sleep(3)
            return self.reply(201, jobs[job_id])
        if self.path.startswith("/results/"):
            name = self.path.removeprefix("/results/")
            expected = self.headers.get("X-SHA256", "")
            if "/" in name or name.startswith(".") or len(body) > 4096:
                return self.reply(400, {"error": "rejected name or size"})
            if hashlib.sha256(body).hexdigest() != expected:
                return self.reply(422, {"error": "hash mismatch"})
            return self.reply(200, {"stored": name, "bytes": len(body)})
        self.reply(404, {"error": "unknown path"})

    def do_GET(self):
        self.reply(200, {"jobs_created": runs["count"]})

    def reply(self, code, body):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass

ThreadingHTTPServer((sys.argv[1], 8080), Handler).serve_forever()
```

```python
import hashlib, json, sys, urllib.error, urllib.request

BASE = "http://10.20.0.10:8080"

def post(path, data, headers, timeout=1.0):
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())
    except TimeoutError:
        return None, {"error": "timed out waiting for a reply"}

def submit(task, key):
    headers = {"Content-Type": "application/json"} | ({"Idempotency-Key": key} if key else {})
    for attempt in (1, 2, 3):
        status, body = post("/jobs", json.dumps({"task": task}).encode(), headers)
        print(f"  attempt {attempt}: {status} {body}")
        if status in (200, 201):
            return

mode = sys.argv[1]
if mode == "with-key":
    submit("inspect-battery", "phone-2-job-0001")
elif mode == "without-key":
    submit("inspect-battery", None)
elif mode == "upload":
    report = b"battery=81\n"
    good = hashlib.sha256(report).hexdigest()
    for name, digest in (("phone-2.txt", good), ("phone-2.txt", "0" * 64), ("../etc/passwd", good)):
        print(" ", name, post("/results/" + name, report, {"X-SHA256": digest}))
```

Then run, as root in the disposable VM from the `labkit` directory:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 coordinator.py 10.20.0.10 &
coord=$!
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/; do sleep 1; done
echo "retry with an idempotency key:"
ip netns exec vn-client python3 worker.py with-key
ip netns exec vn-client curl -s http://10.20.0.10:8080/; echo
kill $coord
ip netns exec vn-server python3 coordinator.py 10.20.0.10 &
coord=$!
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/; do sleep 1; done
echo "the same retry without a key:"
ip netns exec vn-client python3 worker.py without-key
ip netns exec vn-client curl -s http://10.20.0.10:8080/; echo
echo "result uploads:"
ip netns exec vn-client python3 worker.py upload
kill $coord
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, the worker that sent an idempotency key timed out on its first attempt, got HTTP 200 on its second with the same job id and `"repeat": True`, and the coordinator reported one job created. Without a key, the same timeout and retry got HTTP 201 with a new id, and the coordinator reported two jobs created: the retry had quietly doubled the work. The upload with the correct hash was stored as 11 bytes, the one with an all-zero hash got 422 "hash mismatch", and the name `../etc/passwd` got 400 before any hash was checked.

## Practice

Complete Lab 20's fleet design with a PC, Pi and three phones. Mark discovery traffic, management traffic and job traffic. Define what happens when one phone disconnects halfway through an upload. Include a test that cancels a task and a test that rejects an unpaired device.

Then change the worker to wait 0.5, 1 and 2 seconds between attempts, add up to 0.25 seconds of random jitter to each wait, and check that it still stops after three attempts.


## Common mistake

Using one shared permanent administrator token for every node makes selective revocation and attribution difficult. Prefer per-device identities appropriate to the actual application.

## Evidence to keep

A fleet topology, job-state table and pairing/revocation test plan. Reading: S35, S79, S83. Further reading: S323, S324, S325.
