---
{
  "id": 2,
  "title": "First program: toolchains, flashing and the serial monitor",
  "tier": "Beginner",
  "format": "cards",
  "hook": "Flash a first program and read boot and error lines in a simulated serial log.",
  "evidence": "simulated",
  "references": ["S103", "S104", "S409", "S410"],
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

## Flash it once, then listen to what it says

Flashing puts your program onto the chip over USB. The **serial monitor** is the chip talking back, line by line.

**You'll learn** how to flash a first program, read a boot log, and spot the usual upload and baud-rate problems.

## Try it first: read a simulated boot log

This is a **simulated** serial log at 115200 baud. Step through it and read every line before the explanation.

::: {.vblock data-type="steps" data-id="esp2-c2s"}
1. `rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)`
2. `Victorious blink v1 | reset: power-on`
3. `LED on`
4. `LED off`
5. `LED on`

```json
{"steps": [
  {"title": "1. ROM boot line", "detail": "The chip's built-in boot code prints why it started. Here: power-on reset, then boot from flash.", "check": "A reset reason on every boot is normal, not an error."},
  {"title": "2. Your boot banner", "detail": "Your program prints its name and version, so you know exactly which code is running.", "check": "If the banner shows an old version, the new upload did not stick."},
  {"title": "3-5. Blink messages", "detail": "Each loop prints on or off, half a second apart in this sketch.", "fail": "If lines look like random symbols, the monitor's baud rate does not match Serial.begin(115200)."}
]}
```
:::

## What the log told you

An Arduino-style sketch has two parts. `setup()` **runs once** at start and sets things up. `loop()` **runs forever** after that.

```cpp
const int LED_PIN = 2;   // check your board's pinout

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED on");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  Serial.println("LED off");
  delay(500);
}
```

The onboard LED pin **varies by board** (GPIO2 is common), so check your pinout.

**Takeaway:** Read the boot banner first; it tells you what code is really running.

::: {.vblock data-type="microcheck" data-id="esp2-c3q"}
Which function in an Arduino-style sketch runs once at start?

- `loop()`
- `setup()`
- `Serial.println()`

```json
{"answer": 1, "explanation": "setup() runs once; loop() repeats forever."}
```
:::

## Four ways to write ESP32 code

::: {.vblock data-type="compare" data-id="esp2-c4"}
Compare ESP32 toolchains: Arduino IDE (simplest start), PlatformIO (project management in VS Code), ESP-IDF (official Espressif framework), MicroPython (Python on the chip).

```json
{"items": [
  {"name": "Arduino IDE", "summary": "Simplest start, with a huge library ecosystem.", "specs": {"Language": "C++", "Structure": "setup() + loop()"}, "bestFor": "First programs and quick experiments."},
  {"name": "PlatformIO", "summary": "The Arduino framework with per-project dependencies.", "specs": {"Editor": "VS Code", "Strength": "Reproducible builds"}, "bestFor": "Bigger projects you want to rebuild exactly."},
  {"name": "ESP-IDF", "summary": "Espressif's official framework with full access to every feature.", "specs": {"Vendor": "Espressif", "Control": "Full"}, "bestFor": "Serious products."},
  {"name": "MicroPython", "summary": "Python running on the microcontroller.", "specs": {"Language": "Python", "Trade-off": "Less speed and memory headroom"}, "bestFor": "Quick experiments and learning."}
]}
```
:::

**Takeaway:** Start simple with Arduino; move to ESP-IDF when you need full control.

## When the upload fails

Check these three things first:

| Check | Why |
|---|---|
| Board and port | The wrong board or port sends the upload nowhere |
| USB cable | Some cables only charge; flashing needs a **data** cable |
| BOOT button | Some boards need it held while flashing |

The **EN/RESET** button restarts the program.

::: {.vblock data-type="predict" data-id="esp2-c5p"}
Your upload keeps failing. The cable came from a phone charger and the board's power LED is on. What is the most likely cause?

- The board has too little RAM
- The cable only supplies power and cannot carry data
- The LED pin is wrong

```json
{"answer": 1, "why": "A lit power LED only proves power. A charge-only cable carries no data, so the upload cannot reach the chip."}
```
:::

## Debugging habits that save hours

- Print a **boot banner** with the firmware version and reset reason.
- Add **timestamps** from `millis()` to log lines.
- If the board resets in a loop, read the **backtrace** printed on a crash and decode it with the toolchain's address decoder.
- Change one thing at a time between uploads.
- Keep a known-good "blink plus serial" sketch. If even that fails, the problem is the cable, driver or board.

::: {.vblock data-type="microcheck" data-id="esp2-c6q"}
Put these upload checks in a sensible order.

```json
{"type": "order", "explanation": "Pick the board and port, rule out a charge-only cable, use BOOT if needed, then read the boot banner at 115200 baud.", "items": ["Select the right board and serial port", "Swap in a known data USB cable", "Hold BOOT while flashing if your board needs it", "Open the serial monitor at 115200 baud and read the boot banner"]}
```
:::

## Lab: flash and read (offline path included)

**No hardware needed:** read the simulated log above, then answer the checks.

**If you want real parts (optional):** an ESP32 DevKit and a USB **data** cable. Power it from USB only, and keep every signal at 3.3 V.

1. Flash the blink sketch.
2. Open the serial monitor at 115200 baud.
3. Print the time since boot with `millis()`.

::: {.vblock data-type="reveal" data-id="esp2-c7r"}
**Check your result:** the serial monitor shows your boot banner, then on/off lines. Readable text means the baud rate matches.

```json
{"label": "Show the expected result", "hideLabel": "Hide"}
```
:::

## Common mistake → Quick fix

**Mistake:** Using `delay()` everywhere. It blocks the whole program, so nothing else can happen.

**Quick fix:** Time events with `millis()` and tasks instead, as later lessons show.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp2-c9"}
- `setup()` runs once; `loop()` runs forever.
- Serial monitor: **115200 baud**, matching `Serial.begin(115200)`.
- Upload fails? Check **board, port, data cable**, then BOOT.
- Print a **boot banner** with version and reset reason.
- Toolchains: Arduino IDE, PlatformIO, **ESP-IDF**, MicroPython.
:::
