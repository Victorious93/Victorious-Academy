---
{
  "id": 27,
  "title": "Monitoring logs and useful alerts",
  "level": 5,
  "visual": null,
  "references": [
    "S53",
    "S54",
    "S289",
    "S290",
    "S291",
    "S287",
    "S288",
    "S200"
  ],
  "quiz": [
    {
      "question": "What is a counter rate derived from?",
      "options": [
        "Change over a time interval",
        "Only its current total",
        "The counter's font size"
      ],
      "answer": 0,
      "explanation": "Rates require a difference and elapsed time, with resets handled correctly."
    },
    {
      "question": "Why include a known-content application check?",
      "options": [
        "It replaces every infrastructure metric",
        "It guarantees future availability",
        "Reachability alone can miss application failures"
      ],
      "answer": 2,
      "explanation": "The check exercises a defined service outcome from a particular viewpoint."
    },
    {
      "question": "What makes an alert useful?",
      "options": [
        "An owner, impact and actionable diagnostic steps",
        "Maximum possible frequency",
        "A vague red icon"
      ],
      "answer": 0,
      "explanation": "Alerts should help a person decide and act."
    },
    {
      "question": "An error counter reads 1,200 and, 300 seconds later, 1,500. What is its rate?",
      "options": [
        "300 errors per second",
        "1 error per second",
        "5 errors per second"
      ],
      "answer": 1,
      "explanation": "Rate is the change divided by the interval: (1,500 - 1,200) / 300 s = 1 per second."
    },
    {
      "question": "Which metric type should report the number of connections open right now?",
      "options": [
        "Counter",
        "Histogram",
        "Gauge"
      ],
      "answer": 2,
      "explanation": "A gauge can go up and down; a counter only increases or resets on restart (reference S289)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Using RFC 5424's formula facility x 8 + severity, what is the priority value of a Warning (severity 4) from facility 1?",
      "answer": [
        "12"
      ],
      "explanation": "1 x 8 + 4 = 12 (reference S287)."
    },
    {
      "question": "What does the for clause in a Prometheus alerting rule do?",
      "options": [
        "Keeps the alert pending until the condition has held for the whole duration",
        "Repeats the alert every duration",
        "Deletes the alert after the duration"
      ],
      "answer": 0,
      "explanation": "A new result is pending first and fires only if the condition stays true for the full for duration (reference S290)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "With a 99.9% objective over 30 days (720 hours), what percentage of the error budget does a burn rate of 14.4 spend in one hour?",
      "answer": [
        "2"
      ],
      "explanation": "14.4 x 1 hour / 720 hours = 0.02, or 2% of the budget (reference S291)."
    },
    {
      "type": "multi",
      "question": "In the lab, what did the final ping show while the service was down?",
      "options": [
        "The host was still reachable",
        "The service was healthy",
        "Reachability alone missed the service failure"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Ping got a reply while every health request failed, which is why the check must exercise the service itself."
    }
  ]
}
---

## Learn

Choose service and network indicators. Distinguish counters, rates and distributions. Design an alert that leads to an action.

## Measure a meaningful outcome

Monitoring should connect infrastructure signals to the user's task. Interface availability, error counters, loss, RTT and application response all provide different evidence. A device can be reachable while its disk is full and its service cannot write results. Include a check that exercises the expected content or operation.

A cumulative counter becomes a rate when you compare its change over a time interval. Handle resets and wrap behavior. A gauge describes a current level. A histogram or distribution reveals behavior that an average hides, such as the slowest request tail. Label units and sample intervals; "latency 40" is incomplete without milliseconds and context.

Logs describe events, metrics summarize numerical behavior and traces connect stages of an application request. Their usefulness depends on timestamps and correlation. Time synchronization and time-zone clarity are operational requirements. Store enough information to investigate an incident without turning telemetry into an unnecessary repository of credentials or private content.

Alert on conditions that matter and have an owner. Include a duration to avoid responding to every transient sample, but do not delay a critical service failure until its evidence is stale. An alert should name the affected service, time, viewpoint, likely impact and first diagnostic steps. Review noisy alerts rather than training yourself to ignore them.

## Four kinds of metric

Prometheus names four metric types, and the names are useful well beyond that tool. A counter only goes up, or resets to zero when the process restarts: requests served, errors, bytes sent. A gauge is a single value that can go up or down: temperature, memory in use, open connections. A histogram counts observations into buckets and keeps their sum, so you can see how many requests took under 100 ms and how many took longer. A summary also keeps a count and sum and calculates chosen quantiles over a sliding window (reference S289). Do not use a counter for a value that can decrease; use a gauge (reference S289).

A rate is the change in a counter divided by the time between two readings. If an error counter reads 1,200 and, 300 seconds later, 1,500, the rate is 300 / 300 = 1 error per second. If the second reading is lower than the first, the process most likely restarted, so treat the drop as a reset rather than a negative rate.

## Logs that line up

A syslog message carries a priority and a timestamp. RFC 5424 defines eight severities, from 0 Emergency through 3 Error, 4 Warning, 5 Notice and 6 Informational to 7 Debug, and calculates the priority value as facility × 8 + severity, so a Notice (5) from local use 4 (facility 20) has priority 165 (reference S287). The timestamp format comes from RFC 3339, which writes the date, a capital T, the time and either Z for UTC or an offset, as in `1985-04-12T23:20:50.52Z` or `1996-12-19T16:39:57-08:00` (reference S288). Timestamps in UTC with an explicit Z make events from different machines line up without guessing time zones, provided the clocks themselves are synchronized.

## Alerts that wait the right amount

An alerting rule pairs a condition with a duration. In Prometheus, the `for` clause keeps a newly true condition pending until it has held for the whole duration, and only then does the alert fire; `keep_firing_for` keeps it firing for a while after the condition clears, which stops a flapping signal from resolving and re-opening (reference S290). Choose the duration from the cost of waiting. A disk filling over hours can wait ten minutes; a payment service returning errors cannot.

Service level objectives give that choice a number. With a 99.9% objective over 30 days, the error budget is 0.1% of requests. The burn rate is how fast you spend it relative to the objective: at a burn rate of 1 you use exactly the whole budget in 30 days. A burn rate of 14.4 sustained for one hour spends 14.4 / 720 = 2% of the 30-day budget, and the SRE workbook pages on that, checked over both a 1-hour and a 5-minute window so the page stops soon after the errors do (reference S291). Judge an alert by its precision (how many pages were real), recall (how many real incidents paged), detection time and reset time (reference S291).

## Worked example

CPU utilization rises to 90 percent while the dashboard still meets its response target. This can be a capacity warning rather than an immediate outage. Conversely, CPU remains low while every request times out due to a missing route. Service success rate and latency reveal the second incident more directly than CPU alone.

Written as an alert, the second incident might read: practice web success rate below 95% for 2 minutes, measured from the client network, owner the service team, first steps check the route table and the service's own health endpoint. Every part of that line tells the person paged where to look.


## Practice

Use the supplied local HTTP check script to record timestamp, success and elapsed time. Stop the practice server and observe the failure record, then restart it. Define a small alert rule based on repeated failures. Keep the test bounded and use only your isolated service.

Then write your alert rule in words with a condition, a duration and an owner, and say what the duration costs: how long a real outage would last before anyone is told.


## Lab: a probe that pages

Run this as root in the disposable VM from the `labkit` directory. The probe asks the practice service for `/health` once a second from `vn-client`, prints an RFC 3339 UTC timestamp with each result and prints one alert line after three failures in a row.

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; do sleep 1; done
cat > /tmp/vn-probe.sh <<'PROBE'
fails=0
for i in 1 2 3 4 5 6 7 8 9 10; do
  if curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; then fails=0; r=ok; else fails=$((fails + 1)); r=fail; fi
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) probe=$i result=$r failures_in_a_row=$fails"
  [ "$fails" -eq 3 ] && echo "ALERT practice-web: 3 failed probes in a row from vn-client"
  sleep 1
