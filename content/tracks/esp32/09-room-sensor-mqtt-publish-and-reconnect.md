---
{
  "id": 9,
  "title": "Room sensor 2: MQTT publish and reconnect",
  "tier": "Pro",
  "format": "cards",
  "hook": "Publish room readings to a broker and recover when the broker restarts.",
  "evidence": "simulated",
  "references": ["S106", "S334", "S335", "S414"],
  "quiz": [
    {
      "question": "In MQTT, who passes a published message on to the subscribers?",
      "options": [
        "The sensor, which connects to each subscriber directly",
        "The broker",
        "The Wi-Fi router"
      ],
      "answer": 1,
      "explanation": "Publishers send messages to the broker, and the broker delivers them to clients subscribed to that topic."
    },
    {
      "question": "Which QoS level delivers a message at least once, so duplicates are possible?",
      "options": [
        "QoS 0",
        "QoS 2",
        "QoS 1"
      ],
      "answer": 2,
      "explanation": "QoS 0 is at most once, QoS 1 at least once, and QoS 2 exactly once."
    },
    {
      "question": "Which two practices make a room sensor's MQTT messages easier to use and safer?",
      "type": "multi",
      "options": [
        "Use a topic hierarchy such as home/lab/esp32-01/temperature",
        "Keep the broker password out of shared code and notes",
        "Put the Wi-Fi password in the topic name so the dashboard can find it",
        "Publish as fast as loop() can run"
      ],
      "answer": [0, 1],
      "explanation": "Clear topic hierarchies help subscribers, and secrets must stay out of shared files. Flooding the broker makes faults hard to diagnose."
    },
    {
      "question": "Put these steps in order for a sensor that recovers after the broker restarts.",
      "type": "order",
      "items": [
        "Notice that the MQTT connection is lost",
        "Wait briefly, then try to reconnect",
        "Reconnect to the broker once it is back",
        "Subscribe or publish again and confirm new readings arrive"
      ],
      "answer": [0, 1, 2, 3],
      "explanation": "Detect the loss, retry with a pause, reconnect, then prove data flows again."
    },
    {
      "question": "What is the name of the MQTT message the broker publishes when a device disconnects unexpectedly?",
      "type": "typed",
      "answer": ["last will", "last-will", "last will message", "will", "lwt", "last will and testament"],
      "explanation": "The last will lets subscribers see that a device vanished."
    }
  ]
}
---

## Send the readings somewhere useful

The sensor now reads the room. Next it must **send** each reading to a place the dashboard can listen. MQTT does that through a **broker**.

**You'll learn** topics, QoS basics, and how a sensor recovers when the broker restarts. Evidence: **simulated** MQTT log, not run against a real broker.

## Try it first: watch a simulated MQTT log

This bundled log is **simulated**. Step through a publish, a broker restart and the recovery.

::: {.vblock data-type="steps" data-id="esp9-c2s"}
1. `12:00:00 CONNECT esp32-01 -> broker OK`
2. `12:00:01 PUBLISH home/lab/esp32-01/temperature 22.4`
3. `12:01:00 PUBLISH home/lab/esp32-01/temperature 22.5`
4. `12:01:30 broker restarting; connection lost`
5. `12:01:35 reconnect failed; retry in 5 s`
6. `12:01:45 CONNECT esp32-01 -> broker OK`
7. `12:02:00 PUBLISH home/lab/esp32-01/temperature 22.5`

```json
{"steps": [
  {"title": "1. Connect", "detail": "The sensor connects to the broker with a unique client ID, esp32-01.", "check": "Two devices with the same client ID can knock each other off."},
  {"title": "2-3. Publish", "detail": "Each reading goes to the topic home/lab/esp32-01/temperature.", "check": "Subscribers to that topic receive the value."},
  {"title": "4. Broker restart", "detail": "The broker restarts and the connection drops.", "fail": "A sensor that gives up here needs a human to reset it."},
  {"title": "5. Retry", "detail": "The sensor waits and tries again instead of stopping.", "check": "Waiting between tries avoids hammering a broker that is still down."},
  {"title": "6-7. Recover", "detail": "The broker is back, the sensor reconnects, and the next reading is published.", "check": "Recovery is proven when a new reading arrives after the restart."}
]}
```
:::

