---
{
  "id": 3,
  "title": "Pins, ADC, PWM and buses: the classic traps",
  "tier": "Intermediate",
  "format": "cards",
  "hook": "Pick safe pins, debounce a button, and avoid the ADC2 and Wi-Fi trap.",
  "evidence": "simulated",
  "references": ["S102", "S408"],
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

## Every pin has a job, and a few have rules

Each ESP32 pin is a different kind of socket. A few are wired for a special job at start-up, so check the label before you plug anything in.

**You'll learn** which pins are safe, why buttons bounce, and how the ADC and the buses behave.

## Try it first: predict what one button press counts

A button's metal contacts flutter for a few milliseconds when pressed. That flutter is called **bounce**.

::: {.vblock data-type="predict" data-id="esp3-c2p"}
Your code adds 1 to a counter every time the button pin changes to "pressed", with no debounce. You press the button once. What does the counter most likely do?

- Always add exactly 1
- Often add several counts from one press
- Reset to zero

```json
{"answer": 1, "why": "Bounce makes the signal flutter between pressed and released, so the code can see several presses."}
```
:::

## Debounce: ignore the flutter

Debounce in **software** by ignoring changes for around 20 to 50 ms, or debounce in **hardware**.

**Takeaway:** One press should count once; debounce makes that true.

::: {.vblock data-type="microcheck" data-id="esp3-c3q"}
What is switch bounce?

- Brief flutter of contact signals when a button is pressed
- A Wi-Fi fault
- A memory leak

```json
{"answer": 0, "explanation": "Debouncing prevents one press being read many times."}
```
:::

## Pins with special rules

On the **original ESP32**:

| Pins | Rule |
|---|---|
| GPIO 34 to 39 | **Input-only**: no output, no internal pull-ups |
| GPIO 0, 2, 12, 15 | **Strapping pins**: their level at boot affects how the chip starts |
| ADC2 pins | Cannot be read **while Wi-Fi is active** |

Details vary by variant, so check the pinout of your chip and board.

::: {.vblock data-type="fault-finder" data-id="esp3-c4f"}
An analog light sensor on an original ESP32 reads fine until Wi-Fi connects. Then readings fail. The sensor is wired to an ADC2 pin.

- The sensor overheated
- The sensor is on an ADC2 pin, which cannot be used while Wi-Fi is active
- The USB cable is charge-only

```json
{"symptom": "Analog readings fail only while Wi-Fi is on.", "faults": ["The sensor overheated", "The sensor is on an ADC2 pin, which cannot be used while Wi-Fi is active", "The USB cable is charge-only"], "answer": 1, "fix": "Move the analog sensor to an ADC1 pin, which works alongside Wi-Fi."}
```
:::

## ADC, PWM and the buses

- **ADC** reads analog voltages. It is 12-bit and not perfectly linear, so calibrate if accuracy matters. Average several samples, because single samples are noisy.
- **PWM** (the LEDC peripheral) dims LEDs and drives servos by switching quickly. The **duty cycle** sets the average power.
- Buses: **I2C** (two wires, many sensors, each with an address), **SPI** (faster, one chip-select per device) and **UART** (serial).
- I2C needs **pull-up resistors**; many breakout boards include them.

For motors and relays, use a driver and a separate supply with a shared ground.

::: {.vblock data-type="microcheck" data-id="esp3-c5q"}
Why check an I2C scanner result?

- It speeds up Wi-Fi
- It tests the USB cable only
- It shows whether the device answers at an address

```json
{"answer": 2, "explanation": "No response usually means wiring, power or address problems."}
```
:::

## Power and noise on the pins

Many strange readings are electrical, not software. The radio draws brief **current spikes** when it transmits. A weak supply can sag, corrupting analog readings or resetting the chip.

- Add a **bulk capacitor** (for example 100 µF) near the module's power input.
- Keep USB cables short and thick.
- Keep sensor wires short and share one common ground.

If a reading drifts only when Wi-Fi is active, suspect the power supply first.

## Lab: map your safe pins (offline path included)

**No hardware needed:** use your board's pinout diagram, or the rules table above.

1. List the pins you plan to use and mark input-only and strapping pins.
2. Mark which analog pins are ADC1.
3. Explain why an analog sensor might stop working when Wi-Fi turns on.

**If you want real parts (optional):** an ESP32 DevKit, a push button and an LED. Keep every signal at **3.3 V**, never 5 V, on a GPIO pin.

## Common mistake → Quick fix

**Mistake:** Choosing pins because they are easy to wire, not because of what the pin can do.

**Quick fix:** Look up the pinout first, then design the wiring.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp3-c8"}
- GPIO **34–39**: input-only on the original ESP32.
- **Strapping pins** (0, 2, 12, 15): levels at boot matter.
- **ADC2** + Wi-Fi: use ADC1 for analog sensors.
- **Debounce**: ignore changes for about 20–50 ms.
- **PWM** duty cycle sets average power; **I2C** devices answer at addresses.
:::
