---
{
  "id": 3,
  "title": "Graphics, storage, power and the case",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What should you check about a GPU and case?",
      "options": [
        "The brand matches the case",
        "The card length and thickness fit the case",
        "The case has a window"
      ],
      "answer": 1,
      "explanation": "Many builds fail because the card is longer than the case allows."
    },
    {
      "question": "How much headroom is typical when sizing a PSU?",
      "options": [
        "0%",
        "300%",
        "About 20 to 30%"
      ],
      "answer": 2,
      "explanation": "Headroom covers spikes, efficiency curves and future upgrades."
    },
    {
      "question": "What is the standard primary drive for a modern build?",
      "options": [
        "An NVMe SSD",
        "A floppy disk",
        "An optical drive"
      ],
      "answer": 0,
      "explanation": "NVMe SSDs give the best general performance."
    },
    {
      "question": "What airflow direction is typical for a PC case?",
      "options": [
        "Random",
        "Front intake to rear or top exhaust",
        "Side to side only"
      ],
      "answer": 1,
      "explanation": "This follows how heat naturally moves through the case."
    },
    {
      "question": "Why check shared lanes between M.2 and SATA ports?",
      "options": [
        "They share colours",
        "They must be identical",
        "Using one may disable another"
      ],
      "answer": 2,
      "explanation": "Board manuals list which ports share bandwidth."
    }
  ]
}
---

## In plain words

The graphics card is the sports engine, the power supply is the fuel line and the case is the garage. A fast engine with a thin fuel line or a garage that is too small just does not work.

## Learn

**GPU.** If you need one, check three things: **length and thickness** against your case, **power connectors** against your PSU, and **PCIe slot** availability. Check the manufacturer's recommended PSU wattage, then add headroom. Newer high-power GPUs use a specific 12-volt high-power connector; use the cable supplied for it, seat it fully and do not bend it sharply right at the plug, because a loose connection can overheat.

**Storage.** An **NVMe SSD** in an M.2 slot for the operating system and active projects is the standard choice. Add a **SATA SSD** or **HDD** for bulk storage or backups. Check how many M.2 and SATA ports the board has, and whether using one disables another (the manual lists these shared lanes).

**PSU.** Calculate wattage as the sum of component draws, plus 20 to 30% headroom. Choose a reputable brand with a good warranty, modular cables if you want a tidier build, and at least a Bronze 80 PLUS rating. Make sure it has the connectors you need: 24-pin, CPU 4+4 or 8 pin, PCIe, SATA.

**Case and cooling.** Choose a case that supports your motherboard size, GPU length and cooler height, with front intake and rear or top exhaust fans to create a **front-to-back airflow** path. Mesh fronts usually cool better than solid glass panels. **Positive pressure** (more intake than exhaust) reduces dust. Plan cable routing; good routing improves airflow and makes later upgrades easier.

## Worked example

A GPU is 330 mm long and the case lists "maximum GPU length 320 mm". Stop: it will not fit, even if the board and PSU are right. Choose a longer case or a shorter card, and record the measurement in the parts list.

## Practice

1. Add the wattages for a build of your choice and choose a PSU with headroom.
2. List the connectors each part needs from the PSU.
3. Sketch the airflow path in your intended case.

## Common mistake

Trusting the "recommended PSU wattage" blindly while ignoring connectors. A big PSU without the right GPU connector will not help.
