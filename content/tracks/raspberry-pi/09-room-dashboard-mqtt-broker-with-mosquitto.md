---
{
  "id": 9,
  "title": "Room dashboard 2: MQTT broker on the Pi with Mosquitto",
  "tier": "Pro",
  "format": "cards",
  "hook": "Run a local Mosquitto broker on the Pi and subscribe to the ESP32 room sensor topic.",
  "references": [
    "S106",
    "S334",
    "S335",
    "S419",
    "S420",
    "S417",
    "S422",
    "S414"
  ],
  "quiz": [
    {
      "question": "What role does Eclipse Mosquitto play between the ESP32 room sensor and the Pi dashboard?",
      "options": [
        "It acts as the local MQTT broker that receives published readings and delivers them to subscribers",
        "It flashes firmware over USB to the ESP32",
        "It replaces the router's DHCP server",
        "It formats the microSD card"
      ],
      "answer": 0,
      "explanation": "Mosquitto is an MQTT broker: publishers like the ESP32 send messages to topics, and subscribers receive them."
    },
    {
      "type": "multi",
      "question": "Which two settings in mosquitto.conf keep a local lab broker from accepting unauthenticated clients?",
      "options": [
        "allow_anonymous false",
        "password_file /etc/mosquitto/passwd",
        "allow_anonymous true",
        "port 80"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Disabling anonymous access and pointing Mosquitto at a mosquitto_passwd file requires a username and password."
    },
    {
      "type": "order",
      "question": "Put these steps in order to test Mosquitto locally on the Pi.",
      "items": [
        "Install mosquitto and mosquitto-clients with apt",
        "Configure listener 1883, allow_anonymous false, and a password_file",
        "Enable and start mosquitto with systemctl",
        "Run mosquitto_sub on room/sensor and verify incoming messages"
      ],
      "explanation": "Install the broker and CLI tools, secure the config, start the service, then subscribe to verify traffic."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the standard TCP port for unencrypted local MQTT on a LAN?",
      "answer": [
        "1883"
      ],
      "explanation": "MQTT uses TCP port 1883 by default (and 8883 for MQTT over TLS)."
    },
    {
      "question": "Your ESP32 connects, but `mosquitto_sub -h localhost -t 'room/sensor'` prints nothing when the ESP32 publishes to `home/lab/esp32-01/temperature`. Why?",
      "options": [
        "The subscriber is listening to a different topic name than the publisher",
        "Mosquitto can only handle one message per hour",
        "MQTT topics are case-insensitive and random",
        "Port 1883 only works over Wi-Fi, not localhost"
      ],
      "answer": 0,
      "explanation": "Topic names must match (or match via wildcards like `home/lab/esp32-01/#` or agreeing on `room/sensor`)."
    }
  ]
}
---

## Receive the ESP32's messages locally

In Part 1, the ESP32 published temperature and humidity readings to an MQTT broker. Now your Raspberry Pi **becomes** that local broker using **Eclipse Mosquitto**.

**You'll learn** how to configure a LAN-only Mosquitto listener with authentication, subscribe to `room/sensor` (or `home/lab/esp32-01/#`), and verify live messages. Evidence: **simulated / desk-checked** broker config and logs.

## Try it first: trace a local MQTT message flow

Step through a **simulated** message from the ESP32 to your Pi subscriber.

::: {.vblock data-type="steps" data-id="pi9-c2s"}
1. `mosquitto.conf` binds `listener 1883 192.168.1.10` (or LAN interface) with `allow_anonymous false`.
2. `systemctl enable --now mosquitto` starts the broker on boot.
3. ESP32 publishes `{"temp_c":22.4,"hum_pct":41,"ts":"12:00:00"}` to `room/sensor`.
4. `mosquitto_sub -h 192.168.1.10 -u dash -P <secret> -t 'room/sensor' -v` prints the reading.

```json
{"steps": [
  {"title": "1. Secure listener", "detail": "Set listener 1883, allow_anonymous false, and password_file /etc/mosquitto/passwd.", "check": "Never leave anonymous access open on a shared network."},
  {"title": "2. Start with systemd", "detail": "systemctl enable --now mosquitto starts the broker and keeps it running after reboots.", "check": "Verify with systemctl status mosquitto."},
  {"title": "3. ESP32 publishes", "detail": "The sensor connects with its credentials and publishes a reading to room/sensor (or home/lab/esp32-01/temperature).", "check": "Both ends must agree on the exact topic name."},
  {"title": "4. Subscriber verifies", "detail": "mosquitto_sub -v prints both the topic and the payload so you can confirm delivery.", "check": "Test locally with mosquitto_pub before blaming the ESP32."}
]}
```
:::

## Why a broker beats direct sensor-to-dashboard links

Without a broker, the ESP32 would need to know your dashboard's URL and wait for HTTP responses. With **Mosquitto** on the Pi, the ESP32 simply publishes to one topic and goes back to sleep. Your dashboard, a CLI test tool (`mosquitto_sub`), and future Homelab services can all subscribe independently without changing ESP32 code.

**Takeaway:** A broker decouples the sensor from every consumer that wants its data.

## Match topics and keep secrets safe

Topics are case-sensitive paths separated by `/`. Use one agreed convention—for example `room/sensor` for a JSON payload, or `home/lab/esp32-01/#` to catch subtopics like `temperature` and `humidity`. Store passwords in `/etc/mosquitto/passwd` with `mosquitto_passwd`, never in shared notes.

::: {.vblock data-type="predict" data-id="pi9-c3p"}
You run `mosquitto_sub -h localhost -u dash -P <secret> -t 'room/sensor' -v` and then publish a test message with `mosquitto_pub` to `Room/Sensor`. What happens?

- Nothing prints, because MQTT topic names are case-sensitive
- Mosquitto converts the topic to lowercase automatically
- The broker shuts down with a syntax error

```json
{"answer": 0, "why": "MQTT treats room/sensor and Room/Sensor as two completely different topics."}
```
:::

::: {.vblock data-type="microcheck" data-id="pi9-c3q"}
Which wildcard subscribes to all subtopics under `home/lab/esp32-01/`?

- `home/lab/esp32-01/#`
- `home/lab/esp32-01/*`
- `home/lab/esp32-01/?`

```json
{"answer": 0, "why": "In MQTT, # is the multi-level wildcard and + is the single-level wildcard."}
```
:::

## Diagnose a silent broker

When no messages arrive, separate broker issues from ESP32 issues by testing on the Pi itself first.

::: {.vblock data-type="fault-finder" data-id="pi9-c4f"}
Symptom: `mosquitto_pub` works on the Pi using `localhost`, but the ESP32 at `192.168.1.42` gets "Connection refused" on `192.168.1.10:1883`.

```json
{
  "symptom": "Localhost publish succeeds, but LAN client gets Connection refused on port 1883.",
  "faults": [
    "Default Mosquitto 2.x only listens on localhost until you add a LAN listener and auth in mosquitto.conf",
    "The ESP32 cannot use TCP port 1883",
    "The microSD card is mounted ext4"
  ],
  "answer": 0,
  "fix": "Add listener 1883 (bound to your LAN IP or 0.0.0.0 with UFW restricted to LAN) plus allow_anonymous false and password_file, then restart mosquitto."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi9-c4q"}
What quick local test proves Mosquitto is working before touching the ESP32?

- Run `mosquitto_sub` in one terminal and `mosquitto_pub` in another on the Pi
- Reboot the home router three times
- Forward port 1883 to the public internet

```json
{"answer": 0, "why": "A local pub/sub test isolates broker config and auth from Wi-Fi or sensor code."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Walk through the simulated `mosquitto.conf`, topic checks, and fault drill right here on your phone.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W with its **official power supply** and microSD card. Shut down cleanly before removing power, keep GPIO at **3.3 V** only, and keep Mosquitto on your **local network only**—never expose port 1883 to the public internet.

## Common mistake

Forgetting that Mosquitto 2.x defaults to local-only mode or leaving `allow_anonymous true` on a LAN listener. Configure an explicit LAN listener, require a password file, and confirm with `ss -tulpn`.
