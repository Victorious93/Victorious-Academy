---
{
  "id": 3,
  "title": "Pins, ADC, PWM and buses: the classic traps",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which GPIO numbers are input-only on the original ESP32?",
      "options": [
        "34 to 39",
        "0 to 5",
        "16 to 21"
      ],
      "answer": 0,
      "explanation": "These pins cannot be outputs and lack internal pull-ups."
    },
    {
      "question": "Why are strapping pins risky?",
      "options": [
        "They are too fast",
        "Their level at boot affects how the chip starts",
        "They have no ground"
      ],
      "answer": 1,
      "explanation": "Wrong levels can prevent normal booting."
    },
    {
      "question": "What is the Wi-Fi restriction on ADC2 for the original ESP32?",
      "options": [
        "ADC2 only works with Bluetooth",
        "There is none",
        "ADC2 inputs cannot be used while Wi-Fi is active"
      ],
      "answer": 2,
      "explanation": "Use ADC1 pins for analog readings alongside Wi-Fi."
    },
    {
      "question": "What is switch bounce?",
      "options": [
        "Brief flutter of contact signals when a button is pressed",
        "A Wi-Fi fault",
        "A memory leak"
      ],
      "answer": 0,
      "explanation": "Debouncing prevents one press being read many times."
    },
    {
      "question": "What does PWM do?",
      "options": [
        "Encrypts data",
        "Varies average power by switching quickly, such as dimming an LED",
        "Measures temperature"
      ],
      "answer": 1,
      "explanation": "Duty cycle controls the average output."
    },
    {
      "question": "Why check an I2C scanner result?",
      "options": [
        "It speeds up Wi-Fi",
        "It tests the USB cable only",
        "It shows whether the device answers at an address"
      ],
      "answer": 2,
      "explanation": "No response usually means wiring, power or address problems."
    }
  ]
}
---

## In plain words

Each pin is a different kind of socket, and a few are wired for a special job at start-up. Check the label before you plug anything in, the way you check a plug before using a foreign socket.

## Learn

An ESP32 pin can be digital input or output, but many pins have **extra jobs** and **restrictions** that surprise beginners. On the original ESP32: GPIO **34 to 39 are input-only** (no output, no internal pull-ups); some pins are **strapping pins** that the chip reads at boot to decide how to start (GPIO0, GPIO2, GPIO12 and GPIO15 are the notorious ones), so a circuit that pulls them to the wrong level can stop the board from booting; and **ADC2** analog inputs **cannot be used while Wi-Fi is active** on the original chip, so put analog sensors on ADC1 pins. The details vary by variant, so always check the pinout of your chip and board.

Capabilities to learn: **ADC** reads analog voltages (12-bit, and not perfectly linear, so calibrate if accuracy matters); **PWM** (the LEDC peripheral) dims LEDs and drives servos; **touch** sensing on some pins; and the buses **I2C** (two wires, many sensors, addresses), **SPI** (faster, a chip-select per device) and **UART** (serial). I2C needs pull-up resistors, which many breakout boards include.

Reading a button properly means avoiding **bounce**: contacts flutter for a few milliseconds, so debounce in software (ignore changes for around 20 to 50 ms) or in hardware. For loads like motors and relays, use a driver and a separate supply with a shared ground.

## Worked example

Read a temperature sensor over I2C: find its address with an I2C scanner sketch, install the library for the sensor, read the value, and print it. If the scanner finds nothing, check wiring (SDA/SCL swapped is common), the pull-ups, power voltage and that the chosen pins are valid I2C pins for your sketch.

## Going deeper: power and noise on the pins

Many strange sensor readings are electrical, not software. The ESP32's radio draws brief **current spikes** when it transmits, which can sag a weak supply and corrupt analog readings or reset the chip. Add a **bulk capacitor** (for example 100 microfarads) near the module's power input and keep USB cables short and thick. Read analog values several times and **average** them, since single ADC samples are noisy. Keep wires to sensors short, route analog lines away from the radio, and share one common ground between boards. When a reading drifts only when Wi-Fi is active, suspect the power supply first.

## Practice

1. Make a table of safe pins on your board and mark any strapping or input-only pins.
2. Dim an LED with PWM at three brightness levels.
3. Explain why an analog sensor might stop working when Wi-Fi turns on.

## Common mistake

Choosing pins by convenience of wiring instead of by the pin's function. Look up the pinout first, then design the wiring.