## Topics: named channels for messages

A **topic** is a name like `home/lab/esp32-01/temperature`. It moves from general to specific. Subscribers choose topics, and wildcards such as `home/lab/#` match a branch.

Publishers and subscribers do not know about each other. The broker connects them.

**Takeaway:** Pick clear topic names once, and every later device fits the same pattern.

::: {.vblock data-type="microcheck" data-id="esp9-c3q"}
Which topic follows the pattern site/room/device/measurement?

- temperature
- home/lab/esp32-01/temperature
- ESP32 Temperature Now!

```json
{"answer": 1, "explanation": "A hierarchy from general to specific keeps topics tidy; keep names lowercase without spaces."}
```
:::

## QoS: how hard MQTT tries to deliver

::: {.vblock data-type="compare" data-id="esp9-c4"}
Compare MQTT QoS levels: QoS 0 at most once, QoS 1 at least once, QoS 2 exactly once.

```json
{"items": [
  {"name": "QoS 0", "summary": "At most once.", "specs": {"Duplicates": "No", "Loss": "Possible"}, "bestFor": "Frequent readings where the next one soon replaces a lost one."},
  {"name": "QoS 1", "summary": "At least once.", "specs": {"Duplicates": "Possible", "Loss": "Retried"}, "bestFor": "Readings you do not want to lose, if duplicates are harmless."},
  {"name": "QoS 2", "summary": "Exactly once.", "specs": {"Duplicates": "No", "Cost": "More exchanges"}, "bestFor": "Messages where a duplicate would cause harm."}
]}
```
:::

Two more features help dashboards. A **retained** message gives a new subscriber the last value at once. A **last will** is published by the broker if the device disappears unexpectedly.

::: {.vblock data-type="microcheck" data-id="esp9-c4q"}
A dashboard opens and should show the latest temperature immediately, without waiting for the next publish. Which feature helps?

- A retained message
- QoS 0
- A longer topic name

```json
{"answer": 0, "explanation": "The broker stores a retained message and sends it to new subscribers straight away."}
```
:::

## Break it: the sensor never comes back

::: {.vblock data-type="fault-finder" data-id="esp9-c5f"}
After a broker restart, the simulated log shows one failed reconnect, then silence. The code connects only inside setup() and never checks the connection in loop().

- The sensor is sending too many readings
- The code never retries after the connection drops
- The topic name is too long

```json
{"symptom": "No readings arrive after the broker restarts, even though the broker is back.", "faults": ["The sensor is sending too many readings", "The code never retries after the connection drops", "The topic name is too long"], "answer": 1, "fix": "In loop(), check whether MQTT is connected and reconnect with a short wait between tries, then publish again."}
```
:::

## Keep secrets out of shared code

Use a username and password on your broker, and keep Wi-Fi and broker passwords in a separate untracked file. Never paste them into shared code or notes.

On a network you do not fully control, use TLS so messages and passwords are not sent in plain text. Give each device its own client ID, such as esp32-01, so two boards never fight over one connection.

**Takeaway:** Treat every password as private, even on your home network.

## Lab path and optional parts

**Offline path:** step through the simulated log and answer the checks.

**If you want real parts (optional):** an ESP32 DevKit on USB, and Mosquitto on a computer or Raspberry Pi on **your own** network. Keep GPIO signals at **3.3 V** logic only.

## Common mistake → Quick fix

**Mistake:** Connecting once at boot and assuming the broker stays up forever.

**Quick fix:** Check the connection in `loop()` and reconnect with a wait between tries.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp9-c9"}
- **Broker** delivers published messages to subscribers.
- **Topic** hierarchy: site/room/device/measurement.
- QoS **0** at most once, **1** at least once, **2** exactly once.
- **Retained**: last value for new subscribers. **Last will**: device vanished.
- Reconnect after a broker restart, then prove new readings arrive.
:::
