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
        "The case has a window",
        "The card length and thickness fit the case"
      ],
      "answer": 2,
      "explanation": "Many builds fail because the card is longer than the case allows."
    },
    {
      "question": "How much headroom is typical when sizing a PSU?",
      "options": [
        "About 20 to 30%",
        "0%",
        "300%"
      ],
      "answer": 0,
      "explanation": "Headroom covers spikes, efficiency curves and future upgrades."
    },
    {
      "question": "What is the standard primary drive for a modern build?",
      "options": [
        "A floppy disk",
        "An NVMe SSD",
        "An optical drive"
      ],
      "answer": 1,
      "explanation": "NVMe SSDs give the best general performance."
    },
    {
      "question": "What airflow direction is typical for a PC case?",
      "options": [
        "Random",
        "Side to side only",
        "Front intake to rear or top exhaust"
      ],
      "answer": 2,
      "explanation": "This follows how heat naturally moves through the case."
    },
    {
      "question": "Why check shared lanes between M.2 and SATA ports?",
      "options": [
        "Using one may disable another",
        "They share colours",
        "They must be identical"
      ],
      "answer": 0,
      "explanation": "Board manuals list which ports share bandwidth."
    },
    {
      "question": "Why not buy a power supply far larger than you need?",
      "options": [
        "They stop working",
        "Supplies are most efficient around the middle of their range",
        "They void warranties"
      ],
      "answer": 1,
      "explanation": "Excessive headroom wastes money and efficiency."
    },
    {
      "question": "Which clearances should you check against the case?",
      "options": [
        "Wallpaper size",
        "Monitor weight",
        "Cooler height, GPU length and radiator size"
      ],
      "answer": 2,
      "explanation": "Fit problems are common and avoidable."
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

## Going deeper: sizing and clearances

Estimate power by adding component maximums: CPU, GPU, a few watts per drive and fan, plus the board and memory, then add 20 to 30 percent. For example, a 125 W CPU, a 250 W GPU and about 75 W for everything else total 450 W, so a quality 650 to 750 W supply leaves comfortable headroom and runs efficiently. Do not buy far more than you need; a supply is most efficient around the middle of its range.

Measure the case's clearances against your parts: **CPU cooler height**, **GPU length and thickness** (some cards occupy three slots), **radiator size** for liquid coolers, and the number of **drive bays**. Fans come in common sizes (120 and 140 mm); larger, slower fans move air more quietly. Check **dust filters** and how easy they are to remove, because cleaning habits decide long-term temperatures. For storage, confirm the board has the M.2 slots you need and whether any share lanes with SATA ports. Photograph or sketch the layout before buying anything you cannot return.

## Practice

1. Add the wattages for a build of your choice and choose a PSU with headroom.
2. List the connectors each part needs from the PSU.
3. Sketch the airflow path in your intended case.

## Common mistake

Trusting the "recommended PSU wattage" blindly while ignoring connectors. A big PSU without the right GPU connector will not help.
