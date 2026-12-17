---
{
  "id": 52,
  "title": "ESP32 Wi-Fi connection and a health endpoint",
  "level": 9,
  "visual": null,
  "references": [
    "S103",
    "S105",
    "S102"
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
    },
    {
      "question": "Which call result means an Arduino-ESP32 station is connected?",
      "options": [
        "WiFi.localIP() returns 0.0.0.0",
        "WiFi.status() returns WL_CONNECTED",
        "WiFi.reconnect() returns"
      ],
      "answer": 1,
      "explanation": "The library's example waits for WL_CONNECTED, then prints WiFi.localIP() (reference S105)."
    },
    {
      "question": "Your test SSID is 5 GHz only. What will an original ESP32 do?",
      "options": [
        "Connect at a lower speed",
        "Switch to SoftAP mode",
        "Never see it, because its Wi-Fi is 2.4 GHz only"
      ],
      "answer": 2,
      "explanation": "The datasheet gives 2412 to 2484 MHz (reference S102)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many seconds apart does the course sketch request reconnects while the link is down?",
      "answer": [
        "10"
      ],
      "explanation": "It calls WiFi.reconnect() when 10,000 ms have passed since the last request."
    },
    {
      "question": "Why does uint32_t(now - lastReconnect) >= 10000 keep working when millis() wraps to zero?",
      "options": [
        "Unsigned subtraction wraps the same way the counter does",
        "millis() never wraps",
        "The board resets every 49 days"
      ],
      "answer": 0,
      "explanation": "The model showed the same retry times before and across the wrap."
    },
    {
      "question": "About how long does a 32-bit millisecond counter run before it wraps?",
      "options": [
        "24 hours",
        "About 49.7 days",
        "About 136 years"
      ],
      "answer": 1,
      "explanation": "2³² ms is 4,294,967,296 ms, about 49.7 days."
    },
    {
      "type": "multi",
      "question": "Which are separate milestones when you test the board?",
      "options": [
        "Association with the access point",
        "An assigned address",
        "An HTTP answer from /health",
        "The SSID appearing in the serial log with its password"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Never log the password."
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

## Read the sketch's connection loop

The Arduino-ESP32 Wi-Fi library starts a station connection with `WiFi.begin`, reports progress through `WiFi.status()`, and is connected when that returns `WL_CONNECTED`; after that, `WiFi.localIP()` gives the address the network assigned (reference S105). `WiFi.setAutoReconnect(true)` asks the library to reconnect by itself when the link is lost, and `WiFi.reconnect()` asks for a reconnection now. The library describes itself as an 802.11b/g/n driver, and the ESP32 datasheet gives the original chip's Wi-Fi range as 2412 to 2484 MHz, which is the 2.4 GHz band only (reference S102). A 5 GHz-only test SSID will never appear.

The course sketch, `esp32/network_health/network_health.ino`, does both. It turns on automatic reconnection in `setup()`, and in `loop()` it also calls `WiFi.reconnect()` itself, at most once every 10 seconds, while the link is down. It never waits in a loop for the connection, so the web server keeps running and the serial log keeps reporting state. It prints the address when the link comes up and a line when it goes down, and never prints the password.

Its timing uses `millis()`, the milliseconds since the board started, stored in a `uint32_t`, an unsigned 32-bit number. A 32-bit counter goes back to zero after 4,294,967,295, which for milliseconds is 2³² ms, about 49.7 days. The sketch's test, `uint32_t(now - lastReconnect) >= 10000`, still works across that wrap because unsigned subtraction wraps the same way. Two other ways of writing the test go wrong near the wrap. Doing the subtraction in a wider type, without the 32-bit wrap, gives a huge negative gap once the counter passes zero, and since the counter can never get 10 seconds past a value that close to its maximum, retries stop until the board restarts. Writing `now >= lastReconnect + 10000` lets the sum wrap instead, so in the last 10 seconds before the counter wraps the test is true on every pass of `loop()` and the sketch asks for a reconnect continuously. Both faults can only appear near the wrap, once every 49.7 days, so a bench test never shows them.

## Worked example

No ESP32 was available when this lesson was revised, and the sketch was not compiled, because the lab VM has no Arduino-ESP32 toolchain. The course checked its logic and its HTTP behaviour in two ways instead.

First, this program copies the sketch's retry rule into Python, with the same unsigned 32-bit arithmetic, and runs the same 24-second outage twice: once from a fresh start and once five seconds before the counter wraps:

```python
# A model of the course sketch's loop(): times are uint32_t milliseconds and the
# sketch retries WiFi.reconnect() when uint32_t(now - lastReconnect) >= 10000.
MASK = 0xFFFFFFFF

def elapsed(now, then):
    return (now - then) & MASK          # what uint32_t subtraction does

def run(start, link_up, steps, step_ms=1000):
    last, was = start, True             # as if the link had been up since start
    for k in range(steps):
        now = (start + k * step_ms) & MASK
        up = link_up(k)
        if up and not was:
            print("t=%2ds link up again" % k)
        if not up and was:
            print("t=%2ds link lost" % k)
        was = up
        if not up and elapsed(now, last) >= 10000:
            last = now
            print("t=%2ds reconnect requested (millis=%d)" % (k, now))

print("--- link down from 3 s to 26 s")
run(0, lambda k: not 3 <= k <= 26, 30)
print("--- same outage, starting 5 s before millis() wraps past 4294967295")
run(MASK - 4999, lambda k: not 3 <= k <= 26, 30)
print("without the 32-bit wrap, now - last at t=10 s would be", 5_000 - (MASK - 4_999), "ms")
```

It printed:

```text
--- link down from 3 s to 26 s
t= 3s link lost
t=10s reconnect requested (millis=10000)
t=20s reconnect requested (millis=20000)
t=27s link up again
--- same outage, starting 5 s before millis() wraps past 4294967295
t= 3s link lost
t=10s reconnect requested (millis=5000)
t=20s reconnect requested (millis=15000)
t=27s link up again
without the 32-bit wrap, now - last at t=10 s would be -4294957296 ms
```

Both runs request a reconnect at the same moments, 10 and 20 seconds in, even though in the second the counter had gone from 4,294,962,296 through zero to 5,000. The last line is what the subtraction gives at the 10-second mark without the 32-bit wrap: a large negative number, which is never 10,000 or more, so that version would never ask for a reconnect again until the board restarted.

Second, the teaching service plays the board's web server on `vn-server`, so a client can test the same two answers the sketch gives: the health route and an unknown route. Run this as root in the disposable VM from the `labkit` directory.

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8765 >/dev/null 2>&1 & SVC=$!
for i in $(seq 20); do ip netns exec vn-client curl --noproxy "*" -fsS -m 1 -o /dev/null http://10.20.0.10:8765/health 2>/dev/null && break; sleep 1; done
for path in /health /status; do
  ip netns exec vn-client curl --noproxy "*" -sS -m 3 -o /tmp/vn-body.txt -w "$path -> HTTP %{http_code}, %{content_type}, %{size_download} bytes\n" http://10.20.0.10:8765$path
  cat /tmp/vn-body.txt
done
kill $SVC; rm -f /tmp/vn-body.txt
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
/health -> HTTP 200, application/json, 59 bytes
{"status": "victorious-course-ok", "uptime_seconds": 4.02}
/status -> HTTP 404, application/json, 38 bytes
{"error": "practice-route-not-found"}
```

The health route answered 200 with the course marker and an uptime, and an unknown route answered 404. The real sketch answers the unknown route with `practice-route-not-found` as plain text rather than JSON, and adds `"device":"esp32-lab"` to the health answer, so check the body you expect against the board you have. Treat the three milestones separately when you test a real board: the serial log shows association and the address, and only then does an HTTP request show the server.

## Practice

Complete Lab 23's ESP32 activity. Disconnect only the test AP, observe how the sketch reports loss, reconnect it and record recovery. Compare association, address acquisition and HTTP response as separate milestones. If the SSID uses an unsupported band or security configuration, correct the lab AP rather than assuming the firmware is broken.

In the serial log, mark the time the link was lost, each `Requesting reconnect.` line and the time the address came back. The gaps between reconnect requests should be about 10 seconds.


## Common mistake

Printing the configured SSID and password together into logs makes troubleshooting convenient at the cost of exposing credentials. Log state and error context without the password.

## Evidence to keep

A build record, redacted serial log and a known-content request result. Reading: S103, S105. Further reading: S102.
