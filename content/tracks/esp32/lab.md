---
{
  "title": "Lab: Wi-Fi health endpoint, MQTT message, battery estimate and room-sensor capstone",
  "minutes": 150
}
---

## Goal

Program an ESP32 to join Wi-Fi, serve a health endpoint and publish a sensor value over MQTT, then estimate battery life for a deep-sleep design.

## Safety and scope

Use a development board that you own and your **own** Wi-Fi network. Keep credentials in a separate untracked file and never publish them. ESP32 pins are 3.3 V logic: do not connect 5 V signals. A simulator is a reasonable alternative if you have no board.

## Steps

1. **Blink first.** Flash the blink sketch and read output on the serial monitor at 115200 baud to confirm your toolchain works.
2. **Health endpoint.** Use the Wi-Fi web server sketch from the lesson. Add uptime and signal strength (`WiFi.RSSI()`) to the JSON response. Check it with `curl http://ADDRESS/health`.
3. **Recovery.** Turn your router's Wi-Fi off and on. Confirm the device reconnects without a manual reset; add reconnect logic if it does not.
4. **Broker.** On a computer or Raspberry Pi run Mosquitto on your own network with a username and password.
5. **Publish.** Publish a value to `lab/esp32-01/temperature` using PubSubClient. Subscribe with `mosquitto_sub -h BROKER -t 'lab/#' -v` and see it arrive. Set a last-will message on `lab/esp32-01/status`.
6. **Battery maths.** Measure or estimate: 2 seconds awake at 100 mA, 58 seconds asleep at 0.1 mA, one cycle per minute, with a 2000 mAh battery. Compute average current and runtime, then see what happens if awake time halves.
7. **Security review.** List the secrets the device holds, where each is stored, and one control you would add before deployment.
8. **Watchdog thinking.** Describe what should happen if the network task hangs.

## Check your result

- `curl` shows a valid health response and the device recovers from a router restart.
- The MQTT subscriber shows your messages, and unplugging the board produces the last-will status.
- Your battery estimate is about 3.4 mA average and roughly 24 days for the first case.

## Clean up

Remove test credentials from the code, rotate the broker password if it was exposed, and keep the working sketch in version control without secrets.


## Room sensor capstone (Part 1 of the ESP32 → Pi → Homelab chain)

**Evidence label: desk-checked / simulated, not verified on physical ESP32 hardware.** The sample readings, I²C scan and MQTT log below are bundled synthetic data. Nobody ran them on a real ESP32 or a real broker while writing this lab.

### Goal

Build the ESP32 room-sensor node on paper or with the bundled samples, break it in a troubleshooting exercise, and prove two things: readings recover after a restart, and missing readings are marked stale.

### Offline path (no hardware)

1. **Scan.** Read the bundled sample scan: `Device found at 0x76`. Write down the address.
2. **Read.** Copy the bundled sample readings: 12:00:00 22.4 °C / 41 %, 12:01:00 22.5 °C / 41 %, 12:02:00 22.5 °C / 42 %, 12:03:00 22.6 °C / 42 %.
3. **Publish.** Follow the simulated MQTT log in Lesson 9 through the broker restart and the reconnect at 12:01:45.
4. **Stale check.** Readings arrive every 60 s. Mark a reading **stale** when it is more than 180 s old (more than 3 missed intervals). At 12:06:00, the last reading from 12:02:00 is 240 s old.
5. **Restart recovery.** Use the simulated restart log in Lesson 10. Confirm a reading at 12:06:10 arrives after the 12:03:00 reading.
6. **Battery estimate.** Compute the average current for 2 s awake at 100 mA and 58 s asleep at 0.1 mA, then the hours a 2000 mAh battery lasts.

### Troubleshooting exercise

| # | Symptom | Your diagnosis |
|---|---|---|
| A | I²C scan prints "0 device(s) found"; the sensor has power | ? |
| B | Wi-Fi connects after a restart, but MQTT never connects; code uses broker 192.168.1.99, broker is 192.168.1.10 | ? |
| C | Readings arrive every minute, but each is labelled stale at once; payload timestamps show the year 2020 | ? |
| D | The sensor was unplugged 10 minutes ago; the dashboard still shows 22.5 °C with no warning | ? |

### Answer key

- **Scan:** 0x76 (a BME280 answers at 0x76 when SDO is tied to GND).
- **Stale check:** 240 s is more than 180 s, so the 22.5 °C reading is **stale** at 12:06:00.
- **Restart recovery:** 12:06:10 is newer than 12:03:00, so a new reading arrived after the restart. Recovery is proven.
- **Battery estimate:** (2 × 100 + 58 × 0.1) / 60 = 3.43 mA; 2000 / 3.43 ≈ 583 hours, near 24 days.
- **A:** SDA and SCL are swapped. Disconnect USB, swap them, reconnect and scan again.
- **B:** The broker address in the code is wrong. Set it to 192.168.1.10 and confirm MQTT connects and a new reading is published.
- **C:** The timestamps are wrong. Fix the timestamp source, or let the dashboard record when it received each reading.
- **D:** The dashboard shows the last value without checking its age. Store each reading's time and label it stale after more than 3 missed intervals.

### Optional hardware path

If you want real parts: an ESP32 DevKit, a 3.3 V I²C temperature/humidity breakout, a breadboard, jumper wires and a USB data cable. Use **USB power only** and **3.3 V logic only** (never 5 V on a GPIO pin). Keep Wi-Fi and broker passwords in a separate untracked file. Record any hardware result separately from this simulated lab.

### Hand-off

Part 2 moves to the Raspberry Pi track, where the Pi runs the broker and a local dashboard. Keep the topic names, the sample readings and the stale rule for that step.
