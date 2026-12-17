---
{
  "id": 39,
  "title": "Manage incidents and communicate clearly",
  "level": 7,
  "visual": null,
  "references": [
    "S54",
    "S81",
    "S318",
    "S319",
    "S279"
  ],
  "quiz": [
    {
      "question": "What should a recovery statement verify?",
      "options": [
        "Only one ping",
        "Only a reboot completion message",
        "The actual user task from representative viewpoints"
      ],
      "answer": 2,
      "explanation": "Restoration should match the affected service, not an unrelated low-level signal."
    },
    {
      "question": "Does a deployment preceding failure prove causation?",
      "options": [
        "Yes",
        "No",
        "Only if within one minute"
      ],
      "answer": 1,
      "explanation": "Temporal correlation is a lead that needs mechanism and supporting tests."
    },
    {
      "question": "What belongs in an incident timeline?",
      "options": [
        "Event time, source and confidence",
        "Only the preferred explanation",
        "Only screenshots without timestamps"
      ],
      "answer": 0,
      "explanation": "A coherent timeline separates observations and uncertainty."
    },
    {
      "question": "In the SRE book's incident roles, who changes the system?",
      "options": [
        "The communications lead",
        "Only the operations team",
        "Anyone who has an idea"
      ],
      "answer": 1,
      "explanation": "Keeping changes to one team stops conflicting fixes (reference S318)."
    },
    {
      "type": "typed",
      "question": "The router's clock is 90 s ahead. Its log says 14:03:30. What time is that on the monitor's clock (HH:MM:SS)?",
      "answer": [
        "14:02:00"
      ],
      "explanation": "Subtract the 90-second offset: 14:03:30 minus 1:30 is 14:02:00."
    },
    {
      "question": "Why did the raw timeline mislead?",
      "options": [
        "It had too few events",
        "It mixed two clocks, so the change appeared after the first failure",
        "The monitor's clock was wrong"
      ],
      "answer": 1,
      "explanation": "After correction the change falls between the last good and first failed checks."
    },
    {
      "question": "In the lab, what showed that the client's packets reached the mistaken rule?",
      "options": [
        "The counter on the 8080 drop rule",
        "The server's access log",
        "A successful ping"
      ],
      "answer": 0,
      "explanation": "The saved ruleset showed 3 packets and 180 bytes on that rule."
    },
    {
      "question": "Why delete the bad rule by its handle instead of removing the whole table?",
      "options": [
        "Handles are faster to type",
        "Removing the table is not possible",
        "It reverts only the mistake and keeps the intended block on 8022"
      ],
      "answer": 2,
      "explanation": "After the delete, 8080 worked and 8022 was still blocked."
    },
    {
      "type": "multi",
      "question": "Which are listed as reasons to write a postmortem in the SRE book?",
      "options": [
        "Any data loss",
        "User-visible downtime beyond a threshold",
        "A monitoring failure",
        "Every configuration change"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Criteria are defined beforehand; an ordinary change is not one (reference S319)."
    }
  ]
}
---

## Learn

Stabilize a service while preserving useful evidence. Build a timeline. Distinguish root cause, trigger and contributing conditions.

## Restore service with a coherent record

During an incident, first establish impact and ownership. Identify the failing user task, affected scope and time. Preserve relevant logs, configuration versions and captures before destructive cleanup. Stabilization can be more urgent than a complete root-cause explanation; record why an emergency action is justified.

Use a working timeline with event time, observation time, source and confidence. Clock differences can mislead correlation. A deployment shortly before a failure is a plausible lead, not proof of causation. Test whether reverting or changing the suspected component produces the predicted result and whether other evidence supports the explanation.

A trigger begins the visible incident. A root cause is a supported underlying mechanism or set of mechanisms. Contributing conditions made the incident more likely or harder to recover. For example, a route change can trigger a loss of access while missing preflight checks and a shared management path increase impact.

Communicate facts, hypotheses, actions and next checks separately. Avoid declaring a full recovery after one successful ping. Verify the user's actual operation from representative sources, then monitor for recurrence. A post-incident review should produce owned, testable improvements rather than a list of vague promises.

## Give the incident a structure

Google's SRE book describes four roles for a managed incident: an incident commander who holds the overall picture and assigns work, an operations lead whose team is the only group changing the system, a communications person who sends regular updates, and a planning person who handles longer-running support such as tracking follow-up items (reference S318). In a small lab one person may hold several roles, but naming them still helps. If only the operations role changes the system, two people never "fix" the same thing in opposite directions.

Keep one live incident document that several people can edit at once, with the current state, who holds each role and what is being tried (reference S318). Hand roles over explicitly: the outgoing commander says something like "You're now the incident commander, okay?" and waits for a clear yes. The same chapter suggests declaring an incident when a second team is needed, when the problem is visible to customers, or when it is still unsolved after an hour of concentrated analysis (reference S318).

## Correct the clocks before you correlate

A timeline can only show order if its timestamps share a clock. Measure each source's offset against one reference and correct every entry before you sort them. The lab program below sorts five events from a monitor and a router whose clock was measured 90 seconds ahead. In the raw order, the change seems to come after the first failure and the recovery seems to come before the revert, so a reader could rule the change out. With the offset applied, the change lands between the last good check and the first failed one, and the revert lands just before recovery. Ordering is still only a lead; the revert test is the evidence.

## A blameless review

A postmortem is a written record of the incident, its impact, the actions taken, the contributing causes and the follow-up work. Blameless means it focuses on the contributing causes without indicting a person, and assumes everyone acted with good intentions on the information they had (reference S319). Decide beforehand what needs one, for example user-visible downtime beyond a threshold, any data loss, an on-call intervention such as a rollback, a resolution time beyond a threshold, or a monitoring failure (reference S319).

## Worked example

At 14:00 a firewall change is applied; at 14:02 the dashboard reports failures. The application still works locally. A router capture shows requests stopped at the new policy boundary. Reverting the specific rule restores known-content checks. The report should cite those observations and investigate why the change lacked a negative-impact test.

In the lab version of this incident, the saved ruleset with its counter is the evidence that requests stopped at the new rule, and deleting only that rule by its handle is the revert. A full rollback would also have removed the intended block on port 8022.


## Lab: correct a timeline, then preserve evidence and revert one rule

The timeline program uses only Python's standard library:

```python
from datetime import datetime, timedelta

# (source, clock reading, event). The router's clock was measured 90 s ahead of the monitor's.
events = [
    ("monitor", "14:02:10", "dashboard: first failed check"),
    ("router", "14:03:30", "change applied: forward rule added"),
    ("monitor", "14:01:55", "dashboard: last good check"),
    ("router", "14:05:30", "change reverted: rule deleted by handle"),
    ("monitor", "14:04:10", "dashboard: checks pass again"),
]
offset = {"monitor": timedelta(0), "router": timedelta(seconds=-90)}

def corrected(e):
    return datetime.strptime(e[1], "%H:%M:%S") + offset[e[0]]

print("As written (each source's own clock):")
for e in sorted(events, key=lambda e: e[1]):
    print(f"  {e[1]}  {e[0]:7}  {e[2]}")
print("Corrected to the monitor's clock:")
for e in sorted(events, key=corrected):
    print(f"  {corrected(e):%H:%M:%S}  {e[0]:7}  {e[2]}")
```

Its output, as run for the course with Python 3.13:

```text
As written (each source's own clock):
  14:01:55  monitor  dashboard: last good check
  14:02:10  monitor  dashboard: first failed check
  14:03:30  router   change applied: forward rule added
  14:04:10  monitor  dashboard: checks pass again
  14:05:30  router   change reverted: rule deleted by handle
Corrected to the monitor's clock:
  14:01:55  monitor  dashboard: last good check
  14:02:00  router   change applied: forward rule added
  14:02:10  monitor  dashboard: first failed check
  14:04:00  router   change reverted: rule deleted by handle
  14:04:10  monitor  dashboard: checks pass again
```

The second half reproduces a small change that goes wrong. The intended change blocks port 8022, and a second rule adds a drop for port 8080 by mistake. Run this as root in the disposable VM from the `labkit` directory. It saves the ruleset with its rule handles before changing anything, then deletes only the bad rule by its handle (reference S279):

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
svc=$!
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; do sleep 1; done
ip netns exec vn-router nft -f - <<'NFT'
table inet vn_change {
  chain forward {
    type filter hook forward priority 0; policy accept;
    tcp dport 8022 drop
  }
}
NFT
echo "$(date -u +%FT%TZ) change: block 8022 (intended), next line adds 8080 by mistake"
ip netns exec vn-router nft add rule inet vn_change forward tcp dport 8080 counter drop
ip netns exec vn-client curl -s -m 3 -o /dev/null -w "$(date -u +%FT%TZ) check: curl exit %{exitcode}\n" http://10.20.0.10:8080/health
ip netns exec vn-server curl -s -m 3 -o /dev/null -w "$(date -u +%FT%TZ) local check on the server: HTTP %{http_code}\n" http://10.20.0.10:8080/health
mkdir -p evidence
ip netns exec vn-router nft -a list table inet vn_change > evidence/ruleset-during-incident.txt
cat evidence/ruleset-during-incident.txt
handle=$(ip netns exec vn-router nft -a list chain inet vn_change forward | awk '/dport 8080/ {print $NF}')
ip netns exec vn-router nft delete rule inet vn_change forward handle $handle
ip netns exec vn-client curl -s -m 3 http://10.20.0.10:8080/health; echo
ip netns exec vn-client curl -s -m 3 -o /dev/null -w "8022 still blocked: curl exit %{exitcode}\n" http://10.20.0.10:8022/health
kill $svc
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, the client's check of port 8080 timed out with curl exit 28 while the server's own local check returned HTTP 200, which placed the fault between the two. The saved ruleset showed `tcp dport 8022 drop # handle 2` and `tcp dport 8080 counter packets 3 bytes 180 drop # handle 3`, so the counter proved the client's packets had reached the mistaken rule. After handle 3 was deleted, the client got `victorious-course-ok`, and port 8022 still timed out with curl exit 28, so the intended part of the change stayed in place. The timestamp that curl prints is taken before it runs, so it marks when each check started.

## Practice

Complete Lab 19's incident tabletop. Produce an initial update, timeline, recovery statement and follow-up action. Give the next maintainer enough evidence to reproduce the fault in the isolated lab without reproducing an outage on a real network.

Assign the four incident roles for your tabletop, even if one person holds several, and write the first update as three separate lists: facts, hypotheses and next checks.


## Common mistake

"It worked after a reboot" describes sequence, not necessarily cause. Preserve the distinction and state what evidence is still missing.

## Evidence to keep

A concise incident report with a verified recovery test. Reading: S81, S54. Further reading: S318, S319, S279.