done
PROBE
ip netns exec vn-client sh /tmp/vn-probe.sh &
sleep 3; kill %1
wait %2
ip netns exec vn-client ping -c 1 10.20.0.10
python3 labs/netlab.py down
```

The first probes succeed, the service is stopped, the counter of failures climbs and exactly one alert line prints when it reaches three. Ping still succeeds at the end, which is the point of the exercise: the host is reachable while the service is down. When this lab was run for the course, on an IPv4-only copy of the routed topology, probes 1 to 3 returned ok, probes 4 onwards failed, the alert printed after probe 6 and the final ping got 1 reply. In a second run the router's link to the server was taken down for about four seconds instead; the alert printed after the third failure and the next probe after the link came back returned ok and reset the count to zero.

## On Android

Android's NetworkCapabilities flags let an app tell "connected" from "working": NET_CAPABILITY_VALIDATED marks a network where the system found working internet access when it last checked, and NET_CAPABILITY_CAPTIVE_PORTAL marks one that needs a sign-in page first (reference S200). A health check inside an app should still test its own service, because a validated network says nothing about whether your server is up.

## Common mistake

"No alert" is not evidence of health unless the monitoring path itself is working. Test the alert pipeline with a controlled failure.

## Evidence to keep

A small dashboard specification and an alert with a runbook. Reading: S53, S54. Further reading: S289, S290, S291, S287, S288, S200.
