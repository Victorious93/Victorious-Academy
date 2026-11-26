---
{
  "id": 7,
  "title": "Pro: FreeRTOS, watchdogs, testing and production habits",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why split firmware into FreeRTOS tasks?",
      "options": [
        "A slow or blocked job does not freeze time-critical work",
        "It uses less flash",
        "It removes the need for testing"
      ],
      "answer": 0,
      "explanation": "Tasks provide concurrency, priorities and efficient waiting."
    },
    {
      "question": "What is the purpose of logging the reset reason at boot?",
      "options": [
        "It speeds up boot",
        "It leaves evidence about brownouts, watchdog resets and crashes",
        "It saves power"
      ],
      "answer": 1,
      "explanation": "Field failures are otherwise invisible."
    },
    {
      "question": "What is a brownout reset a sign of?",
      "options": [
        "A broken antenna",
        "Too many tasks",
        "An undersized or sagging power supply"
      ],
      "answer": 2,
      "explanation": "Transmit peaks drop the voltage below the safe threshold."
    },
    {
      "question": "What does a soak test reveal?",
      "options": [
        "Memory leaks and rare faults that appear over days",
        "Only compile errors",
        "Wi-Fi speed"
      ],
      "answer": 0,
      "explanation": "Long runs expose slow-developing problems."
    },
    {
      "question": "What protects shared data used by two tasks?",
      "options": [
        "A bigger delay",
        "A mutex",
        "A second USB cable"
      ],
      "answer": 1,
      "explanation": "Mutual exclusion prevents races on shared resources."
    },
    {
      "question": "Why pin library versions?",
      "options": [
        "To make code shorter",
        "To disable updates",
        "So builds are reproducible"
      ],
      "answer": 2,
      "explanation": "Floating versions can change behaviour between builds."
    }
  ]
}
---

## In plain words

Production firmware is a ship's crew: separate people for lookout, engine and radio, each reporting to a captain who restarts any crew member who stops answering.

## Learn

Production firmware must keep working when nobody is watching. The ESP32's SDK exposes **FreeRTOS** directly, which lets you structure a program as several **tasks** that each do one job (read sensors, manage the network, handle the display), communicating through **queues** and protected by **mutexes** when they share data. This beats one giant `loop()` because tasks can wait efficiently, have priorities, and keep a slow network call from freezing a time-critical control loop. The dual-core chips let you pin tasks to cores, though the Wi-Fi stack already uses resources, so measure before you optimise.

**Watchdogs** catch software that stops making progress. The **task watchdog** resets the chip if a monitored task fails to check in, and a hardware watchdog backs it up. Enable them, feed them from the places that genuinely prove health, and log a **reset reason** (`esp_reset_reason()`) on each boot so field failures leave evidence: brownout, watchdog, panic, power-on.

**Memory.** Heap is small. Fragmentation and leaks show up after days, so monitor `ESP.getMinFreeHeap()`, avoid repeated dynamic allocation in loops, and soak-test devices for a week before shipping.

**Power budget.** Add up every consumer (CPU, radio peaks, sensors, regulators, LEDs). Radio transmit bursts draw hundreds of milliamps, so the supply and any battery must cope with peaks, and **brownout** resets are a classic sign of an undersized supply.

**Engineering discipline.** Use version control, pin library versions, write host-side unit tests for logic that does not need hardware, use a CI build, tag released firmware, and keep a **manufacturing and provisioning checklist**. Log structured diagnostics that can be uploaded on demand, and document the recovery procedure for bricked units (serial flashing). The [Pi and ESP32 dashboard lesson](#lesson/54) shows these pieces working together in a small system.

## Worked example

Design the task layout for a greenhouse controller: a sensor task samples every 10 seconds and posts to a queue; a control task reads the queue and drives a relay with hysteresis; a network task publishes via MQTT and handles reconnection; a watchdog monitors all three. If the network task hangs, control continues safely and the watchdog resets only the broken part of the system.

## Going deeper: metrics and field diagnostics

Decide up front which numbers will tell you a device is healthy: **uptime**, **reset reason**, **free heap and minimum free heap**, **Wi-Fi signal strength and reconnect count**, **battery voltage**, and the **firmware version**. Send them periodically (a small status message is enough) and chart them. Many field problems show up as slow trends: heap shrinking over days, reconnects increasing, battery voltage sagging faster than expected. Add a safe way to request more detail on demand, such as a diagnostic topic that makes the device upload its recent log, so you can investigate a unit without physically recovering it.

## Practice

1. Sketch your project as tasks, queues and shared resources.
2. Log the reset reason at every boot and trigger each reason on purpose to see it.
3. Run a seven-day soak test and chart free heap over time.

## Common mistake

Testing only the happy path on a bench powered by USB. Field devices see weak batteries, flaky Wi-Fi, power glitches and heat.
