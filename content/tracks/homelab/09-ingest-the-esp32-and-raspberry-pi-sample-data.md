---
{
  "id": 9,
  "title": "Ingest the ESP32 & Raspberry Pi sample data",
  "tier": "Pro",
  "format": "cards",
  "evidence": "simulated",
  "references": [
    "S334",
    "S414",
    "S423",
    "S429",
    "S430",
    "S433"
  ],
  "quiz": [
    {
      "question": "In the three-track ESP32 → Raspberry Pi → Homelab chain, what role does the Homelab Compose stack play?",
      "options": [
        "It replaces the ESP32's 3.3 V GPIO pins",
        "It provides long-term storage, dashboards (Grafana or Home Assistant), health monitoring, and tested backups on a dedicated LAN host",
        "It broadcasts your room temperature to the public internet"
      ],
      "answer": 1,
      "explanation": "The ESP32 measures the room, the Pi acts as a local MQTT gateway/dashboard, and the Homelab stack adds durable storage, monitoring, and tested recovery."
    },
    {
      "question": "In our bundled sample stream, which MQTT topic carries the ESP32 room temperature reading?",
      "type": "typed",
      "answer": [
        "home/lab/esp32-01/temperature"
      ],
      "explanation": "Matching the exact topic (`home/lab/esp32-01/temperature`) from the ESP32 and Raspberry Pi tracks keeps the pipeline consistent."
    },
    {
      "question": "Why should the dashboard inspect each reading's timestamp instead of only showing the last number received?",
      "options": [
        "So a dead sensor or stopped broker is visibly marked STALE instead of displaying a frozen reading as live",
        "Because MQTT cannot send numbers without a calendar",
        "To increase Wi-Fi transmit power"
      ],
      "answer": 0,
      "explanation": "A frozen temperature looks normal unless the dashboard compares the reading's timestamp against the current clock and flags stale data."
    },
    {
      "question": "Which two practices keep the ESP32 → Pi → Homelab pipeline safe?",
      "type": "multi",
      "options": [
        "Require MQTT username/password authentication with strong unique credentials on the LAN broker",
        "Keep the broker and dashboard strictly off the public internet using synthetic sample data for drills",
        "Allow anonymous write access to the broker from the WAN",
        "Hardcode your home Wi-Fi password into public Git commits"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Authenticated LAN-only MQTT plus synthetic drill data keeps the entire chain private and safe."
    },
    {
      "question": "Place the end-to-end data flow of the three-track project in order.",
      "type": "order",
      "items": [
        "ESP32 reads synthetic room temperature and humidity over 3.3 V I²C",
        "ESP32 publishes JSON/value readings to home/lab/esp32-01/temperature over LAN MQTT",
        "Raspberry Pi gateway / Mosquitto broker forwards or serves the readings locally",
        "Homelab Compose stack stores readings in a named volume and charts fresh vs stale status"
      ],
      "explanation": "Readings flow from the ESP32 sensor through MQTT and the Pi gateway into the Homelab Compose stack for storage and visualization."
    }
  ]
}
---

## Close the three-track project chain

In the **ESP32** track, your sensor published `22.7 C` to `home/lab/esp32-01/temperature`. In the **Raspberry Pi** track, you hosted a local Mosquitto broker and starter dashboard. Now your **Homelab** Compose stack ingests that same stream for durable storage, Grafana or Home Assistant charting, and tested backups.

**You'll learn** to trace synthetic ESP32 and Pi readings into a homelab Compose stack and spot stale or mismatched topics. Evidence: **simulated** with bundled sample readings, not verified on physical ESP32, Pi, or homelab hardware.

## Inspect the bundled synthetic sensor stream

Bundled **simulated** MQTT payload and homelab collector log (synthetic room readings only):

```text
12:10:01 MQTT RX  home/lab/esp32-01/temperature  {"c":22.7,"ts":"2026-12-21T12:10:01Z"}
12:10:01 MQTT RX  home/lab/esp32-01/humidity     {"pct":42,"ts":"2026-12-21T12:10:01Z"}
12:10:02 INGEST   stored 2 points -> volume sensor_data (status: FRESH)
12:15:30 MONITOR  no reading for 328s -> dashboard badge: STALE
```

Notice how the collector writes into a named volume (`sensor_data`) and flags the tile **STALE** once readings stop arriving past the freshness threshold.

## Step through the ESP32 → Pi → Homelab pipeline

Each track owns one clear job in the chain so you can test or replace any single piece without rewriting the whole system.

::: {.vblock data-type="steps" data-id="hl9-c2"}
Steps: 1. ESP32 sensor -> 2. Raspberry Pi / Mosquitto LAN broker -> 3. Homelab Compose collector + named volume -> 4. Grafana / Home Assistant LAN dashboard.

```json
{
  "steps": [
    {
      "title": "1. ESP32 node",
      "detail": "Publishes synthetic temperature and humidity to home/lab/esp32-01/# over LAN Wi-Fi."
    },
    {
      "title": "2. Pi / Mosquitto broker",
      "detail": "Authenticates the client on the private LAN and routes messages to subscribers."
    },
    {
      "title": "3. Homelab collector",
      "detail": "Subscribes inside the Compose network, validates timestamps, and writes to a named volume."
    },
    {
      "title": "4. Private dashboard",
      "detail": "Grafana or Home Assistant plots trends on dashboard.home.arpa and warns if data goes stale."
    }
  ]
}
```
:::

## Predict first: what happens if the MQTT topic has a typo?

Small naming mismatches between the publisher and subscriber are the number-one reason a fresh pipeline shows an empty chart.

::: {.vblock data-type="predict" data-id="hl9-c3"}
The ESP32 publishes to home/lab/esp32-01/temperature, but your collector subscribes to home/lab/esp32-01/temp. What shows on the dashboard?

- MQTT auto-corrects the spelling
- The collector receives zero messages and the dashboard shows no data / STALE
- The broker deletes the Docker volume

```json
{
  "prompt": "The ESP32 publishes to home/lab/esp32-01/temperature, but your collector subscribes to home/lab/esp32-01/temp. What happens?",
  "options": [
    "MQTT auto-corrects the spelling",
    "The collector receives zero messages and the dashboard shows no data / STALE",
    "The broker deletes the Docker volume"
  ],
  "answer": 1,
  "why": "MQTT topics are exact, case-sensitive strings. Even a single shortened word means the subscription never matches."
}
```
:::

## Break it & fix it: healthy broker, blank graph

In a simulated drill, `broker` is `UP = 1` and `mosquitto_sub -t 'home/lab/#'` shows fresh `22.7 C` messages every minute, yet the homelab dashboard still shows **STALE**. Collector logs print: `MQTT auth failed: bad username or password`.

::: {.vblock data-type="fault-finder" data-id="hl9-c4"}
Fault options: 1) ESP32 sensor died, 2) Collector's MQTT credentials in .env do not match the broker password file, 3) Port 3000 is blocked.

