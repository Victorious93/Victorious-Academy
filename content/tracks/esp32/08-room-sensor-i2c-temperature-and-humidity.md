---
{
  "id": 8,
  "title": "Room sensor 1: reading an I²C temperature and humidity sensor",
  "tier": "Pro",
  "format": "cards",
  "hook": "Wire SDA and SCL, scan for the sensor's address, and read temperature and humidity.",
  "evidence": "simulated",
  "references": ["S102", "S336", "S407", "S411", "S413"],
  "quiz": [
    {
      "question": "Which two signal wires does an I²C sensor use besides power and ground?",
      "options": [
        "TX and RX",
        "SDA (data) and SCL (clock)",
        "MOSI and MISO"
      ],
      "answer": 1,
      "explanation": "I²C shares one data line (SDA) and one clock line (SCL) between the controller and its devices."
    },
    {
      "question": "A BME280 breakout has its SDO pin tied to GND. Which 7-bit I²C address does it answer at?",
      "options": [
        "0x77",
        "0x3C",
        "0x76"
      ],
      "answer": 2,
      "explanation": "The BME280 datasheet says SDO to GND gives 0x76 and SDO to VDDIO gives 0x77."
    },
    {
      "question": "An I²C scan finds no devices at all. Which two checks are the best first steps?",
      "type": "multi",
      "options": [
        "Check that SDA and SCL are not swapped and that the sensor has power and ground",
        "Check that the SDA and SCL lines have pull-up resistors",
        "Raise the sensor supply to 5 V to make it answer louder",
        "Reinstall the serial monitor"
      ],
      "answer": [0, 1],
      "explanation": "Swapped lines, missing power and missing pull-ups are common causes. ESP32 GPIO is 3.3 V logic, so never feed a 5 V signal into a pin."
    },
    {
      "question": "Put these steps in order to bring up an I²C sensor for the first time.",
      "type": "order",
      "items": [
        "Disconnect USB power before wiring",
        "Wire 3.3 V, GND, SDA and SCL to the chosen pins",
        "Reconnect USB power and run an I²C scan",
        "Note the address the scan reports",
        "Read temperature and humidity and print them to serial"
      ],
      "answer": [0, 1, 2, 3, 4],
      "explanation": "Wire unpowered, then scan to prove the sensor answers, then read values."
    },
    {
      "question": "Type the I²C address that the bundled sample scan reports.",
      "type": "typed",
      "answer": ["0x76", "76"],
      "explanation": "The sample scan prints Device found at 0x76. A scan shows an address answered; it does not prove the readings are correct."
    }
  ]
}
---

## Give your room sensor a real measurement

This is **Part 1** of the room-sensor project: an ESP32 measures the room, and later a Raspberry Pi shows the readings.

**You'll learn** how to wire an I²C sensor, scan for its address, and read temperature and humidity. Evidence: **simulated** with bundled sample readings, not run on physical ESP32 hardware.

## Try it first: read the bundled sample scan

No hardware needed. This bundled **sample** I²C scan is what a scanner sketch prints on serial.

```text
Scanning I2C bus (SDA=GPIO21, SCL=GPIO22)...
Device found at 0x76
1 device(s) found
```

::: {.vblock data-type="predict" data-id="esp8-c2p"}
The sample scan reports a device at 0x76. A BME280 answers at 0x76 when its SDO pin is tied to GND. What can you conclude?

- The sensor is definitely a BME280 giving correct readings
- A device answered at 0x76; check the breakout's label and then read values
- The scan proves the temperature is 22.4 °C

```json
{"answer": 1, "why": "A scan shows an address answered. Other chips can share an address, so confirm the part and then read a value."}
```
:::

## Four wires: power, ground, SDA, SCL

| Sensor pin | ESP32 side |
|---|---|
| VIN / VCC | 3.3 V |
| GND | GND |
| SDA | A GPIO for data (GPIO21 in the sample) |
| SCL | A GPIO for clock (GPIO22 in the sample) |

