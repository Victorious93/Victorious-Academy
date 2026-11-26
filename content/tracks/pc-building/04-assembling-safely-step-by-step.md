---
{
  "id": 4,
  "title": "Assembling safely, step by step",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What should the PSU be when you connect parts inside the case?",
      "options": [
        "Unplugged",
        "Plugged in and switched on",
        "Wet"
      ],
      "answer": 0,
      "explanation": "Disconnect power before handling components."
    },
    {
      "question": "What does ESD protection prevent?",
      "options": [
        "Software bugs",
        "Silent damage from static electricity",
        "Thermal throttling"
      ],
      "answer": 1,
      "explanation": "Static discharge can damage sensitive chips without visible signs."
    },
    {
      "question": "How much thermal paste is typical in a pea-sized application?",
      "options": [
        "A thick layer over the whole board",
        "None under any circumstances",
        "A small dot in the centre"
      ],
      "answer": 2,
      "explanation": "A small amount spreads as the cooler is pressed on."
    },
    {
      "question": "Which two power connectors does the motherboard need?",
      "options": [
        "24-pin main and CPU power",
        "Only SATA",
        "Only USB"
      ],
      "answer": 0,
      "explanation": "The board needs both the main connector and the CPU connector."
    },
    {
      "question": "What is a risk of an extra standoff under the board?",
      "options": [
        "It improves cooling",
        "It can short the board",
        "It protects against ESD"
      ],
      "answer": 1,
      "explanation": "Standoffs should only be where there is a screw hole."
    },
    {
      "question": "Which front-panel leads have polarity?",
      "options": [
        "Power switch leads",
        "Reset switch leads",
        "LED leads"
      ],
      "answer": 2,
      "explanation": "Switches have no polarity, but LEDs do."
    },
    {
      "question": "What is breadboarding a PC?",
      "options": [
        "Testing the parts on the box outside the case first",
        "Using a breadboard for wiring",
        "Skipping the case"
      ],
      "answer": 0,
      "explanation": "It eliminates the case as a cause of failure."
    }
  ]
}
---

## In plain words

Building is like assembling a model kit: take your time, follow the manual, never force a piece, and photograph each stage so you can retrace your steps.

## Learn

Building is mostly patience and order. Work on a clean, well-lit, non-carpeted surface. **Electrostatic discharge (ESD)** can damage parts silently; ground yourself by touching a bare metal part of the case, or use an ESD strap clipped to bare metal. Keep the PSU **unplugged** (switch off and cord removed) whenever you open the case or connect parts. Read the motherboard manual first; it is the best guide for your exact board.

A reliable order: **1) Prepare the board outside the case:** install the CPU (align the triangle marker, drop it in, never force it), install RAM (open the clips, align the notch, press until both clips click), install the M.2 SSD, and mount the cooler with a **pea-sized dot** of thermal paste if the cooler needs it (pre-applied paste is common). **2) Prepare the case:** install standoffs matching your board's size, the I/O shield if separate, and the PSU. **3) Mount the board** with screws and then connect: the **24-pin** power, the **CPU 4+4 or 8-pin** power, the front-panel connectors (power switch, LEDs, USB, audio, from the manual), fans, and storage. **4) Install the GPU** and its power. **5) Tidy cables** but leave airflow.

Take photos as you go. Check for **leftover standoffs** that touch the board where there is no screw hole, which can short the board. Only then connect the power cable and monitor to the right output (the GPU, not the board, if you have one).

## Worked example

Instead of powering on right away, run a checklist aloud: CPU power plugged in? RAM clicked at both ends? Monitor cable in the GPU? PSU switch on and cord in? Front-panel power pins on the correct header? Reading it aloud catches the mistakes that cause most first-boot failures.

## Going deeper: the details that trip builders

Handle CPUs by their edges. An **LGA** socket has pins in the board, and bending one is the classic costly mistake, so lower the CPU straight down with the alignment marker matching, and never slide it. A **PGA** CPU has pins on the chip. Tighten cooler screws gradually in a **cross pattern** so pressure is even. If the cooler has pre-applied paste, do not add more.

Front-panel headers are the fiddly part. The **power switch** and **reset** leads have no polarity, but **LED** leads do (positive and negative marked on the board manual). Use the manual's diagram and take a photo before you connect anything. Install RAM in the slots the manual names for dual channel, often the second and fourth from the CPU. Use the **breadboarding** technique: assemble the board, CPU, one RAM stick and the GPU on the box it came in, power it, and confirm it posts before you spend time mounting everything in the case. If it fails, you have eliminated the case as a cause.

## Practice

1. Write a personal 15-point pre-power-on checklist.
2. Practise a mock build with old hardware: install and remove RAM, a drive and a card.
3. Identify every front-panel header on a board using only its manual.

## Common mistake

Pushing hard on RAM or the CPU. Parts that need excessive force are usually misaligned. Stop, re-check the notch or marker.
