---
{
  "id": 6,
  "title": "A build will not start: diagnose it",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is a minimal boot configuration?",
      "options": [
        "All parts installed",
        "CPU, one RAM stick, PSU and graphics only if required",
        "Only the case"
      ],
      "answer": 1,
      "explanation": "Reducing the system to essentials isolates the fault."
    },
    {
      "question": "Where should the monitor cable go when a dedicated GPU is installed?",
      "options": [
        "Into the motherboard video port",
        "Anywhere",
        "Into the GPU"
      ],
      "answer": 2,
      "explanation": "The motherboard outputs are normally disabled when a discrete GPU is used."
    },
    {
      "question": "What do motherboard debug LEDs indicate?",
      "options": [
        "Which stage of POST failed",
        "Network speed",
        "Fan colour"
      ],
      "answer": 0,
      "explanation": "They point to CPU, DRAM, VGA or boot problems."
    },
    {
      "question": "Why change one thing at a time?",
      "options": [
        "It saves electricity",
        "So you know what fixed or caused the problem",
        "Required by retailers"
      ],
      "answer": 1,
      "explanation": "Isolated changes keep cause and effect clear."
    },
    {
      "question": "A new PC boots but crashes under load. Which cause should be checked early?",
      "options": [
        "The desktop wallpaper",
        "The USB keyboard colour",
        "RAM stability, cooling and PSU quality"
      ],
      "answer": 2,
      "explanation": "Load-triggered crashes usually involve hardware limits."
    }
  ]
}
---

## In plain words

A PC that will not start is a locked house. Start with the front door (power), then the lights (video), and remove everything non-essential so you can find the one thing that is wrong.

## Learn

When a new build shows nothing, avoid random part swapping. Work from simplest to most complex, and change one thing per attempt. Follow the same troubleshooting method used in the A+ track: identify, theorise, test, fix, verify, document.

**No power at all** (no fans, no lights): check the wall outlet and cord, the PSU switch, the **24-pin and CPU power connectors**, the **front-panel power header** (try shorting the two power pins with a screwdriver, which bypasses the button), and a suspected PSU. A PSU paper-clip test (only for experienced builders, following the PSU maker's guidance) can confirm the PSU turns on.

**Power but no display:** check the monitor cable is in the **GPU** (not the motherboard) if there is a GPU, reseat the GPU, and test the monitor on another source. Remove everything non-essential: **minimal boot** is CPU, one RAM stick, GPU (if needed), and PSU. Then add parts back one at a time. Try the RAM in each slot, then try a different stick.

**Debug indicators:** many boards have **debug LEDs** (CPU, DRAM, VGA, BOOT) or a two-digit **POST code** display; the manual maps each to a cause. Beeps follow a similar convention that depends on the firmware.

**Boots, then crashes or restarts:** suspect RAM (run a memory test), heat (check temperatures), PSU capacity or quality, or an unstable memory profile (return RAM to defaults). Update the BIOS if the board lists a fix.

## Worked example

No display, DRAM debug LED lit. Reseat RAM, try one stick in the slot the manual recommends, and the LED clears. The cause was a half-seated module, found by following the indicator rather than replacing parts.

## Practice

1. Write the minimal-boot configuration for your own build.
2. Map your motherboard's debug LEDs or POST codes from the manual.
3. Draw a decision tree: no power, power but no display, display but no boot, boots but unstable.

## Common mistake

Changing several things at once. If the machine starts, you will not know which change fixed it, and you may have introduced a new fault.
