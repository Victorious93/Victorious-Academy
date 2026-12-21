---
{
  "id": 10,
  "title": "Room dashboard 3: local display from sample readings",
  "tier": "Pro",
  "format": "cards",
  "hook": "Display ESP32 room readings locally and flag stale data instead of showing frozen numbers.",
  "references": [
    "S106",
    "S334",
    "S415",
    "S416"
  ],
  "quiz": [
    {
      "question": "Using the project's freshness rule (readings every 60 s, stale after > 3 missed intervals), how should the dashboard label a reading from 12:02:00 when the clock is 12:06:00?",
      "options": [
        "Stale (240 seconds old, which is more than 180 seconds)",
        "Live (under 5 minutes old)",
        "Deleted automatically",
        "Unknown because humidity is 42%"
      ],
      "answer": 0,
      "explanation": "At 12:06:00, a 12:02:00 reading is 240 s old—past the 180 s (3 x 60 s) threshold—so the dashboard must show it as stale."
    },
    {
      "type": "multi",
      "question": "Which three fields should a clear local sensor dashboard display for each reading?",
      "options": [
        "Temperature and humidity values with units (°C, %)",
        "Last-seen timestamp or age in seconds",
        "Live vs. stale status indicator",
        "Your Wi-Fi and MQTT broker passwords"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Values with units, last-seen age, and an explicit live/stale badge let you trust what you see; secrets never belong in UI output."
    },
    {
      "type": "order",
      "question": "Order the data flow for a local Pi dashboard backed by bundled or live MQTT readings.",
      "items": [
        "Receive a reading on room/sensor (or load the bundled sample log offline)",
        "Append the timestamped record to the local data file",
        "Compute reading age against the current clock",
        "Render the latest values with a Live or Stale badge on the local web page"
      ],
      "explanation": "Ingest first, persist with a timestamp, evaluate freshness, then render status clearly."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "If readings arrive every 60 seconds and become stale after more than 3 missed intervals, what is the threshold in seconds?",
      "answer": [
        "180"
      ],
      "explanation": "3 intervals x 60 seconds = 180 seconds; any age greater than 180 s is marked stale."
    },
    {
      "question": "Why is a frozen dashboard that hides the last-seen timestamp dangerous during troubleshooting?",
      "options": [
        "It makes a dead sensor or stopped broker look healthy because old numbers stay on screen",
        "It doubles the Pi's CPU temperature",
        "It blocks SSH port 22",
        "It rewrites the ESP32 firmware"
      ],
      "answer": 0,
      "explanation": "Showing an old value without age or a stale indicator hides failures until someone notices the numbers never move."
    }
  ]
}
---

## Show live vs. stale readings clearly

A dashboard is only useful if you can tell whether its numbers are **fresh** or **frozen**. Here you connect the ESP32's bundled sample readings to a simple local Pi web view that enforces the same freshness rule from Part 1: readings arrive every **60 s** and become **stale** when older than **180 s** (more than 3 missed intervals).

**You'll learn** how to structure sample readings, evaluate freshness, and spot a frozen display. Evidence: **simulated / desk-checked** using bundled sample data.

## Try it first: inspect the bundled sample readings

These four synthetic readings come straight from the ESP32 Part 1 handoff, plus a simulated check at `12:06:00`.

| Time | Temp (°C) | Humidity (%) | Age at 12:03:20 | Status at 12:03:20 |
|---|---|---|---|---|
| 12:00:00 | 22.4 | 41 | 200 s | history |
| 12:01:00 | 22.5 | 41 | 140 s | history |
| 12:02:00 | 22.5 | 42 | 80 s | history |
| 12:03:00 | 22.6 | 42 | 20 s | **LIVE** |

::: {.vblock data-type="predict" data-id="pi10-c2p"}
No new reading arrives after `12:03:00`. At `12:06:30`, the last reading is 210 seconds old. What should the dashboard display?

- **STALE** badge alongside `22.6 °C / 42 % (last seen 210 s ago)`
- **LIVE** because `22.6 °C` is a normal room temperature
- A blank white page with no explanation

```json
{"answer": 0, "why": "210 s exceeds the 180 s threshold. Keeping the last value visible with a clear STALE badge and age tells you both what was last measured and that updates stopped."}
```
:::

## Design the local dashboard flow

Keep the Pi dashboard lightweight: one small listener writes incoming `room/sensor` JSON lines to `/srv/room-dash/readings.jsonl`, and a local HTTP server renders the latest record plus its age.

::: {.vblock data-type="steps" data-id="pi10-c3s"}
1. Ingest: subscriber appends `{"ts":"12:03:00","temp_c":22.6,"hum_pct":42}`.
2. Check clock: `age = now - last_ts`.
3. Classify: `age <= 180` → **LIVE**, `age > 180` → **STALE**.
4. Serve: bind the dashboard to LAN port `8080` under an unprivileged `dash` user.

```json
{"steps": [
  {"title": "1. Append reading", "detail": "Store one JSON line per reading so backups and debugging stay human-readable.", "check": "Works identically with live MQTT or bundled offline sample data."},
  {"title": "2. Compute age", "detail": "Compare the latest reading's timestamp against the Pi's current clock.", "check": "Keep the Pi's clock synced on your LAN so age math stays accurate."},
  {"title": "3. Apply stale rule", "detail": "Mark anything older than 180 s as STALE instead of pretending it is current.", "check": "Matches the exact 3-interval rule from ESP32 Lesson 10."},
  {"title": "4. Serve locally", "detail": "Run under User=dash with systemd Restart=on-failure on LAN port 8080.", "check": "Check with curl http://192.168.1.10:8080 from another LAN device."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="pi10-c3q"}
At `12:04:00`, the latest reading timestamp is `12:03:00`. Is the dashboard LIVE or STALE?

- LIVE (60 s old, within the 180 s threshold)
- STALE (older than 30 s)
- Invalid because humidity stayed at 42 %

```json
{"answer": 0, "why": "60 seconds is within the 180-second freshness window."}
```
:::

## Spot display vs. broker faults

::: {.vblock data-type="fault-finder" data-id="pi10-c4f"}
Symptom: The dashboard shows **STALE (last seen 10 minutes ago)**, but `mosquitto_sub` on the Pi shows fresh readings arriving every minute.

```json
{
  "symptom": "Dashboard shows STALE while mosquitto_sub still receives fresh readings.",
  "faults": [
    "The ESP32 battery died",
    "The broker works, so the dashboard's subscriber or writer process stopped updating readings.jsonl",
    "The room temperature stopped changing"
  ],
  "answer": 1,
  "fix": "Check systemctl status room-dash and journalctl -u room-dash -n 20, verify file permissions on /srv/room-dash/readings.jsonl, and restart the service."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi10-c4q"}
What should you check first when the dashboard shows STALE?

- Whether `mosquitto_sub` still sees new messages from the ESP32
- Whether your browser theme is dark or dim
- Whether the Pi's HDMI cable is plugged in

```json
{"answer": 0, "why": "Subscribing directly to the broker splits the problem in half: sensor/broker side vs. dashboard side."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Use the bundled 4-row sample dataset above to test the age calculation and stale badge rules entirely offline.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W with its **official power supply** and microSD card. Shut down cleanly before removing power, keep GPIO at **3.3 V** only, and serve the dashboard on your **local network only**.

## Common mistake

Hiding timestamps and showing only the last temperature number. A silent failure then looks identical to a steady room. Always display last-seen age and a clear LIVE / STALE status.
