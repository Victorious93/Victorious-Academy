---
{
  "id": 51,
  "title": "ESP32 boards pins power and firmware",
  "level": 9,
  "visual": null,
  "references": [
    "S102",
    "S103",
    "S104",
    "S336"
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
    },
    {
      "question": "Which ESP32 GPIOs are input-only?",
      "options": [
        "GPIO 34 to 39",
        "GPIO 0 to 5",
        "GPIO 6 to 11"
      ],
      "answer": 0,
      "explanation": "GPIO 34 to 39 have no output driver (reference S102)."
    },
    {
      "question": "A switch on GPIO35 needs a pull-up. What does the datasheet mean you must do?",
      "options": [
        "Enable the internal pull-up in firmware",
        "Move it to GPIO9",
        "Fit an external resistor, because GPIO35 has no internal pull-up"
      ],
      "answer": 2,
      "explanation": "GPIO 34 to 39 have no internal pull-up or pull-down."
    },
    {
      "question": "What makes GPIO0 and GPIO2 special at reset?",
      "options": [
        "Their levels choose the boot mode",
        "They power the radio",
        "They are connected to the flash"
      ],
      "answer": 0,
      "explanation": "They are strapping pins; together they choose the boot mode (reference S336)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many programmable GPIOs does the original ESP32 chip have?",
      "answer": [
        "34"
      ],
      "explanation": "0 to 19, 21 to 23, 25 to 27 and 32 to 39 (reference S102)."
    },
    {
      "question": "Why does the checker reject GPIO9 for a buzzer?",
      "options": [
        "It is input-only",
        "It is used for the SPI flash by default",
        "It is a strapping pin"
      ],
      "answer": 1,
      "explanation": "GPIO 6 to 11 connect to the flash by default and are not recommended for other use."
    },
    {
      "type": "multi",
      "question": "Which supply facts does the datasheet give for the ESP32?",
      "options": [
        "It runs from 2.3 V to 3.6 V",
        "A single supply should be 3.3 V",
        "That supply should give at least 500 mA",
        "Its GPIOs accept 5 V"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Keep GPIO signals at 3.3 V logic."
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

## Read the pin rules from the datasheet

A **GPIO** (general-purpose input/output) is a pin that firmware can read as an input or drive as an output. A **pull-up** or **pull-down** is a resistor that holds an input at a known level when nothing drives it, and many GPIOs have one built in that firmware can switch on. A **strapping pin** is read by the chip at reset to choose start-up settings, so whatever is wired to it decides how the chip boots.

For the original ESP32, the ESP32 Series Datasheet (reference S102, version 5.3 when it was read for this lesson) and Espressif's schematic checklist (reference S336) give these rules:

- **The GPIO numbers:** there are 34 programmable GPIOs, numbered 0 to 19, 21 to 23, 25 to 27 and 32 to 39. There is no GPIO 20, 24 or 28 to 31.
- **Input-only pins:** GPIO 34 to 39 are input-only. They have no output driver and no internal pull-up or pull-down, so an input there that needs one needs an external resistor.
- **Strapping pins:** GPIO0, GPIO2, GPIO5, MTDI (GPIO12) and MTDO (GPIO15). After reset, GPIO0 and GPIO2 together choose the boot mode, and MTDI chooses the voltage of the VDD_SDIO supply, the 3.3 V or 1.8 V supply for the flash. The checklist recommends a pull-up on GPIO0 and warns against large capacitors there, which can push the chip into download mode.
- **Flash pins:** GPIO 6 to 11 connect to the flash by default, and the checklist does not recommend them for anything else.
- **Power:** the chip runs from 2.3 V to 3.6 V, and a single supply should be 3.3 V able to give at least 500 mA.

Those rules are for the original ESP32 chip. Newer chips in the family have different numbering, and a module or board can use more pins internally, for example for in-package memory, so check your module's datasheet as well.

## Worked example

A sketch compiles for an ESP32 board but fails to connect on a different ESP32-family device. Check the selected target, antenna arrangement, supported wireless band, power stability and actual runtime error. A shared family name does not establish identical peripherals or radio support.

A plan can be checked against those rules before anything is soldered. This program takes a small pin plan with one mistake of each kind and checks every line:

```python
# ESP32 pin-plan checker. Facts from the ESP32 Series Datasheet v5.3 and
# Espressif's ESP32 schematic checklist. Check your own module's datasheet too.
GPIOS = set(range(0, 20)) | {21, 22, 23, 25, 26, 27, 32, 33} | set(range(34, 40))
INPUT_ONLY = set(range(34, 40))      # no output driver, no internal pull-up or pull-down
FLASH = set(range(6, 12))            # SPI flash on modules with off-package flash
STRAPPING = {0: "boot mode", 2: "boot mode", 5: "strapping", 12: "MTDI, flash voltage", 15: "MTDO"}

plan = [
    ("status LED", 2, "output", False),
    ("door switch", 35, "input", True),
    ("relay", 34, "output", False),
    ("buzzer", 9, "output", False),
    ("sensor data", 20, "input", False),
    ("button", 4, "input", True),
]

for name, gpio, direction, pullup in plan:
    problems = []
    if gpio not in GPIOS:
        problems.append("ERROR: the ESP32 datasheet lists no GPIO%d" % gpio)
    if gpio in FLASH:
        problems.append("ERROR: GPIO%d is used for the SPI flash by default" % gpio)
    if gpio in INPUT_ONLY and direction == "output":
        problems.append("ERROR: GPIO%d is input-only" % gpio)
    if gpio in INPUT_ONLY and pullup:
        problems.append("ERROR: GPIO%d has no internal pull-up; fit an external resistor" % gpio)
    if gpio in STRAPPING:
        problems.append("WARN: GPIO%d is a strapping pin (%s); its level at reset matters" % (gpio, STRAPPING[gpio]))
    print("%-12s GPIO%-2d %-6s %s" % (name, gpio, direction, "; ".join(problems) or "ok"))
```

It printed:

```text
status LED   GPIO2  output WARN: GPIO2 is a strapping pin (boot mode); its level at reset matters
door switch  GPIO35 input  ERROR: GPIO35 has no internal pull-up; fit an external resistor
relay        GPIO34 output ERROR: GPIO34 is input-only
buzzer       GPIO9  output ERROR: GPIO9 is used for the SPI flash by default
sensor data  GPIO20 input  ERROR: the ESP32 datasheet lists no GPIO20
button       GPIO4  input  ok
```

Four of the six lines would have failed on the bench, each in a way that can look like a software fault. The relay on GPIO34 would never switch, because the pin cannot drive an output. The door switch on GPIO35 would read random values, because there is no internal pull-up to hold it. The buzzer on GPIO9 sits on the flash wiring, and the sensor is on a pin number the chip does not have. The status LED is allowed but flagged, because what it pulls GPIO2 to at reset takes part in choosing the boot mode. Only the button on GPIO4 passes without a note.


## Practice

Identify your board's chip marking, USB interface, supported power input and documented pin map. Upload only the bundled no-GPIO network sketch after reviewing the configuration. Do not erase or replace firmware on a board running another project without saving its source and a recovery plan.

Write your own planned pins into the program and run it. For every pin it flags, either choose another one or record why the pin is safe on your board, quoting the board's own schematic.


## Common mistake

The USB connector's shape does not prove native USB-device support in the chip; some development boards use a separate serial converter.

## Evidence to keep

A board-specific capability sheet and a reproducible build configuration. Reading: S102, S103, S104. Further reading: S336.
