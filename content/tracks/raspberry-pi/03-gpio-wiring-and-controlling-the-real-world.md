---
{
  "id": 3,
  "title": "GPIO: wiring and controlling the real world",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What logic level do Pi GPIO pins use?",
      "options": [
        "3.3 V, not 5 V tolerant",
        "5 V tolerant",
        "12 V"
      ],
      "answer": 0,
      "explanation": "Applying 5 V directly can damage the pin or the board."
    },
    {
      "question": "Why does an LED need a series resistor?",
      "options": [
        "To add colour",
        "To limit current through the LED and the pin",
        "To increase brightness"
      ],
      "answer": 1,
      "explanation": "Without it, excess current can damage the LED or the GPIO."
    },
    {
      "question": "What is the difference between physical and BCM numbering?",
      "options": [
        "They are identical",
        "BCM is for Pi Zero only",
        "Physical counts header positions; BCM uses the chip's GPIO names"
      ],
      "answer": 2,
      "explanation": "Libraries usually take BCM numbers, so check which one a guide uses."
    },
    {
      "question": "Why use a pull-up or pull-down resistor on an input?",
      "options": [
        "So the pin never floats at an undefined level",
        "To increase voltage",
        "To make the Pi faster"
      ],
      "answer": 0,
      "explanation": "A floating input reads random values."
    },
    {
      "question": "What should drive a motor or relay instead of a GPIO pin directly?",
      "options": [
        "A longer wire",
        "A transistor or driver board with its own power supply",
        "Nothing, pins can do it"
      ],
      "answer": 1,
      "explanation": "GPIO pins supply very little current."
    },
    {
      "question": "Which command shows a pin diagram on the Pi?",
      "options": [
        "lsblk",
        "dmesg",
        "pinout"
      ],
      "answer": 2,
      "explanation": "The gpiozero tools include pinout for the board."
    }
  ]
}
---

## In plain words

GPIO pins are the Pi's fingers and ears. They are delicate, they only tolerate a gentle 3.3-volt touch, and a small resistor is the safety cap that stops a burn-out.

## Learn

The 40-pin **GPIO header** lets the Pi sense and control hardware. Pins have jobs: some are power (3.3 V, 5 V), some are ground, and the rest are **general-purpose input/output** that you configure. Two numbering schemes cause endless confusion: **physical** pin numbers (1 to 40 along the header) and **BCM/GPIO** numbers (the chip's names, such as GPIO17). Most libraries use BCM; run `pinout` on the Pi to see a diagram of your board.

The critical safety fact: Pi GPIO is **3.3 V logic and is not 5 V tolerant**. Connecting a 5 V signal directly to a GPIO pin can destroy the pin or the board. Use a **level shifter** or a voltage divider for 5 V signals. Pins also supply only **small currents**, so never power motors or relays directly from a pin; drive them through a transistor or a driver board with its own supply and a common ground. An LED needs a **series resistor** (for example 330 ohms) to limit current.

Wiring modes you will meet: **digital output** (LED on or off), **digital input** (button; use a pull-up or pull-down resistor so the pin never floats), **PWM** (dim an LED, move a servo), and buses (**I2C**, **SPI**, **UART**) for sensors and displays. The Python library **gpiozero** makes the basics short.

## Worked example

Blink an LED on GPIO17 (physical pin 11) with a resistor to ground, then add a button on GPIO27:

```python
from gpiozero import LED, Button
from signal import pause

led = LED(17)
button = Button(27)          # internal pull-up; button connects the pin to ground
button.when_pressed = led.toggle
pause()
```

Predict: each press flips the LED. Run it. If nothing happens, check polarity of the LED, the resistor, and that you used BCM numbers.

## Going deeper: buses and sensors

Most sensors talk over **I2C**, which uses two pins (SDA and SCL) shared by many devices, each with its own address. Enable it in `raspi-config`, install `i2c-tools`, and run `i2cdetect -y 1` to see which addresses respond; a missing device usually means swapped wires, no power, or the interface being off. **SPI** is faster and uses a chip-select line per device, which suits displays. **UART** is the serial port, useful for GPS modules and debugging. Always read the sensor's voltage requirement before connecting it; a 5 V module on a 3.3 V bus needs a level shifter. Keep wires short for I2C, and add decoupling capacitors near sensitive parts if readings jitter.

## Practice

1. Draw the wiring diagram before building it, with resistor value and pin numbers.
2. Run `pinout` and find GPIO17 and the nearest ground pin.
3. Explain why a 5 V sensor output needs a level shifter.

## Common mistake

Wiring with power on. Disconnect power, build, double-check against your diagram, then power up.