The sample uses GPIO21 and GPIO22. Your sketch or library can choose other pins, so check your board's pinout. I²C lines need **pull-up resistors**, and many breakout boards include them.

**Takeaway:** Disconnect USB before wiring, and keep every signal at 3.3 V.

## Addresses: how the bus finds one sensor

Every I²C device answers at an address. The BME280 datasheet gives 0x76 when SDO is tied to GND and 0x77 when SDO is tied to VDDIO. SDO must not be left floating.

::: {.vblock data-type="compare" data-id="esp8-c4"}
Compare I²C scan results: device at 0x76 (SDO to GND), device at 0x77 (SDO to VDDIO), no devices found (wiring, power or pull-up problem).

```json
{"items": [
  {"name": "Found 0x76", "summary": "A device acknowledged address 0x76.", "specs": {"BME280 SDO": "Tied to GND"}, "bestFor": "Confirming the sensor is powered and wired."},
  {"name": "Found 0x77", "summary": "A device acknowledged address 0x77.", "specs": {"BME280 SDO": "Tied to VDDIO"}, "bestFor": "Telling your library which address to use."},
  {"name": "Nothing found", "summary": "No address acknowledged.", "specs": {"Suspects": "SDA/SCL swapped, no power, no pull-ups, bad joint"}, "bestFor": "Starting the wiring checklist."}
]}
```
:::

::: {.vblock data-type="microcheck" data-id="esp8-c4q"}
A BME280 has SDO tied to VDDIO. Which address should your library use?

- 0x76
- 0x77
- 0x21

```json
{"answer": 1, "explanation": "SDO to VDDIO selects 0x77 on the BME280."}
```
:::

## Read temperature and humidity

Once the address is known, the sensor library reads the chip and converts the raw values. Bundled **sample readings**, one per minute:

| Time | Temperature | Humidity |
|---|---|---|
| 12:00:00 | 22.4 °C | 41 % |
| 12:01:00 | 22.5 °C | 41 % |
| 12:02:00 | 22.5 °C | 42 % |
| 12:03:00 | 22.6 °C | 42 % |

These are synthetic sample values for practice, not measurements from a real sensor.

::: {.vblock data-type="microcheck" data-id="esp8-c5q"}
In the sample readings, what was the humidity at 12:02:00?

```json
{"type": "typed", "answer": ["42"], "numeric": true, "tolerance": 0, "explanation": "The 12:02:00 row shows 42 %."}
```
:::

## Break it: the scan finds nothing

::: {.vblock data-type="fault-finder" data-id="esp8-c6f"}
The sample scan prints "0 device(s) found". The sensor's power LED is lit, and SDA and SCL are swapped.

- The sensor is too cold to answer
- SDA and SCL are swapped
- The serial monitor baud rate is wrong

```json
{"symptom": "I2C scan finds 0 devices although the sensor has power.", "faults": ["The sensor is too cold to answer", "SDA and SCL are swapped", "The serial monitor baud rate is wrong"], "answer": 1, "fix": "Disconnect USB, swap SDA and SCL to the pins the sketch uses, reconnect, and scan again."}
```
:::

## Lab path and optional parts

**Offline path:** use the bundled scan and sample readings above on your phone.

**If you want real parts (optional):** an ESP32 DevKit, a 3.3 V I²C temperature/humidity breakout such as a BME280, jumper wires and a USB data cable. Power from USB only.

## Common mistake → Quick fix

**Mistake:** Trusting a scan result as proof the sensor works correctly.

**Quick fix:** After the scan, read a value and check it looks sensible for the room.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp8-c9"}
- I²C uses **SDA** (data) and **SCL** (clock), plus 3.3 V and GND.
- Pull-ups are required; many breakouts include them.
- BME280: **0x76** (SDO to GND) or **0x77** (SDO to VDDIO).
- Scan first, then read values.
- Next: publish these readings over MQTT (Lesson 9).
:::
