---
{
  "id": 36,
  "title": "Automate network checks safely",
  "level": 6,
  "visual": null,
  "references": [
    "S20",
    "S77",
    "S78",
    "S17"
  ],
  "quiz": [
    {
      "question": "What should precede automation that mutates networking?",
      "options": [
        "An unbounded retry loop",
        "Disabling all error checks",
        "Validated scope and explicit success criteria"
      ],
      "answer": 2,
      "explanation": "Automation amplifies assumptions; validate them before applying changes."
    },
    {
      "question": "What does idempotence mean here?",
      "options": [
        "The script never needs permissions",
        "The desired state cannot be wrong",
        "Repeated application converges on the desired state"
      ],
      "answer": 2,
      "explanation": "Repeatability does not prove that the chosen configuration is safe or correct."
    },
    {
      "question": "Why use subprocess argument arrays?",
      "options": [
        "To avoid unintended shell interpretation",
        "To hide failures",
        "To guarantee network success"
      ],
      "answer": 0,
      "explanation": "Argument separation reduces command-injection risk but still requires input validation."
    },
    {
      "question": "Why pass subprocess arguments as a list?",
      "options": [
        "It runs faster",
        "Metacharacters reach the program as literal text, so there is no shell injection",
        "It is required for check=True"
      ],
      "answer": 1,
      "explanation": "Without a shell, nothing interprets the arguments (reference S77)."
    },
    {
      "question": "What does urlopen raise when a server stops answering within the timeout while the response is being read?",
      "options": [
        "TimeoutError, not wrapped in URLError",
        "HTTPError",
        "Nothing; it returns an empty body"
      ],
      "answer": 0,
      "explanation": "Errors while reading the response propagate unchanged (reference S78)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the lab, what exit status did the checker return for 192.0.2.5?",
      "answer": [
        "3"
      ],
      "explanation": "The address is outside 10.20.0.0/24, so it is rejected as bad input before any request."
    },
    {
      "question": "What happened when the lab ran ip addr add a second time for the same address?",
      "options": [
        "It added a duplicate address",
        "It replaced the address silently",
        "It failed with Address already assigned"
      ],
      "answer": 2,
      "explanation": "add is not idempotent; replace succeeded both times."
    },
    {
      "type": "multi",
      "question": "Which are true of Python's ipaddress module?",
      "options": [
        "ip_network rejects host bits set unless strict=False",
        "hosts() leaves out the network and broadcast addresses of a /29",
        "ip_address accepts host names"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "It parses addresses only, and strict parsing is the default (reference S17)."
    },
    {
      "question": "What should a read-only checker do when the service times out?",
      "options": [
        "Disable the firewall and retry",
        "Report unreachable with its own exit status",
        "Retry until it succeeds"
      ],
      "answer": 1,
      "explanation": "A checker observes and reports; changing policy is a separate, reviewed step."
    }
  ]
}
---

## Learn

Separate observation from mutation. Validate structured input. Make changes reviewable, repeatable and reversible.

## Automate the small reliable workflow first

Good automation begins with a known manual procedure and clear success criteria. Start with read-only inventory and validation. Collect addresses, routes, service responses and version information in structured form where available. Validate assumptions before a script changes anything.

Idempotent operations converge toward a desired state rather than accumulating duplicate changes each time they run. Idempotence does not make a bad desired state safe. Add scope checks, resource ownership and a dry-run or planned diff where practical. A script should fail clearly when its assumptions are false.

Use argument arrays instead of building shell commands from untrusted strings. Set timeouts and check exit statuses. Restrict destinations and file paths to the intended lab. Keep secrets out of logs, repository history and exported learning notes. Handle partial failure and make cleanup ownership explicit.

Automated tests should verify outcomes, not merely repeat configuration statements. A route command returning success is useful but incomplete. Send the intended request, check known response content and verify a disallowed path where policy requires one. Keep the evidence and tool versions alongside the result.

## Run commands without a shell

Python's subprocess module runs a program directly when you pass its arguments as a list, so shell metacharacters in an argument reach the program as literal text. With `shell=True`, quoting every metacharacter correctly becomes your job, and a mistake is a shell injection (reference S77). `timeout=` kills and waits for the child when it expires and then raises `TimeoutExpired`; `check=True` raises `CalledProcessError` on a non-zero exit (reference S77). Together they turn "it hung" and "it failed quietly" into errors the script has to handle.

```python
import json
import subprocess

result = subprocess.run(["ip", "-j", "route", "show", "default"],
                        capture_output=True, text=True, timeout=5, check=True)
for route in json.loads(result.stdout):
    print(route.get("gateway"), route.get("dev"))
```

Run inside vn-client in the lab topology, this printed `10.10.0.1 eth0`.

## Time out every network call

`urllib.request.urlopen` takes a timeout in seconds for blocking operations such as the connection attempt. It raises `HTTPError` for error status codes and `URLError` for protocol and connection failures, but a server that stops answering while the response is being read raises `TimeoutError` directly (reference S78). A checker that catches only one of these crashes on the others.

## Validate input with a parser

`ipaddress.ip_address` and `ipaddress.ip_network` raise `ValueError` for text that is not an address, and `ip_network` rejects a network with host bits set unless you pass `strict=False`. `hosts()` leaves out the network and broadcast addresses, except for /31 and /32 networks (reference S17). Testing `address in network` against your lab range is a one-line scope guard.

## Idempotent by construction

`ip addr add` fails the second time with "Address already assigned", while `ip addr replace` succeeds every time and leaves one copy, as the lab shows. Prefer operations whose second run changes nothing, and have the script report whether it changed anything.

## Worked example

The bundled `tools/netcalc.py` uses Python's address parser rather than splitting arbitrary text and assuming it is valid. The lab HTTP checker uses an explicit timeout and reports a structured outcome. The namespace setup refuses existing resource names, which prevents a repeated run from silently taking over unrelated namespaces.

The checker in the lab below follows the same rules: it validates its input against the lab range, sets a timeout and returns a different exit status for each kind of failure.


## Practice

Read the included scripts before executing them. Add a read-only check that compares the practice server's response with the expected marker. Run it against the correct service and then against a stopped service. Show how the exit status distinguishes success from failure. Do not make the checker automatically disable a firewall when it sees a timeout.

Then extend the lab's checker with an `--expect-down` option for a path that policy should block, so that exit 0 means the request was refused or timed out. Keep it read-only.


## Common mistake

Retrying a change after a timeout without checking what state the first attempt left behind. A timeout says only that the script stopped waiting, not that nothing happened: the address may already be assigned or the rule already loaded. Read the current state first, then apply an operation that is safe to repeat, such as `ip addr replace`, and report whether it changed anything.

## Lab: a read-only checker with meaningful exit codes

Save this as `vn_check.py` in the `labkit` directory. It accepts only addresses in the lab's server network, uses a timeout, and exits with 0 when the marker matches, 1 for a wrong reply, 2 when the service cannot be reached and 3 for bad input.

```python
"""Read-only health check for the Victorious lab service. Exit 0 ok, 1 wrong reply, 2 unreachable, 3 bad input."""
import argparse
import ipaddress
import json
import sys
import urllib.error
import urllib.request

LAB_NET = ipaddress.ip_network("10.20.0.0/24")
EXPECTED = "victorious-course-ok"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("host")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--timeout", type=float, default=3.0)
    args = parser.parse_args()
    try:
        host = ipaddress.ip_address(args.host)
    except ValueError:
        print(json.dumps({"result": "bad-input", "detail": "not an IP address"}))
        return 3
    if host not in LAB_NET or not 1 <= args.port <= 65535:
        print(json.dumps({"result": "bad-input", "detail": f"outside {LAB_NET} or bad port"}))
        return 3
    url = f"http://{host}:{args.port}/health"
    try:
        with urllib.request.urlopen(url, timeout=args.timeout) as reply:
            status = json.load(reply).get("status")
    except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
        print(json.dumps({"result": "unreachable", "url": url, "detail": type(exc).__name__}))
        return 2
    except (ValueError, AttributeError):
        print(json.dumps({"result": "wrong-reply", "url": url, "detail": "not the expected JSON"}))
        return 1
    if status != EXPECTED:
        print(json.dumps({"result": "wrong-reply", "url": url, "status": status}))
        return 1
    print(json.dumps({"result": "ok", "url": url}))
    return 0

if __name__ == "__main__":
    sys.exit(main())
```

Then run, as root in the disposable VM from the `labkit` directory:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; do sleep 1; done
for target in "10.20.0.10" "10.20.0.10 --port 8081" "192.0.2.5" "server.example"; do
  ip netns exec vn-client python3 vn_check.py $target; echo "exit $?"
done
kill $!
sleep 1
ip netns exec vn-client python3 vn_check.py 10.20.0.10; echo "exit $?"
ip -n vn-client addr add 10.10.0.50/24 dev eth0; echo "add exit $?"
ip -n vn-client addr add 10.10.0.50/24 dev eth0; echo "add again exit $?"
ip -n vn-client addr replace 10.10.0.50/24 dev eth0; echo "replace exit $?"
ip -n vn-client addr replace 10.10.0.50/24 dev eth0; echo "replace again exit $?"
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, the checker exited with 0 for the running service, 2 for port 8081 where nothing listened, 3 for 192.0.2.5, which is outside the lab range, and 3 for the name `server.example`, which is not an address. After the service was stopped it exited with 2. The wrong-reply path was checked separately against a stand-in server that returned `{"status": "something-else"}`, and the checker exited with 1. The first `ip addr add` exited with 0, the second printed "Error: ipv4: Address already assigned." and exited with 2, and both `ip addr replace` runs exited with 0.

## Level 6 gate

Explain an OSPF path calculation, a BGP filter decision, an overlay failure, a cloud return path and a bounded automation check. Reading: S20, S77, S78. Show all four of the checker's exit codes as your bounded automation check. Further reading: S17.
