---
{
  "id": 5,
  "title": "MQTT messaging and deep sleep for battery devices",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does an MQTT broker do?",
      "options": [
        "Receives published messages and delivers them to subscribers",
        "Compiles code",
        "Charges batteries"
      ],
      "answer": 0,
      "explanation": "Brokers decouple publishers from subscribers."
    },
    {
      "question": "What is a last-will message?",
      "options": [
        "A device's final firmware",
        "A message the broker publishes if the device disconnects unexpectedly",
        "A QoS level"
      ],
      "answer": 1,
      "explanation": "It lets subscribers see that a device vanished."
    },
    {
      "question": "Which QoS level delivers at least once?",
      "options": [
        "QoS 0",
        "QoS 3",
        "QoS 1"
      ],
      "answer": 2,
      "explanation": "QoS 0 is at most once, QoS 1 at least once, QoS 2 exactly once."
    },
    {
      "question": "What happens when an ESP32 wakes from deep sleep?",
      "options": [
        "It restarts from setup()",
        "It resumes in the middle of loop()",
        "It stays asleep"
      ],
      "answer": 0,
      "explanation": "Use RTC memory or flash to keep data across sleeps."
    },
    {
      "question": "What is the main lever for battery life in a periodic sensor?",
      "options": [
        "Using a larger antenna",
        "Reducing time spent awake with the radio on",
        "Using more LEDs"
      ],
      "answer": 1,
      "explanation": "Radio-on time dominates energy use."
    },
    {
      "question": "What is a retained message useful for?",
      "options": [
        "Encrypting traffic",
        "Speeding up the CPU",
        "New subscribers get the last value immediately"
      ],
      "answer": 2,
      "explanation": "It avoids waiting for the next publish."
    }
  ]
}
---

## In plain words

MQTT is a notice board: sensors pin up notes and anyone interested reads them. Deep sleep is the sensor napping between notes so its battery lasts for weeks.

## Learn

For many sensors a web server is the wrong shape: you would have to poll each device. **MQTT** flips this. Devices **publish** small messages to named **topics** (such as `lab/room1/temperature`) on a central **broker**, and any number of subscribers receive them. Publishers and subscribers do not know about each other, which makes systems easy to extend ([IoT protocols and MQTT](#lesson/53)). A Raspberry Pi running Mosquitto is a common broker (see the [Pi home-lab lesson](#track/raspberry-pi/5)).

Know the features that make MQTT dependable. **QoS 0** delivers at most once, **QoS 1** at least once, **QoS 2** exactly once at higher cost. **Retained** messages let a new subscriber immediately get the last value. A **last will** message is published by the broker if the device disappears unexpectedly, so a dashboard can show "offline". Use unique **client IDs**, username and password, and **TLS** on any network you do not fully control.

```cpp
#include <WiFi.h>
#include <PubSubClient.h>
WiFiClient net;
PubSubClient mqtt(net);
// after WiFi connects:
mqtt.setServer("192.168.1.10", 1883);
if (mqtt.connect("esp32-lab-1")) {
  mqtt.publish("lab/room1/temperature", "23.5");
}
```

Battery life is dominated by when the radio is on. **Deep sleep** shuts down almost everything between measurements; the device wakes by timer or pin, reads, sends and sleeps again:

```cpp
esp_sleep_enable_timer_wakeup(60ULL * 1000000ULL);  // 60 seconds, in microseconds
esp_deep_sleep_start();
```

A deep-sleeping device restarts from `setup()` on every wake, so keep data you need across sleeps in **RTC memory** or flash. Minimise the time awake (connect fast with a fixed channel and static address, send once, sleep), and measure the real current, since regulators and sensors often dominate the budget.

## Worked example

A sensor wakes every minute for 2 seconds drawing 100 mA, and sleeps at 0.1 mA. Average current is (2 x 100 + 58 x 0.1) / 60 = about 3.43 mA, so a 2000 mAh battery lasts about 2000 / 3.43 = 583 hours, near 24 days. Halving the awake time to 1 second gives about 1.76 mA and roughly 47 days. Awake time is the lever.

## Going deeper: designing topics and payloads

Good MQTT topic design makes a system easy to grow. Use a hierarchy that moves from general to specific: `site/room/device/measurement`, for example `home/lab/esp32-01/temperature`. Keep names lowercase and avoid spaces. Put the **unit and timestamp in the payload** when it matters, and consider small JSON objects (`{"t":23.5,"rssi":-61}`) so you can add fields later without breaking subscribers. Publish **status** on a retained topic (for example `.../status` with "online") and use the last-will message to set it to "offline". Limit message size and rate; flooding a broker from a bug in a loop is easy and hard to diagnose.

## Practice

1. Choose topics for three sensors and a naming rule.
2. Calculate battery life for your own duty cycle.
3. Explain what a last-will message gives a dashboard.

## Common mistake

Ignoring measurement. Estimates miss sleeping peripherals, leakage and regulator quiescent current, so measure with a meter or power profiler.
