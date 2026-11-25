---
{
  "id": 2,
  "title": "Choosing the CPU, motherboard and memory together",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What must match between CPU and motherboard?",
      "options": [
        "The cooler colour",
        "The case size only",
        "The socket (and chipset support)"
      ],
      "answer": 2,
      "explanation": "The socket must fit and the chipset and BIOS must support the CPU."
    },
    {
      "question": "Why check the board's CPU support list?",
      "options": [
        "A board may need a BIOS update before it supports a given CPU",
        "It lists prices",
        "Boards never update"
      ],
      "answer": 0,
      "explanation": "Support lists show which BIOS versions work with which processors."
    },
    {
      "question": "Is DDR4 interchangeable with DDR5?",
      "options": [
        "Yes",
        "No",
        "Only with adapters"
      ],
      "answer": 1,
      "explanation": "They have different notches, signalling and voltages."
    },
    {
      "question": "What happens if you build with no integrated graphics and no GPU?",
      "options": [
        "It is faster",
        "Windows installs normally",
        "You will have no video output"
      ],
      "answer": 2,
      "explanation": "Without any graphics source the display remains blank."
    },
    {
      "question": "Why buy RAM as a matched kit?",
      "options": [
        "The modules are tested together for dual-channel operation",
        "Kits are always cheaper",
        "It increases CPU cores"
      ],
      "answer": 0,
      "explanation": "Matched kits reduce compatibility issues."
    }
  ]
}
---

## In plain words

The CPU, motherboard and memory are a three-way handshake. Each must fit the other two, and the easiest way to avoid a wasted purchase is to check the compatibility pages before paying.

## Learn

These three parts form one compatibility knot, so choose them together.

1. **CPU first** (for most builds): pick the processor that fits your job and budget.
2. **Motherboard second:** the board must have the **socket** for that CPU, a **chipset** with the features you need (number of M.2 slots, USB ports, PCIe version, networking), the right **form factor** for your case, and a RAM type that matches your plan. Check the board manufacturer's **CPU support list**, because some boards need a BIOS update before they recognise newer CPUs, and a board that cannot boot without an old CPU is a trap. Many boards offer a "BIOS flashback" button that updates without a CPU.
3. **RAM third:** buy the right **generation** (DDR4 or DDR5, not interchangeable), a **kit** of matched modules (two sticks for dual channel is the usual choice), a speed the CPU and board support, and sufficient capacity. For general use, 16 GB is a floor, 32 GB is comfortable, and VM labs benefit from 64 GB.

Also check the **cooler**: the CPU may include one or need one, and the cooler must fit the **socket's mounting** and your case's height clearance.

Integrated graphics are enough for office work and many lab machines. Without them and with no GPU, the system shows no video at all; many "dead build" stories start there.

## Worked example

You choose an 8-core CPU with integrated graphics. You find a micro-ATX board with the matching socket, two M.2 slots and four RAM slots. The board's support list shows your CPU needs BIOS version X or newer, and the retailer lists it as "ships with BIOS X". You buy a 2x16 GB DDR5 kit from the board's qualified list.

## Practice

1. Take any CPU model and find its socket and supported memory type from the maker's specification page.
2. Find three boards for it and compare their M.2 and USB counts.
3. Write down why you chose a 2-module kit over four modules for the same capacity.

## Common mistake

Skipping the BIOS version check. A brand-new CPU in a board that predates it may simply not POST.
