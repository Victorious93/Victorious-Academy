---
{
  "id": 1,
  "title": "What an ESP32 is and which one to choose",
  "tier": "Beginner",
  "format": "cards",
  "hook": "Pick the right ESP32 variant for a project and avoid the 5 V pin trap.",
  "evidence": "desk-checked",
  "quiz": [
    {
      "question": "What is a microcontroller?",
      "options": [
        "A small computer running one program directly, without a desktop OS",
        "A type of router",
        "A web browser"
      ],
      "answer": 0,
      "explanation": "It is designed for dedicated, efficient control tasks."
    },
    {
      "question": "What logic voltage does ESP32 GPIO use?",
      "options": [
        "5 V",
        "3.3 V",
        "12 V"
      ],
      "answer": 1,
      "explanation": "Applying 5 V to a pin can damage the chip."
    },
    {
      "question": "Which ESP32 variant lacks Bluetooth but has Wi-Fi?",
      "options": [
        "ESP32-C3",
        "Original ESP32",
        "ESP32-S2"
      ],
      "answer": 2,
      "explanation": "The S2 has Wi-Fi only."
    },
    {
      "question": "What is a DevKit?",
      "options": [
        "The chip on a board with USB, regulator and buttons for easy programming",
        "A kind of antenna",
        "A cloud service"
      ],
      "answer": 0,
      "explanation": "Development boards make first projects practical."
    },
    {
      "question": "What RTOS sits under Espressif's SDK?",
      "options": [
        "Windows",
        "FreeRTOS",
        "Debian"
      ],
      "answer": 1,
      "explanation": "FreeRTOS provides tasks and timing."
    },
    {
      "question": "Which job suits an ESP32 better than a Pi?",
      "options": [
        "A file server",
        "A desktop computer",
        "A battery sensor that wakes, reports and sleeps"
      ],
      "answer": 2,
      "explanation": "Microcontrollers excel in low-power single-purpose tasks."
    }
  ]
}
---

## Tiny brain, built-in radio, milliwatts of power

**You'll learn** what makes an ESP32 different from a Raspberry Pi, which variant fits your project, and the one voltage rule that saves your board.

## Try it: compare the four ESP32 variants

Tap each chip below to compare radios, cores, and best jobs before reading the rules.

::: {.vblock data-type="compare" data-id="esp1-c2"}
Compare ESP32 variants: Original ESP32 (dual-core, Wi-Fi + Classic Bluetooth + BLE), ESP32-S3 (Wi-Fi + BLE + USB/AI power), ESP32-C3 (low-cost RISC-V, Wi-Fi + BLE), ESP32-S2 (Wi-Fi only, no Bluetooth).

```json
{"items": [
  {"name": "Original ESP32", "summary": "Dual-core classic with both Bluetooth Classic and BLE.", "specs": {"Wi-Fi": "Yes", "Bluetooth": "Classic + BLE", "Architecture": "Xtensa dual-core"}, "bestFor": "General projects and Bluetooth Classic audio."},
  {"name": "ESP32-S3", "summary": "Extra compute for native USB and lightweight AI/ML tasks.", "specs": {"Wi-Fi": "Yes", "Bluetooth": "BLE", "USB": "Native USB"}, "bestFor": "USB devices, displays, and edge AI projects."},
  {"name": "ESP32-C3", "summary": "Smaller, lower-cost RISC-V microcontroller.", "specs": {"Wi-Fi": "Yes", "Bluetooth": "BLE", "Architecture": "RISC-V"}, "bestFor": "Tiny, low-cost Wi-Fi/BLE sensors."},
  {"name": "ESP32-S2", "summary": "Wi-Fi microcontroller with native USB and no Bluetooth.", "specs": {"Wi-Fi": "Yes", "Bluetooth": "None", "USB": "Native USB"}, "bestFor": "Wi-Fi-only projects that do not need Bluetooth."}
]}
```
:::

## Microcontroller vs. Raspberry Pi

An ESP32 is a **microcontroller**: a small computer that runs one program directly, without a desktop operating system. It boots in a fraction of a second, idles at milliwatts, and has hundreds of kilobytes of RAM instead of gigabytes.

