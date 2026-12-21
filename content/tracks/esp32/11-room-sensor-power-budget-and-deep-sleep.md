---
{
  "id": 11,
  "title": "Room sensor 4: power budget and deep sleep",
  "tier": "Pro",
  "format": "cards",
  "hook": "Estimate battery life from awake and sleep currents with a worked example.",
  "evidence": "desk-checked",
  "references": ["S102", "S336", "S412"],
  "quiz": [
    {
      "question": "A sensor wakes every minute for 2 s at 100 mA and sleeps at 0.1 mA. About what is the average current?",
      "options": [
        "100 mA",
        "0.1 mA",
        "3.43 mA"
      ],
      "answer": 2,
      "explanation": "(2 x 100 + 58 x 0.1) / 60 = 205.8 / 60 = 3.43 mA."
    },
    {
      "question": "About how long does a 2000 mAh battery last at an average current of 3.43 mA?",
      "options": [
        "About 583 hours, near 24 days",
        "About 20 hours",
        "About 2 years"
      ],
      "answer": 0,
      "explanation": "2000 / 3.43 is about 583 hours, and 583 / 24 is about 24.3 days."
    },
    {
      "question": "Which two changes reduce the average current of a periodic battery sensor?",
      "type": "multi",
      "options": [
        "Shorten the time spent awake with the radio on",
        "Wake less often, if slower updates are acceptable",
        "Keep Wi-Fi connected while sleeping",
        "Add more status LEDs"
      ],
      "answer": [0, 1],
      "explanation": "Awake time with the radio on dominates energy use, and fewer wake-ups means less of it."
    },
    {
      "question": "According to the ESP32 datasheet, about what current does the chip itself draw in deep sleep with the RTC timer and RTC memory on?",
      "options": [
        "10 µA",
        "10 mA",
        "68 mA"
      ],
      "answer": 0,
      "explanation": "The datasheet lists 10 µA for deep sleep with the RTC timer and RTC memory. A whole DevKit board usually draws more because of its regulator and USB chip."
    },
    {
      "question": "Awake time drops from 2 s to 1 s: 1 s at 100 mA and 59 s at 0.1 mA. What is the average current in mA, to two decimals?",
      "type": "typed",
      "answer": ["1.76"],
      "numeric": true,
      "tolerance": 0.01,
      "explanation": "(1 x 100 + 59 x 0.1) / 60 = 105.9 / 60 = 1.765 mA, about 1.76 mA."
    }
  ]
}
---

## Battery life is mostly about time awake

A room sensor on a battery spends most of its life doing nothing. How long the battery lasts depends mainly on the short moments it is awake with the radio on.

**You'll learn** to estimate battery life from given currents. Evidence: **desk-checked** arithmetic with given example currents, not measured on hardware.

## Try it first: check the worked example

Given example: awake **2 s at 100 mA**, asleep **58 s at 0.1 mA**, one cycle per minute, **2000 mAh** battery.

Average current = (2 × 100 + 58 × 0.1) / 60 = 205.8 / 60 = **3.43 mA**.

::: {.vblock data-type="microcheck" data-id="esp11-c2q"}
Using 3.43 mA, about how many hours does a 2000 mAh battery last? Type a whole number.

```json
{"type": "typed", "answer": ["583"], "numeric": true, "tolerance": 1, "explanation": "2000 / 3.43 = 583.1 hours, near 24 days."}
```
:::

## Active vs deep sleep

The ESP32 datasheet lists chip currents by power mode:

| Mode | Chip current (datasheet) |
|---|---|
| Modem-sleep, CPU on at 240 MHz, dual-core | 30 mA to 68 mA |
| Deep sleep, RTC timer + RTC memory | 10 µA |

These are **chip** figures. A DevKit board adds a voltage regulator and a USB serial chip, so measure the whole board before trusting an estimate.

**Takeaway:** Deep sleep saves a lot, but the board around the chip still uses power.

::: {.vblock data-type="compare" data-id="esp11-c3"}
Compare power states: awake with Wi-Fi (high current, short time), deep sleep (very low current, long time), board extras (regulator and USB chip add current even in sleep).

```json
{"items": [
  {"name": "Awake + Wi-Fi", "summary": "Reading the sensor and sending over the radio.", "specs": {"Example": "100 mA for 2 s", "Share of time": "Small"}, "bestFor": "The part of the cycle that dominates energy use."},
  {"name": "Deep sleep", "summary": "Almost everything is off; wakes by timer.", "specs": {"Example": "0.1 mA for 58 s", "Chip only": "10 µA"}, "bestFor": "Waiting between readings."},
  {"name": "Board extras", "summary": "Regulator and USB serial chip on a DevKit.", "specs": {"Effect": "Raises sleep current"}, "bestFor": "Explaining why real battery life is shorter than chip-only estimates."}
]}
```
:::

## What changes when awake time halves

Halve the awake time to **1 s**: (1 × 100 + 59 × 0.1) / 60 = 105.9 / 60 = **1.76 mA**.

Runtime = 2000 / 1.76 ≈ **1136 hours**, roughly **47 days**.

::: {.vblock data-type="predict" data-id="esp11-c4p"}
Awake time halves from 2 s to 1 s. What happens to the estimated battery life?

- It stays about 24 days
- It roughly doubles, to about 47 days
- It halves, to about 12 days

```json
{"answer": 1, "why": "Average current falls from 3.43 mA to 1.76 mA, so runtime rises from about 24 days to about 47 days."}
```
:::

::: {.vblock data-type="microcheck" data-id="esp11-c4q"}
What happens to a deep-sleeping ESP32 when it wakes?

- It restarts from setup()
- It resumes in the middle of loop()
- It stays asleep

```json
{"answer": 0, "explanation": "A deep-sleep wake restarts the program, so keep data across sleeps in RTC memory or flash."}
```
:::

## Break it: battery dies early

::: {.vblock data-type="fault-finder" data-id="esp11-c5f"}
The estimate said about 24 days, but a battery build stopped after about a week. The sensor waits for Wi-Fi for many seconds on every wake, and a status LED stays lit.

- Batteries always last less than a day
- Long awake time and an always-on LED raise the average current
- The MQTT topic is too long

```json
{"symptom": "Battery life is far shorter than the estimate.", "faults": ["Batteries always last less than a day", "Long awake time and an always-on LED raise the average current", "The MQTT topic is too long"], "answer": 1, "fix": "Shorten connection time, turn off unneeded LEDs, and measure the real current in each state before estimating again."}
```
:::

## Lab path and optional parts

**Offline path:** do the arithmetic above on paper or in the checks.

**If you want real parts (optional):** an ESP32 DevKit, a battery holder and a meter that can measure current. Power from USB while developing, and keep every GPIO signal at **3.3 V** logic only.

## Common mistake → Quick fix

**Mistake:** Using the chip's deep-sleep figure as the whole board's sleep current.

**Quick fix:** Measure the real board current, including regulator and sensor.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="esp11-c8"}
- Average current = (awake s × awake mA + sleep s × sleep mA) / cycle s.
- Hours ≈ battery mAh / average mA.
- Example: **3.43 mA**, about **583 h**, near **24 days**.
- Halved awake time: **1.76 mA**, roughly **47 days**.
- Deep sleep restarts from `setup()`.
:::
