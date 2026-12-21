---
{
  "id": 6,
  "title": "Monitoring basics",
  "tier": "Intermediate",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S289",
    "S290",
    "S429",
    "S430"
  ],
  "quiz": [
    {
      "question": "In Prometheus, what does the built-in metric `up == 0` mean for a monitored target?",
      "options": [
        "The target is healthy and idle",
        "The last scrape failed, so the target is unreachable or down",
        "The target's disk is 0% full"
      ],
      "answer": 1,
      "explanation": "Prometheus automatically records `up = 1` when a scrape succeeds and `up = 0` when the scrape fails."
    },
    {
      "question": "Which Prometheus metric type can go both up and down, such as current RAM usage or room temperature?",
      "type": "typed",
      "answer": [
        "gauge",
        "a gauge"
      ],
      "explanation": "A gauge represents a single value that can rise or fall, while a counter only increases (or resets on restart)."
    },
    {
      "question": "Why should a Prometheus alerting rule use a `for:` duration (like `for: 5m`) before firing?",
      "options": [
        "To avoid noisy false alerts from a brief one-second blip or container restart",
        "Because Prometheus cannot check metrics more than once a day",
        "To delete old logs automatically"
      ],
      "answer": 0,
      "explanation": "Requiring a condition to hold for a short window filters out momentary blips while still catching real outages."
    },
    {
      "question": "Which two signals on a homelab health dashboard warn you *before* a service crashes completely?",
      "type": "multi",
      "options": [
        "Root or volume disk usage climbing past 85–90%",
        "Repeated container restarts or rising scrape latency",
        "The host's MAC address staying constant",
        "The dashboard using a dark theme"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Filling disks and repeated restarts are classic early warnings before a hard crash or corrupted database."
    },
    {
      "question": "Place the four stages of a Prometheus + Grafana monitoring loop in order.",
      "type": "order",
      "items": [
        "Service or exporter exposes metrics on a private /metrics endpoint",
        "Prometheus scrapes the endpoint on a fixed schedule",
        "Prometheus stores time-series samples and evaluates alerting rules",
        "Grafana queries Prometheus to render your LAN-only health dashboard"
      ],
      "explanation": "Exporters expose metrics, Prometheus scrapes and stores them, and Grafana visualizes the stored time series."
    }
  ]
}
---

## Know something broke before you guess

A quiet homelab should not require SSHing into every box just to check if your broker is alive. **Monitoring** collects lightweight numbers—up/down status, CPU, RAM, and disk usage—on a schedule so one private **Grafana** dashboard tells you the truth in two seconds.

**You'll learn** to read a simulated up/down and health dashboard and spot early warnings. Evidence: **simulated** with bundled synthetic metrics, not verified on physical homelab hardware.

## Read a simulated homelab health panel

Bundled **simulated** snapshot from a LAN-only Prometheus + Grafana dashboard (synthetic host data):

```text
TARGET              UP   CPU%   RAM%   DISK%   LAST SCRAPE
broker.home.arpa    1    4%     18%    41%     2s ago
pi-gw.home.arpa     1    11%    36%    94%     3s ago   [WARN]
backup.home.arpa    0    --     --     --      4m ago   [DOWN]
```

Prometheus tracks each scrape with `up` (`1` = healthy, `0` = unreachable). A **gauge** like disk percentage can rise or fall, while a **counter** like total requests only climbs until restart.

## Predict first: which problem will silently break logging next?

Look closely at `pi-gw.home.arpa` in the simulated panel above. It still responds to scrapes, yet one number is already in the danger zone.

::: {.vblock data-type="predict" data-id="hl6-c2"}
pi-gw.home.arpa still shows UP = 1, but DISK% is 94%. What happens if you ignore it?

- Nothing, Linux stops using disk space at 95%
- Logs or databases fill the remaining 6% and services fail to write or start
- CPU usage drops to zero permanently