Under the hood, Espressif's SDK runs **FreeRTOS** for tasks and timing. Compare that with the [Raspberry Pi track](#track/raspberry-pi/1): a Pi runs full Linux for many services, while an ESP32 excels at a battery sensor that wakes, reports, and sleeps.

**Takeaway:** Pick an ESP32 for low-power single-purpose control; pick a Pi when you need Linux.

::: {.vblock data-type="microcheck" data-id="esp1-c3q"}
Which ESP32 variant has Wi-Fi but lacks Bluetooth?

- ESP32-C3
- Original ESP32
- ESP32-S2

```json
{"answer": 2, "explanation": "ESP32-S2 provides Wi-Fi without Bluetooth; the original ESP32, S3, and C3 all include BLE."}
```
:::

## Start with a DevKit — and keep GPIO at 3.3 V

For learning, use a **development board (DevKit)**: the ESP32 module mounted on a board with USB, a voltage regulator, and reset/boot buttons so you can flash it straight from your computer.

All ESP32 GPIO pins use **3.3 V logic**. Applying 5 V to a GPIO pin can damage the chip.

**Takeaway:** A DevKit handles USB and power for you, but every GPIO pin is strictly 3.3 V.

## Inside the module and what to bookmark

An ESP32 module combines the **chip**, **flash memory** (stores your program, often 4 MB+), small **RAM** (holds variables), a **crystal**, an antenna, and shielding.

Keep three documents handy for your exact board: the **datasheet** (electrical limits), the **technical reference manual** (how peripherals work), and the vendor's **pinout diagram**.

**Takeaway:** Check your exact board's pinout and datasheet before wiring anything.

::: {.vblock data-type="microcheck" data-id="esp1-c5q"}
What real-time operating system sits under Espressif's ESP32 SDK?

```json
{"type": "typed", "answer": ["FreeRTOS"], "explanation": "Espressif's SDK builds on FreeRTOS to schedule tasks and timing on the microcontroller."}
```
:::

## Lab: pick the right board (no hardware needed)

Test your board-picking instinct on this simulated scenario.

::: {.vblock data-type="fault-finder" data-id="esp1-c6"}
You want a battery-powered room sensor that wakes once a minute, sends a temperature reading over Wi-Fi, and sleeps. A teammate suggests a full Linux desktop board running a 5 V sensor directly into a GPIO pin.

- Both choices are fine for battery life and safety
- Use an ESP32 DevKit for low-power sleep and keep GPIO at 3.3 V
- Use ESP32-S2 because you must have Bluetooth Classic

```json
{"symptom": "High battery drain from a Linux board and risk of damaging 3.3 V GPIO pins with 5 V signals.", "faults": ["Both choices are fine for battery life and safety", "Use an ESP32 DevKit for low-power sleep and keep GPIO at 3.3 V", "Use ESP32-S2 because you must have Bluetooth Classic"], "answer": 1, "fix": "An ESP32 wakes, sends one Wi-Fi message, and sleeps on milliwatts. Always use 3.3 V logic (or a level shifter) on ESP32 GPIO."}
```
:::

**If you want real parts (optional):** any ESP32-S3 or ESP32-C3 DevKit plus a USB data cable is enough for later lessons. Everything in this lesson works offline without hardware.

## Common mistake → Quick fix

**Mistake:** Assuming every ESP32 board shares the same pin layout and USB chip.

**Quick fix:** Open the exact vendor pinout diagram for your board before connecting wires or picking pins.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp1-c8"}
- **Microcontroller:** runs one program directly, no desktop OS, built on **FreeRTOS**.
- **3.3 V GPIO only:** never feed 5 V into an ESP32 pin.
- **DevKit:** chip + USB + regulator + buttons for easy flashing.
- **Variants:** ESP32 (Classic BT + BLE), S3 (USB/AI + BLE), C3 (cheap RISC-V + BLE), **S2 (Wi-Fi only)**.
- Bookmark: **datasheet**, **technical reference manual**, and **board pinout**.
:::
