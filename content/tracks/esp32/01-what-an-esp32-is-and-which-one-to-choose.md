---
{
  "id": 1,
  "title": "What an ESP32 is and which one to choose",
  "tier": "Beginner",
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

## In plain words

An ESP32 is a tiny brain with a radio built in. It does one thing, quickly and on almost no power, rather than running a whole computer.

## Learn

The **ESP32** is a family of low-cost **microcontrollers** from Espressif with built-in Wi-Fi and Bluetooth. A microcontroller is a tiny computer that runs one program directly, with no desktop operating system: it starts in a fraction of a second, uses milliwatts when idle, and has a few hundred kilobytes of RAM rather than gigabytes. Under the hood Espressif's SDK uses a small real-time operating system called **FreeRTOS**, but you do not need to think about that on day one.

The family has variants, and the differences matter when you buy. The **original ESP32** has two cores, Wi-Fi, classic Bluetooth and Bluetooth Low Energy (BLE). **ESP32-S3** adds more power for USB and AI-style workloads and supports Wi-Fi and BLE. **ESP32-C3** is a smaller, cheaper RISC-V part with Wi-Fi and BLE. **ESP32-S2** has Wi-Fi but no Bluetooth. Pin counts, memory and features vary, so read the datasheet for the exact chip before you design.

For learning, buy a **development board** (often called a DevKit): the chip on a board with a USB connection, a voltage regulator and buttons, so you can program it from your computer. All ESP32 GPIO is **3.3 V logic**; do not apply 5 V to the pins. Compare with the [Raspberry Pi track](#track/raspberry-pi/1): a Pi runs Linux and many services; an ESP32 runs one job extremely efficiently.

## Worked example

You want a battery sensor that reports a room's temperature every minute. Do you need a Pi? No: an ESP32 can wake, read a sensor, send one message over Wi-Fi and sleep, using very little power. A Pi would be like using a truck to deliver one letter.

## Going deeper: what is inside and what to read

An ESP32 module combines the **chip**, **flash memory** (stores your program, often 4 MB or more), a **crystal**, an antenna or antenna connector, and shielding. Your program lives in flash and is copied or executed from it; the chip's **RAM** holds variables and is small, so memory discipline matters more than on a Pi. Three documents are worth bookmarking: the **datasheet** (electrical limits and pins), the **technical reference manual** (how each peripheral works) and the board vendor's **pinout diagram**. When something behaves strangely, the answer is usually in one of these three, not in a forum thread.

## Practice

1. List which variant (ESP32, S2, S3 or C3) you would choose for: Bluetooth classic audio; a tiny cheap Wi-Fi sensor; a project needing native USB.
2. Look up the datasheet of your board and write down its flash size and RAM.
3. Explain in two sentences when you would pick a Pi over an ESP32.

## Common mistake

Treating all ESP32 boards as identical. Pin layouts, features and even USB chips differ, so always follow the pinout for your exact board.