```json
{
  "prompt": "pi-gw.home.arpa still shows UP = 1, but DISK% is 94%. What happens if you ignore it?",
  "options": [
    "Nothing, Linux stops using disk space at 95%",
    "Logs or databases fill the remaining 6% and services fail to write or start",
    "CPU usage drops to zero permanently"
  ],
  "answer": 1,
  "why": "A full disk breaks log rotation, SQLite/Grafana writes, and container restarts—often turning a minor warning into a full outage."
}
```
:::

## Step through the scrape-to-alert pipeline

Prometheus uses a **pull** model: it fetches `/metrics` over your private LAN on a timer instead of waiting for every host to push. That makes it immediately obvious when a target goes silent.

::: {.vblock data-type="steps" data-id="hl6-c3"}
Steps: 1. Exporter exposes /metrics -> 2. Prometheus scrapes on schedule -> 3. Alert rule checks for: 5m -> 4. Grafana renders LAN dashboard.

```json
{
  "steps": [
    {
      "title": "1. Expose /metrics",
      "detail": "Node exporter or app publishes plain-text counters and gauges on a private LAN port."
    },
    {
      "title": "2. Scrape & store",
      "detail": "Prometheus pulls samples every 15–30 seconds and writes time-series data locally."
    },
    {
      "title": "3. Evaluate alerts",
      "detail": "An alerting rule like up == 0 for: 5m avoids false alarms during a quick restart."
    },
    {
      "title": "4. View in Grafana",
      "detail": "Grafana queries Prometheus to draw up/down tiles, disk gauges, and trend lines."
    }
  ]
}
```
:::

## Quick check: gauge vs counter

Choosing the right metric type determines whether you graph raw values directly or calculate a rate over time.

::: {.vblock data-type="microcheck" data-id="hl6-c4"}
Which Prometheus metric type fits current room temperature or free RAM (values that go both up and down)?

```json
{
  "type": "single",
  "question": "Which Prometheus metric type fits current room temperature or free RAM (values that go both up and down)?",
  "options": [
    "Counter",
    "Gauge",
    "Static IP"
  ],
  "answer": 1,
  "explanation": "Gauges move up and down; counters only accumulate upward until a process resets."
}
```
:::

## Break it & fix it: `backup.home.arpa` shows `UP = 0`

In the simulated panel, `backup.home.arpa` has `UP = 0` for four minutes while `broker.home.arpa` stays `UP = 1`. Comparing a broken target against a healthy sibling narrows down the fault fast.

::: {.vblock data-type="fault-finder" data-id="hl6-c5"}
Fault options: 1) Prometheus itself crashed, 2) backup.home.arpa host/exporter is down or unreachable on its scrape port, 3) Grafana theme is wrong.

```json
{
  "prompt": "What does UP = 0 on backup.home.arpa (while broker stays UP = 1) tell you?",
  "faults": [
    "Prometheus itself has crashed",
    "backup.home.arpa (or its exporter service) is down or unreachable on its scrape port",
    "Grafana's dark theme hid the metric"
  ],
  "answer": 1,
  "fix": "Check whether backup.home.arpa is powered on and its exporter container is running (`docker ps -a` and `docker logs`)."
}
```
:::

## Quick check: alert hygiene

Alert fatigue makes people ignore real warnings, so every rule should wait long enough to skip normal brief restarts.

::: {.vblock data-type="microcheck" data-id="hl6-c6"}
Why add `for: 5m` to an `up == 0` alerting rule?

```json
{
  "type": "single",
  "question": "Why add for: 5m to an up == 0 alerting rule?",
  "options": [
    "To prevent noisy alerts during a brief container update or restart",
    "To expose Prometheus to the public internet",
    "To erase historical graphs every five minutes"
  ],
  "answer": 0,
  "explanation": "A short hold window filters out brief restarts so every alert you receive actually deserves attention."
}
```
:::

## Common mistake

Exposing Prometheus `/metrics` or Grafana on the public internet, or leaving default `admin/admin` credentials on Grafana. Keep both strictly LAN-only with strong unique passwords and synthetic sample data while practicing.

**If you want real hardware (optional):** add Prometheus and Grafana to your Compose stack on a Pi or Linux VM. All drills here work 100% offline.
