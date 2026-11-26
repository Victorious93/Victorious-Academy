---
{
  "id": 2,
  "title": "First program: toolchains, flashing and the serial monitor",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does setup() do in an Arduino-style sketch?",
      "options": [
        "Runs once at start",
        "Runs forever",
        "Runs only on error"
      ],
      "answer": 0,
      "explanation": "loop() is the part that repeats."
    },
    {
      "question": "What baud rate is commonly used for ESP32 serial output?",
      "options": [
        "300",
        "115200",
        "9"
      ],
      "answer": 1,
      "explanation": "The monitor must match the baud rate set in Serial.begin."
    },
    {
      "question": "What is a frequent reason an upload fails?",
      "options": [
        "Too much RAM",
        "Too many LEDs",
        "A charge-only USB cable or wrong port"
      ],
      "answer": 2,
      "explanation": "Use a data cable and select the right board and port."
    },
    {
      "question": "Which toolchain gives full access to Espressif features for products?",
      "options": [
        "ESP-IDF",
        "A spreadsheet",
        "A browser"
      ],
      "answer": 0,
      "explanation": "It is the official framework."
    },
    {
      "question": "Why is delay() problematic in larger programs?",
      "options": [
        "It is not valid C++",
        "It blocks everything else while waiting",
        "It uses Wi-Fi"
      ],
      "answer": 1,
      "explanation": "Non-blocking timing lets the device do several things."
    },
    {
      "question": "What is MicroPython?",
      "options": [
        "A smaller Pi",
        "A debugging cable",
        "Python running on the microcontroller"
      ],
      "answer": 2,
      "explanation": "It allows quick experiments in Python."
    }
  ]
}
---

## In plain words

Flashing is putting a new set of instructions into the brain through a cable. The serial monitor is the brain talking back, so you can hear what it thinks it is doing.

## Learn

You write code on a computer, compile it, and **flash** it to the chip over USB. There are four common ways to program an ESP32, and choosing one is a trade-off between ease and control.

- **Arduino IDE** with the ESP32 board package: simplest start, huge library ecosystem, C++ with an easy structure of `setup()` (runs once) and `loop()` (runs forever).
- **PlatformIO** (in VS Code): the same Arduino framework with professional project management, per-project dependencies and reproducible builds.
- **ESP-IDF**: Espressif's official framework, with full access to every feature, the way to go for serious products.
- **MicroPython**: Python on the chip, great for quick experiments and learning, with less speed and memory headroom.

The universal first program is **blink**. Many boards have an onboard LED, but its pin **varies by board** (GPIO2 is common), so check yours.

```cpp
const int LED_PIN = 2;   // check your board's pinout

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("on");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}
```

Open the **serial monitor** at 115200 baud to read your `Serial.println` output; this is your main debugging tool. If upload fails, make sure you chose the right board and port, use a **data** USB cable (some cables only charge), and, on boards that need it, hold the **BOOT** button while flashing. The **EN/RESET** button restarts the program.

## Worked example

Change the delay to 100 ms and predict how the blink looks before uploading. Then add a counter variable, print it each loop, and watch it climb in the serial monitor. Prediction followed by observation is the habit that makes embedded debugging manageable.

## Going deeper: debugging habits that save hours

Use the serial monitor deliberately. Print a **boot banner** with firmware version and reset reason, so you always know what code is running and why it restarted. Add **timestamps** from `millis()` to log lines, and keep messages short and consistent. If the board resets in a loop, read the **backtrace** the chip prints on a crash and decode it with the toolchain's address decoder to find the failing line. Change one thing at a time between uploads. Keep a known-good "blink plus serial" sketch on hand: if even that fails, the problem is the cable, driver or board, not your code, and you have saved an evening of chasing the wrong cause.

## Practice

1. Install one toolchain and flash blink.
2. Print a message with the time since boot using `millis()`.
3. List the first three things you check when an upload fails.

## Common mistake

Using `delay()` everywhere. It blocks the whole program, so nothing else can happen. Later lessons use timing with `millis()` and tasks instead.
