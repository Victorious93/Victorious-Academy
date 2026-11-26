---
{
  "id": 4,
  "title": "Wi-Fi, a web server and a health endpoint",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is station (STA) mode?",
      "options": [
        "The ESP32 joins an existing Wi-Fi network as a client",
        "It creates its own network only",
        "It disables Wi-Fi"
      ],
      "answer": 0,
      "explanation": "AP mode creates a network; STA mode joins one."
    },
    {
      "question": "What is a health endpoint for?",
      "options": [
        "Charging the battery",
        "Reporting whether the device is alive and how it is doing",
        "Encrypting flash"
      ],
      "answer": 1,
      "explanation": "It enables monitoring and quick diagnosis."
    },
    {
      "question": "Why keep Wi-Fi credentials out of shared source code?",
      "options": [
        "They make the file too large",
        "The compiler rejects them",
        "Published secrets can be reused by anyone"
      ],
      "answer": 2,
      "explanation": "Secrets in repositories are routinely harvested."
    },
    {
      "question": "What should a device do if Wi-Fi drops?",
      "options": [
        "Retry with a backoff and keep working",
        "Wait forever",
        "Erase flash"
      ],
      "answer": 0,
      "explanation": "Resilience means recovering without a human."
    },
    {
      "question": "What does WiFi.RSSI() report?",
      "options": [
        "The battery level",
        "Received signal strength",
        "The CPU temperature"
      ],
      "answer": 1,
      "explanation": "It helps judge coverage."
    },
    {
      "question": "Why not forward an ESP32 web port straight to the internet?",
      "options": [
        "It would slow the router",
        "It is impossible",
        "Without authentication and TLS it is an easy target"
      ],
      "answer": 2,
      "explanation": "Exposed unauthenticated devices are attacked quickly."
    }
  ]
}
---

## In plain words

Joining Wi-Fi is easy; keeping the connection is the real job. Imagine a postman who knocks, waits, and then comes back again if the door was not answered.

## Learn

The ESP32 can join a Wi-Fi network as a **station** (client), create its own **access point**, or both. Joining a network takes a few lines, and what separates a toy from a dependable device is **handling failure**: networks drop, passwords change and routers reboot.

```cpp
#include <WiFi.h>
#include <WebServer.h>

const char* SSID = "LabNet";
const char* PASSWORD = "change-me";   // never commit real secrets to Git
WebServer server(80);

void handleHealth() {
  server.send(200, "application/json", R"({"ok":true})");
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print('.'); }
  Serial.println(WiFi.localIP());
  server.on("/health", handleHealth);
  server.begin();
}

void loop() { server.handleClient(); }
```

A **health endpoint** returns a small status (uptime, signal strength with `WiFi.RSSI()`, free heap with `ESP.getFreeHeap()`) so you and your monitoring can tell whether the device is alive. Keep credentials out of source code that you share: store them in a separate untracked header or in non-volatile storage. Add **reconnection logic** in `loop()` (if `WiFi.status()` is not connected, try again with a backoff), because a device that waits forever after a router reboot needs a human.

Remember the network side from the [Wi-Fi and health endpoint lesson](#lesson/52): the device gets an address by DHCP, so reserve it in your router or use mDNS to find it by name. Only expose a device you can keep patched, and never forward its port to the internet without authentication and TLS.

## Worked example

Flash the sketch, open the serial monitor to read the address, then request `http://<address>/health` from your laptop with `curl`. Turn the router's Wi-Fi off and on and observe whether the device recovers on its own; fix the code until it does.

## Going deeper: robustness and discovery

Make the device easy to find and hard to break. **mDNS** (`MDNS.begin("sensor1")`) lets you reach it at `sensor1.local` without hunting for an address. Use a **watchdog** or a periodic check that restarts the Wi-Fi connection after a long outage. Return **proper HTTP status codes** and keep handlers fast, because the simple web server handles one client at a time; a slow handler blocks everything. Do not put secrets in the response body. If the page controls hardware, require authentication and think about what a malicious request could do, such as toggling a relay repeatedly, and add rate limits or confirmation where it matters.

## Practice

1. Add uptime (`millis()/1000`) and RSSI to the health response.
2. Move the credentials into a separate file excluded from version control.
3. Test the device with the access point out of range, then back in range.

## Common mistake

Assuming the network is always there. Every networked device must have a plan for being offline.
