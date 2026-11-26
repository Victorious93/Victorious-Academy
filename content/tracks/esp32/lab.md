---
{
  "title": "Lab: Wi-Fi health endpoint, MQTT message and battery estimate",
  "minutes": 120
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
