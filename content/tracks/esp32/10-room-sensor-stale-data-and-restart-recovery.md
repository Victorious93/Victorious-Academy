---
{
  "id": 10,
  "title": "Room sensor 3: stale data and restart recovery",
  "tier": "Pro",
  "format": "cards",
  "hook": "Make missing readings show as stale, and prove the sensor recovers after a reboot.",
  "evidence": "simulated",
  "references": ["S106", "S334", "S414"],
  "quiz": [
    {
      "question": "Why is showing an old reading as if it were current a problem?",
      "options": [
        "It uses too much memory",
        "A viewer may trust a value that no longer reflects the room",
        "It changes the sensor's address"
      ],
      "answer": 1,
      "explanation": "Without an age check, a dashboard can keep showing the last value long after the sensor stopped."
    },
    {
      "question": "In this project, a reading is marked stale when it is older than how many missed one-minute intervals?",
      "options": [
        "3 intervals (more than 180 seconds)",
        "1 second",
        "24 hours"
      ],
      "answer": 0,
      "explanation": "The project rule is: mark a reading stale when no new reading has arrived for more than 3 expected intervals."
    },
    {
      "question": "Which two pieces of information help a dashboard decide whether a reading is fresh?",
      "type": "multi",
      "options": [
        "The time the reading was received or a timestamp sent with it",
        "The expected interval between readings",
        "The colour of the sensor's enclosure",
        "The length of the topic name"
      ],
      "answer": [0, 1],
      "explanation": "Age is compared with the expected interval, so both the time and the interval matter."
    },
    {
      "question": "Put these steps in order to prove recovery after a sensor reboot.",
      "type": "order",
      "items": [
        "Record the last reading and its time",
        "Restart the sensor",
        "Watch the boot banner and reconnect on serial or the broker log",
        "Confirm a new reading arrives with a newer time",
        "Confirm the dashboard shows the new reading as fresh"
      ],
      "answer": [0, 1, 2, 3, 4],
      "explanation": "Recovery is proven by a newer reading after the restart, not just by the device powering on."
    },
    {
      "question": "Readings arrive every 60 seconds. Above how many seconds old does the project rule mark a reading stale?",
      "type": "typed",
      "answer": ["180"],
      "numeric": true,
      "tolerance": 0,
      "explanation": "3 x 60 = 180 seconds, and a reading is stale when it is more than 180 seconds old."
    }
  ]
}
---

## Old numbers can look perfectly fine

If the sensor stops, the dashboard may keep showing its last reading. Nothing looks broken, but the number is old.

**You'll learn** how timestamps and heartbeats reveal missing data, and how to prove recovery after a reboot. Evidence: **simulated** with bundled sample readings.

## Try it first: spot the gap in the sample readings

Bundled **sample** readings, one per minute:

| Received | Temperature | Status |
|---|---|---|
| 12:00:00 | 22.4 °C | fresh |
| 12:01:00 | 22.5 °C | fresh |
| 12:02:00 | 22.5 °C | fresh |
| 12:06:10 | 22.6 °C | ? |

::: {.vblock data-type="predict" data-id="esp10-c2p"}
At 12:06:10, the last earlier reading was received at 12:02:00. Should the 22.5 °C value still be shown as current at 12:06:00?

- Yes, the last value is always current
- No, it is 240 seconds old, so it should be marked stale
- No, because the temperature changed

```json
{"answer": 1, "why": "From 12:02:00 to 12:06:00 is 240 seconds. That is more than 3 missed one-minute intervals (180 seconds), so the project rule marks it stale."}
```
:::

## Timestamps and heartbeats

A **timestamp** says when a reading was taken or received. A **heartbeat** is a small periodic message that says "I am still alive", even when the value has not changed.

Compare the age of the newest reading with the **expected interval**. In this project the sensor sends every 60 seconds.

**Takeaway:** A value without a time cannot tell you whether it is fresh.

::: {.vblock data-type="microcheck" data-id="esp10-c3q"}
What does a heartbeat tell a dashboard?

- The sensor is still alive
- The exact room temperature
- The Wi-Fi password

```json
{"answer": 0, "explanation": "A heartbeat is a periodic sign of life, useful even when readings do not change."}
```
:::

## The stale rule for this project

Mark a reading **stale** when no new reading has arrived for more than **3 expected intervals**. With one reading per minute, that is more than 180 seconds.

| Age of last reading | Status |
|---|---|
| 60 s | fresh |
| 180 s | fresh (not more than 180 s) |
| 181 s or more | stale |

Show the word **stale** as a label, not only a colour change.

::: {.vblock data-type="microcheck" data-id="esp10-c4q"}
The last reading is 150 seconds old and readings come every 60 seconds. What status does the project rule give?

- Fresh
- Stale
- Unknown sensor

```json
{"answer": 0, "explanation": "150 seconds is not more than 180 seconds, so the reading is still fresh."}
```
:::

## Prove recovery after a reboot

Recovery means more than the board turning on. Prove it:

::: {.vblock data-type="steps" data-id="esp10-c5s"}
1. `12:03:00 last reading 22.5 °C`
2. `sensor restarted (EN/RESET or power cycle)`
3. `rst:0x1 boot banner: Victorious room sensor v1`
4. `Wi-Fi connected; MQTT CONNECT OK`
5. `12:06:10 PUBLISH 22.6 °C`
6. `dashboard: 22.6 °C, fresh`

```json
{"steps": [
  {"title": "1. Before", "detail": "Note the last reading and its time.", "check": "This is your baseline."},
  {"title": "2. Restart", "detail": "Restart the sensor on purpose.", "check": "Readings stop for a while."},
  {"title": "3-4. Rejoin", "detail": "The boot banner appears, then Wi-Fi and MQTT reconnect.", "fail": "If it stops here, the fault is in boot, Wi-Fi or MQTT reconnect."},
  {"title": "5. New reading", "detail": "A reading with a newer time arrives.", "check": "12:06:10 is newer than 12:03:00."},
  {"title": "6. Fresh again", "detail": "The dashboard shows the new reading as fresh.", "check": "Recovery is proven by the new reading, not just by power."}
]}
```
:::

## Break it: stale data shown as fresh

::: {.vblock data-type="fault-finder" data-id="esp10-c6f"}
The sensor was unplugged 10 minutes ago, but the dashboard still shows 22.5 °C with no warning.

- The room temperature has not changed
- The dashboard shows the last value without checking its age
- The sensor address changed

```json
{"symptom": "An old reading is displayed as if it were current.", "faults": ["The room temperature has not changed", "The dashboard shows the last value without checking its age", "The sensor address changed"], "answer": 1, "fix": "Store the time of each reading and mark it stale when it is older than 3 expected intervals, with a visible stale label."}
```
:::

## Lab path and optional parts

**Offline path:** use the sample table and simulated restart log above.

**If you want real parts (optional):** your ESP32 room sensor on USB and a broker on your own network. Unplug USB to simulate a failure; never use mains power. Keep every GPIO signal at **3.3 V** logic only.

## Common mistake → Quick fix

**Mistake:** Treating "the last value is still on screen" as proof the sensor works.

**Quick fix:** Check the age of the reading against the expected interval.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp10-c9"}
- Store a **time** with every reading.
- **Heartbeat**: periodic sign of life.
- Project rule: **stale** after more than 3 missed intervals (over 180 s at one per minute).
- Label stale data with words, not colour alone.
- Recovery is proven by a **newer reading** after the restart.
:::
