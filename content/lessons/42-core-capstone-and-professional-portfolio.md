---
{
  "id": 42,
  "title": "Core capstone and professional portfolio",
  "level": 7,
  "visual": null,
  "references": [
    "S79",
    "S81",
    "S84",
    "S326"
  ],
  "quiz": [
    {
      "question": "Which capstone evidence is essential for isolation?",
      "options": [
        "Only the number of firewall rules",
        "A denied unintended flow as well as allowed flows",
        "Only the topology drawing"
      ],
      "answer": 1,
      "explanation": "Negative tests verify boundaries that successful traffic alone cannot demonstrate."
    },
    {
      "question": "What does a reproducible rebuild establish?",
      "options": [
        "The system can never fail",
        "The documented setup can recreate the tested state",
        "Every possible device was tested"
      ],
      "answer": 1,
      "explanation": "Rebuilding tests instructions and assumptions within the documented scope."
    },
    {
      "question": "How should untested physical behavior be reported?",
      "options": [
        "Omitted from the evidence limits",
        "As a successful simulation of all hardware",
        "Explicitly unverified"
      ],
      "answer": 2,
      "explanation": "Honest boundaries keep a software result from becoming a false hardware claim."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the worked example, what is the total of 13, 18, 16, 14, 17 and 9 points?",
      "answer": [
        "87"
      ],
      "explanation": "13 + 18 + 16 + 14 + 17 + 9 = 87."
    },
    {
      "question": "That submission scored 87 but the IoT segment could reach the management port. Does it pass the Level 7 gate?",
      "options": [
        "Yes, because 87 is above 80",
        "No, a failed isolation test must be corrected first",
        "Only if documentation scored 10"
      ],
      "answer": 1,
      "explanation": "The gate needs the required policy tests to pass as well as 80 points."
    },
    {
      "question": "With the client's default route removed, why did the denied-admin check report exit 7 instead of 28?",
      "options": [
        "The router allowed the admin port",
        "The admin service stopped",
        "The client could not send any packet, so the test said nothing about the router's policy"
      ],
      "answer": 2,
      "explanation": "A negative test is meaningful only when the positive path works."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What curl exit code did the capstone checks expect for a connection the router silently drops?",
      "answer": [
        "28"
      ],
      "explanation": "A dropped connection times out; exit 7 means curl could not connect at all."
    },
    {
      "question": "Which command named the broken step after the route was removed?",
      "options": [
        "ip route get 10.20.0.10",
        "nft list ruleset",
        "curl -v"
      ],
      "answer": 0,
      "explanation": "It answered \"Network is unreachable\"."
    },
    {
      "type": "multi",
      "question": "Which belong with a capstone submission?",
      "options": [
        "Test output from a clean rebuild",
        "A controlled failure with its diagnosis and the repaired run",
        "A decision record for the segmentation",
        "Private keys used in the lab"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Remove keys and sensitive values before sharing."
    }
  ]
}
---

## Learn

Integrate addressing, policy, services and operations. Demonstrate a working outcome and its limitations. Present evidence another person can review.

## Build the small network completely

Your core capstone connects a user segment, an IoT segment and a service segment. A PC or Pi provides the practice application. Management access is limited to an admin source. The design must support a documented IPv4 plan and an IPv6 plan or an explicit, tested explanation of its unavailable lab support. DNS naming, service checks and recovery are part of the project.

Submit a requirements sheet, topology, addressing table, VLAN or namespace mapping, permitted-flow matrix, configuration files, test results, incident exercise and recovery procedure. Use the bundled topology for a no-purchase implementation. Physical switches and radios can be optional extensions; do not label a drawing as a completed physical deployment.

Your positive tests include a client fetching known content and the intended telemetry or service flow. Negative tests include a denied management attempt from the wrong source and an unavailable dependency producing a clear failure. A broken route must be diagnosed with evidence, repaired and retested. Recreate the lab from clean state to verify that instructions are sufficient.

Keep the report understandable. Explain why each component exists and identify what remains unverified. A polished diagram is useful, but it should match actual configuration and evidence. Include versions and a short change record. Remove keys and sensitive addresses before sharing outside the practice environment.

## Rubric out of 100

| Area | Points | Required evidence |
| --- | --- | --- |
| Requirements and design | 15 | Measurable goals and justified topology |
| Addressing and routing | 20 | Correct non-overlapping plan and both path directions |
| Policy and identity | 20 | Positive and negative authorization tests |
| Services and monitoring | 15 | Known-content checks and useful logs |
| Troubleshooting and recovery | 20 | Controlled failure, explanation and clean rebuild |
| Documentation | 10 | Reproducible steps and honest verification limits |

## Worked example

A learner submits a capstone with these scores: requirements and design 13 of 15, addressing and routing 18 of 20, policy and identity 16 of 20, services and monitoring 14 of 15, troubleshooting and recovery 17 of 20 and documentation 9 of 10. The total is 13 + 18 + 16 + 14 + 17 + 9 = 87, which clears the 80-point bar. The review then finds that the IoT segment can reach the management port. The submission does not pass the gate until that isolation test is corrected and rerun, whatever the total says, for the same reason a design with a failed requirement was rejected in [lesson 37](#lesson/37).

The test runner below shows a second lesson about evidence. With a working network, it passes all four checks. When the client's default route is removed, the client can no longer fetch the known content, and the denied-admin check fails too, with curl exit 7 instead of the expected timeout, exit 28. The client could not send any packet at all, so its test could not show whether the router would have denied the admin port. A negative test means something only when the matching positive test passes on the same path.

## Lab: run the capstone checks, break a route, prove the repair

Save this as `capstone_check.sh` in the `labkit` directory. Each check states the exit code it expects, so a timeout and a refusal are treated as different results:

```sh
#!/bin/sh
# Victorious core capstone checks for the routed lab. Prints PASS or FAIL per test.
pass=0; fail=0
check() {  # check "name" expected-exit command...
  name=$1; want=$2; shift 2
  "$@" >/dev/null 2>&1; got=$?
  if [ "$got" -eq "$want" ]; then pass=$((pass + 1)); echo "PASS $name"; else fail=$((fail + 1)); echo "FAIL $name (exit $got, wanted $want)"; fi
}
check "client fetches known content" 0 sh -c 'ip netns exec vn-client curl -s -m 3 http://10.20.0.10:8080/health | grep -q victorious-course-ok'
check "admin port denied from the client" 28 ip netns exec vn-client curl -s -m 3 http://10.20.0.10:8022/health
check "admin port allowed from the admin source" 0 ip netns exec vn-router curl -s -m 3 http://10.20.0.10:8022/health
check "unknown port answers with a clear refusal" 7 ip netns exec vn-server curl -s -m 3 http://10.20.0.10:9999/
echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
```

Then run, as root in the disposable VM from the `labkit` directory. It starts the practice service on port 8080 and a stand-in admin interface on 8022, allows only port 8080 from the client segment, then removes and restores the client's default route:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
web=$!
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8022 &
admin=$!
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health && ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8022/health; do sleep 1; done
ip netns exec vn-router nft -f - <<'NFT'
table inet vn_capstone {
  chain forward {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    iifname "lan0" ip daddr 10.20.0.10 tcp dport 8080 accept
  }
}
NFT
sh capstone_check.sh; echo "exit $?"
ip -n vn-client route del default
sh capstone_check.sh; echo "exit $?"
ip -n vn-client route get 10.20.0.10
ip -n vn-client route add default via 10.10.0.1
ip -n vn-client route get 10.20.0.10
sh capstone_check.sh; echo "exit $?"
kill $web $admin
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, the first run printed four PASS lines, "4 passed, 0 failed" and exit 0. After the default route was removed, "client fetches known content" failed with exit 1, "admin port denied from the client" failed with exit 7 instead of 28, the other two passed, and the script exited with 1. `ip route get 10.20.0.10` answered "RTNETLINK answers: Network is unreachable", which named the broken step. With the route restored, `ip route get` showed `10.20.0.10 via 10.10.0.1 dev eth0 src 10.10.0.10` and all four checks passed again. The practice service's own access-log lines are left out of this summary.

## Practice

Run the core capstone first. After completing the hardware levels, extend it with one physical device you own and one bounded assessment. Score the core and extension separately. If you cannot reproduce a result from your notes, improve the notes or rerun the experiment before presenting it as verified.

Add one check of your own for the IoT segment, record the decision behind your segmentation as a decision record (reference S326), and keep the capstone test output from a clean rebuild with your submission.


## Common mistake

Reporting a negative test as passed when the path it depends on was broken. A blocked admin port and a client with no route both make the connection fail, so check the positive test first and compare exit codes, as the capstone checks do.

## Level 7 gate

Present a complete, reproducible core capstone with at least 80 points and passing required policy tests. A failed isolation test must be corrected even if the numerical score would otherwise pass. Reading: S79, S81, S84. Show the capstone checks passing four of four after a clean rebuild, one controlled failure with its diagnosis, and the repaired run.
