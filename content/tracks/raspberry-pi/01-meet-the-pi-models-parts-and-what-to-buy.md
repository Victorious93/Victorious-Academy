---
{
  "id": 1,
  "title": "Meet the Pi: models, parts and what to buy",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is a single-board computer?",
      "options": [
        "A complete computer on one board that runs a normal operating system",
        "A microcontroller with no OS",
        "A network switch"
      ],
      "answer": 0,
      "explanation": "A Pi has CPU, RAM and ports and runs Linux."
    },
    {
      "question": "How does the Pi Pico differ from a Raspberry Pi 4 or 5?",
      "options": [
        "It is faster",
        "It is a microcontroller board that runs your code without a full OS",
        "It runs Windows"
      ],
      "answer": 1,
      "explanation": "The Pico is a microcontroller, closer to the ESP32 world."
    },
    {
      "question": "What is a common symptom of an inadequate power supply?",
      "options": [
        "Faster Wi-Fi",
        "Larger storage",
        "Random crashes and low-voltage warnings"
      ],
      "answer": 2,
      "explanation": "Voltage dips cause instability and corruption."
    },
    {
      "question": "Which operating system is the usual default for a Pi?",
      "options": [
        "Raspberry Pi OS",
        "macOS",
        "ChromeOS Flex only"
      ],
      "answer": 0,
      "explanation": "It is a Debian-based Linux distribution made for the Pi."
    },
    {
      "question": "Where should you check current model and power specifications?",
      "options": [
        "A forum post from years ago",
        "The official Raspberry Pi documentation",
        "Memory"
      ],
      "answer": 1,
      "explanation": "Models, power needs and prices change."
    },
    {
      "question": "Which project suits a microcontroller better than a Pi?",
      "options": [
        "A home file server",
        "A desktop web browser",
        "A battery sensor that wakes, reports and sleeps for months"
      ],
      "answer": 2,
      "explanation": "Microcontrollers excel at tiny, low-power, single-purpose tasks."
    }
  ]
}
---

## In plain words

A Pi is a full but tiny computer, like a pocket-sized desktop. A microcontroller is more like a smart light switch: it does one job brilliantly and needs hardly any power.

## Learn

A Raspberry Pi is a **single-board computer (SBC)**: a complete small computer, with an ARM processor, RAM, USB, networking and video on one board. It runs a normal operating system, usually **Raspberry Pi OS** (a Debian-based Linux), so everything in the Linux track applies. Models differ mainly in speed, memory and ports. The full-size **Pi 4** and **Pi 5** are desktop-capable; the small **Zero 2 W** is a low-power, Wi-Fi-equipped board for compact projects. Model details and prices change often, so read the official product pages before you buy.

Do not confuse the **Pi Pico** with the Pi. The Pico is a **microcontroller** board (it runs one program with no operating system), closer in spirit to the ESP32 track than to the Pi. This distinction matters: a Pi can run a web server, a database and a desktop; a microcontroller runs your code directly and sips power.

What you need besides the board: a **power supply** that meets the model's official requirement (an underpowered supply causes random crashes and a low-voltage warning), a **microSD card** (or an SSD on models that boot from one), a case with airflow, and for first setup either a network cable or Wi-Fi credentials. Newer, faster boards may want active cooling under load.

## Worked example

You want a quiet always-on machine for DNS filtering, a file share and a sensor dashboard. Decide the load first: those are light jobs, so a mid-range model is plenty, and the budget is better spent on a good power supply, a quality microSD card or small SSD, and a backup plan than on the fastest board. Write the shopping list with reasons beside each item.

## Going deeper: reading a datasheet and a product page

Learn three habits that stop expensive mistakes. First, find the **power requirement** (voltage and current) and the **operating temperature** on the official product page, and treat both as limits. Second, check the **memory options** and whether the board boots from SD, USB or NVMe storage, because your storage choice affects speed and lifespan. Third, check the **header pin count** and the video outputs, because small boards often use mini connectors that need adapters. A short comparison table of the models you are considering, with price, power draw and ports, takes ten minutes and prevents a wrong order.

## Practice

1. List three projects and say whether each suits a Pi (needs an OS) or a microcontroller (needs low power and instant start).
2. Find your model's official power requirement and note it.
3. Identify the ports on a Pi picture: USB, Ethernet, HDMI, GPIO header, power, SD slot.

## Common mistake

Buying the cheapest power supply or an unknown microSD card. Unstable power and worn storage cause most "mysterious" Pi problems, not the board itself.
