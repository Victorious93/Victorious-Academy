---
{
  "id": 51,
  "title": "ESP32 boards pins power and firmware",
  "level": 9,
  "visual": null,
  "references": [
    "S102",
    "S103",
    "S104"
  ],
  "quiz": [
    {
      "question": "Are all ESP32-family chips identical in radio and USB support?",
      "options": [
        "Only when the board is blue",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "The exact SoC and board determine capabilities."
    },
    {
      "question": "Does USB-powered development hardware imply 5 V-tolerant GPIO?",
      "options": [
        "No",
        "Only for input pins",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Power-input design and GPIO logic limits are different electrical properties."
    },
    {
      "question": "Which map should guide pin selection?",
      "options": [
        "A random similar board photo",
        "The actual board schematic and chip documentation",
        "Only the USB connector shape"
      ],
      "answer": 1,
      "explanation": "Pin roles and numbering vary by board and SoC."
    }
  ]
}
---

## Learn

Separate a microcontroller from a Linux computer. Identify the actual ESP32-family chip and board. Check voltage and pin constraints before wiring.

## A board is not just a smaller Pi

An ESP32 is a microcontroller family used for connected devices. It normally runs firmware directly rather than a full Linux environment. Memory, scheduling, interfaces and update paths are constrained. Some ESP32-family chips have different Wi-Fi bands, Bluetooth support and USB capabilities; verify the exact SoC and board. The original ESP32's 2.4 GHz Wi-Fi support must not be generalized to every newer family member.

Board labels can differ from chip GPIO numbering. Some pins have boot-strapping, flash, input-only or other special roles depending on chip and board. Consult the board schematic and chip documentation before choosing a pin. Use the specified logic levels; do not connect a 5 V signal directly to a GPIO that is not 5 V tolerant.

Power the board through a supported input with a suitable supply. A development board may accept USB power while its GPIO remains at 3.3 V logic. Those facts are not contradictory. Motors, relays and other loads can require separate drivers and protection. This course's network exercise uses USB power and no external GPIO wiring, which avoids unnecessary electrical variables.

Select the correct board and serial port in the Arduino environment, or use the vendor's ESP-IDF workflow for deeper development. Install the maintained Espressif board support through its official instructions. Keep the sketch, board selection, core version and flash settings with the lab evidence.

## Worked example

A sketch compiles for an ESP32 board but fails to connect on a different ESP32-family device. Check the selected target, antenna arrangement, supported wireless band, power stability and actual runtime error. A shared family name does not establish identical peripherals or radio support.

## Practice

Identify your board's chip marking, USB interface, supported power input and documented pin map. Upload only the bundled no-GPIO network sketch after reviewing the configuration. Do not erase or replace firmware on a board running another project without saving its source and a recovery plan.

## Common mistake

The USB connector's shape does not prove native USB-device support in the chip; some development boards use a separate serial converter.

## Evidence to keep

A board-specific capability sheet and a reproducible build configuration. Reading: S102, S103, S104.