```json
{
  "prompt": "Where is the fault in this simulated ingestion failure?",
  "faults": [
    "The ESP32 sensor stopped publishing",
    "The collector's MQTT credentials in .env do not match the broker's password file",
    "Grafana port 3000 is blocked by DNS"
  ],
  "answer": 1,
  "fix": "Update the collector's strong unique MQTT password in the local .env file to match the Mosquitto passwd entry, then run docker compose up -d."
}
```
:::

## Quick check: wildcard subscription

When one room node publishes several metrics under a shared prefix, MQTT wildcards keep your collector subscription short and clean.

::: {.vblock data-type="microcheck" data-id="hl9-c5"}
Which Mosquitto topic filter matches both `home/lab/esp32-01/temperature` and `home/lab/esp32-01/humidity`?

```json
{
  "type": "single",
  "question": "Which Mosquitto topic filter matches both home/lab/esp32-01/temperature and home/lab/esp32-01/humidity?",
  "options": [
    "home/lab/esp32-01/+",
    "home/lab/esp32-01/only",
    "temperature/esp32-01"
  ],
  "answer": 0,
  "explanation": "In MQTT (mqtt(7)), `+` is the single-level wildcard, matching any one topic segment under `home/lab/esp32-01/`."
}
```
:::

## Quick check: freshness proof

Checking timestamps on every incoming reading turns a passive chart into a trustworthy monitoring tool.

::: {.vblock data-type="microcheck" data-id="hl9-c6"}
Why is a visible STALE badge mandatory on a room-sensor dashboard?

```json
{
  "type": "single",
  "question": "Why is a visible STALE badge mandatory on a room-sensor dashboard?",
  "options": [
    "So you immediately notice when a sensor or gateway stops reporting instead of trusting an old number",
    "To expose the dashboard to public search engines",
    "To save 1% CPU on the router"
  ],
  "answer": 0,
  "explanation": "Silent failures look like steady temperatures unless freshness is checked against each message's timestamp."
}
```
:::

## Common mistake

Allowing anonymous unauthenticated MQTT connections (`allow_anonymous true`) while bridging networks. Keep Mosquitto strictly LAN-only with strong unique per-client credentials and use synthetic data for practice.

**If you want real hardware (optional):** point your Raspberry Pi Mosquitto bridge at your homelab Compose stack on the same LAN. Everything here is 100% completable offline.
