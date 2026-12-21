---
{
  "id": 12,
  "title": "Room sensor 5: capstone and fault drill",
  "tier": "Pro",
  "format": "cards",
  "hook": "Build, break and fix the full ESP32 room sensor, then hand off to the Raspberry Pi dashboard.",
  "evidence": "simulated",
  "references": ["S102", "S106", "S334", "S407", "S413"],
  "quiz": [
    {
      "question": "Which order matches the room sensor's path from measurement to dashboard?",
      "type": "order",
      "items": [
        "Read temperature and humidity from the I²C sensor",
        "Connect to Wi-Fi",
        "Publish the reading to the MQTT broker",
        "The dashboard receives the reading and checks its age"
      ],
      "answer": [0, 1, 2, 3],
      "explanation": "The sensor measures, joins the network, publishes, and the dashboard checks freshness."
    },
    {
      "question": "The I²C scan finds the sensor, but no MQTT messages arrive and serial shows repeated reconnect failures. Which part should you check first?",
      "options": [
        "The sensor's SDA wire",
        "The broker address, broker state and network connection",
        "The LED pin"
      ],
      "answer": 1,
      "explanation": "A working scan shows the sensor side is fine, so the fault is on the path to the broker."
    },
    {
      "question": "Which two checks prove the room sensor capstone works?",
      "type": "multi",
      "options": [
        "A new reading arrives after the sensor restarts",
        "The dashboard marks missing readings as stale",
        "The board's power LED is lit",
        "The topic name contains the word home"
      ],
      "answer": [0, 1],
      "explanation": "The roadmap asks you to prove readings recover after a restart and that missing data is marked stale."
    },
    {
      "question": "Which voltage rule applies to every ESP32 GPIO connection in this project?",
      "options": [
        "5 V signals are fine on any pin",
        "12 V signals are fine if brief",
        "3.3 V logic only; never apply 5 V to a GPIO pin"
      ],
      "answer": 2,
      "explanation": "ESP32 GPIO pins use 3.3 V logic, and 5 V can damage the chip."
    },
    {
      "question": "In the bundled fault drill, the dashboard shows a stale label while the sensor keeps publishing. The dashboard clock is correct, but every reading carries a timestamp from the year 2020. Which field is wrong?",
      "type": "typed",
      "answer": ["timestamp", "the timestamp", "timestamps", "reading timestamp"],
      "explanation": "A wrong timestamp makes fresh readings look old, so the dashboard marks them stale."
    }
  ]
}
---

## Put the whole room sensor together

You can read the sensor, publish over MQTT, spot stale data and estimate battery life. Now combine them, then break the system on purpose and fix it.

**You'll learn** to prove the room sensor works end to end. Evidence: **simulated** with bundled logs and sample readings, not verified on physical ESP32 hardware.

## Try it first: follow one reading end to end

Bundled **simulated** log of one healthy cycle:

```text
12:10:00 I2C 0x76: 22.7 C, 42 %
12:10:00 Wi-Fi connected
12:10:01 MQTT PUBLISH home/lab/esp32-01/temperature 22.7
12:10:01 dashboard: 22.7 C, fresh
```

::: {.vblock data-type="checklist" data-id="esp12-c2"}
- The I²C scan finds the sensor at its address.
- Serial shows Wi-Fi connected.
- The broker log shows each reading on the right topic.
- The dashboard shows the newest reading as fresh.
- After a restart, a newer reading arrives.
- When readings stop, the dashboard shows a stale label.
:::

## The build, in four parts

| Part | Lesson | Proof |
|---|---|---|
| Sensor | 8 | Scan finds the address; values look sensible |
| MQTT | 9 | Readings arrive; reconnect works after a broker restart |
| Stale data | 10 | Old readings are labelled stale |
| Power | 11 | Battery estimate written down with its assumptions |

**Takeaway:** Prove each part separately before testing the whole chain.

::: {.vblock data-type="microcheck" data-id="esp12-c3q"}
The I²C scan finds nothing. Which later parts can you not test yet?

- Publishing real sensor readings
- Opening the serial monitor
- Charging a battery

```json
{"answer": 0, "explanation": "Without a sensor reading there is no real measurement to publish, so fix the sensor side first."}
```
:::

## Fault drill 1: readings stop after a restart

::: {.vblock data-type="fault-finder" data-id="esp12-c4f"}
After a restart, serial shows the boot banner and "Wi-Fi connected", but no MQTT CONNECT line. The broker address in the code is 192.168.1.99, while the broker is at 192.168.1.10.

- The I²C sensor lost its address
- The broker address in the code is wrong
- Deep sleep erased the topic name

```json
{"symptom": "Wi-Fi connects after restart, but MQTT never connects.", "faults": ["The I2C sensor lost its address", "The broker address in the code is wrong", "Deep sleep erased the topic name"], "answer": 1, "fix": "Set the broker address to 192.168.1.10, restart, and confirm MQTT CONNECT OK followed by a new publish."}
```
:::

## Fault drill 2: fresh readings labelled stale

::: {.vblock data-type="fault-finder" data-id="esp12-c5f"}
Readings arrive every minute, but the dashboard labels each one stale as soon as it arrives. Every payload timestamp shows the year 2020.

- The sensor publishes too often
- The reading timestamps are wrong, so fresh readings look old
- The broker deletes retained messages

```json
{"symptom": "New readings are labelled stale immediately.", "faults": ["The sensor publishes too often", "The reading timestamps are wrong, so fresh readings look old", "The broker deletes retained messages"], "answer": 1, "fix": "Fix the timestamp source, or have the dashboard record the time it received each reading, then check that new readings show as fresh."}
```
:::

::: {.vblock data-type="microcheck" data-id="esp12-c5q"}
Which two results prove the capstone? Pick both.

- A new reading arrives after a restart
- Missing readings are marked stale
- The power LED is on

```json
{"type": "multi", "answer": [0, 1], "explanation": "The project goal is recovery after restart plus stale marking of missing data."}
```
:::

## Hand-off to the Raspberry Pi dashboard

Part 2 of the chain moves to the [Raspberry Pi track](#track/raspberry-pi/1). The Pi will run the broker and a local dashboard that receives these readings.

Leave behind: the topic names, the sample readings, and the stale rule (stale after more than 3 missed intervals).

## Lab path and optional parts

**Offline path:** use the bundled log, the checklist and both fault drills. The full lab and answer key are in the [track lab](#track/esp32/lab).

**If you want real parts (optional):** ESP32 DevKit, I²C temperature/humidity breakout, breadboard, jumper wires and a USB data cable. USB power only, 3.3 V logic only, and no Wi-Fi passwords in shared code.

## Common mistake → Quick fix

**Mistake:** Changing several things at once when the chain breaks.

**Quick fix:** Test sensor, Wi-Fi, MQTT and dashboard in order, and change one thing at a time.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp12-c9"}
- Order: **sensor → Wi-Fi → MQTT → dashboard**.
- Scan works but no messages? Check the **broker** path.
- Wrong **timestamps** can make fresh data look stale.
- Prove: recovery after restart, and stale labels for missing data.
- Next: the Raspberry Pi dashboard (Part 2).
:::
