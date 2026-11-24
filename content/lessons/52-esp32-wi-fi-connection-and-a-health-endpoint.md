---
{
  "id": 52,
  "title": "ESP32 Wi-Fi connection and a health endpoint",
  "level": 9,
  "visual": null,
  "references": [
    "S103",
    "S105"
  ],
  "quiz": [
    {
      "question": "Does ESP32 SoftAP mode automatically supply internet access?",
      "options": [
        "No",
        "Yes",
        "Only with a strong signal"
      ],
      "answer": 0,
      "explanation": "Providing an AP and routing to an upstream network are separate functions."
    },
    {
      "question": "Why avoid an endless blocking connection loop?",
      "options": [
        "To preserve visible state and recovery behavior",
        "To bypass authentication",
        "To hide connection errors"
      ],
      "answer": 0,
      "explanation": "A bounded reconnect design can continue to report and handle disconnection."
    },
    {
      "question": "Where should real practice Wi-Fi credentials be kept?",
      "options": [
        "A local excluded configuration file",
        "A public course report",
        "The shared sample source"
      ],
      "answer": 0,
      "explanation": "Separating secrets reduces accidental disclosure but is not hardware-backed protection."
    }
  ]
}
---

## Learn

Connect a board to a test AP. Report status without blocking forever. Distinguish station mode from SoftAP mode.

## Make connection state visible

In station mode, the ESP32 joins an existing access point. In SoftAP mode, it provides a wireless network for other stations. An AP interface does not automatically give those stations internet access. Some applications use AP mode for provisioning, but provisioning needs a design for credentials and access control rather than a permanent open configuration page.

The bundled Arduino sketch uses station mode and serves a tiny `/health` endpoint after connecting. It reports a static device label and uptime, with no private data or control operation. It uses a reconnect interval rather than waiting forever in a blocking setup loop. Real products should also handle authentication, updates and secure credential storage.

Store the local practice credentials in `secrets.h` copied from the provided example. Do not publish that file. This keeps credentials out of a shared sketch but is not a claim of hardware-backed secret protection. Use a dedicated test SSID and a disposable password, and remove them when the exercise ends.

## Worked procedure

Install Arduino-ESP32 with the official package index, select the actual board and open `esp32/network_health/network_health.ino`. Create the local `secrets.h`, upload the sketch and open the serial monitor at the sketch's documented baud rate. Observe the assigned address. From a client on the permitted test segment:

```bash
curl --max-time 3 http://OBSERVED_ESP32_ADDRESS/health
```

Replace the uppercase field with the serial monitor's actual address. This plain HTTP endpoint is intentionally limited to non-sensitive practice data on the isolated test network. Do not port-forward it onto the internet.

## Practice

Complete Lab 23's ESP32 activity. Disconnect only the test AP, observe how the sketch reports loss, reconnect it and record recovery. Compare association, address acquisition and HTTP response as separate milestones. If the SSID uses an unsupported band or security configuration, correct the lab AP rather than assuming the firmware is broken.

## Common mistake

Printing the configured SSID and password together into logs makes troubleshooting convenient at the cost of exposing credentials. Log state and error context without the password.

## Evidence to keep

A build record, redacted serial log and a known-content request result. Reading: S103, S105.
