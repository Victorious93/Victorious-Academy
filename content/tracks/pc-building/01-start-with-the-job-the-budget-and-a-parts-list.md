---
{
  "id": 1,
  "title": "Start with the job, the budget and a parts list",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What should drive which part gets the largest share of the budget?",
      "options": [
        "The job the computer must do",
        "The part with the best marketing",
        "The newest case"
      ],
      "answer": 0,
      "explanation": "Different workloads bottleneck on different parts."
    },
    {
      "question": "Which build would value many CPU cores and lots of RAM most?",
      "options": [
        "A basic web browser machine",
        "A virtual-machine lab",
        "A TV box"
      ],
      "answer": 1,
      "explanation": "VMs consume cores and memory."
    },
    {
      "question": "Why include compatibility notes in the parts list?",
      "options": [
        "To make it longer",
        "Retailers require it",
        "To catch conflicts before buying"
      ],
      "answer": 2,
      "explanation": "Recording socket, RAM type, size and connector requirements prevents wrong purchases."
    },
    {
      "question": "Why should you not skimp on the PSU?",
      "options": [
        "A poor PSU can damage other components",
        "It makes no difference",
        "It reduces RAM speed"
      ],
      "answer": 0,
      "explanation": "The PSU feeds every part, and a failing one can take them with it."
    },
    {
      "question": "What is the first thing to write before choosing parts?",
      "options": [
        "The case colour",
        "The job and budget",
        "The wallpaper"
      ],
      "answer": 1,
      "explanation": "Requirements first, parts second."
    },
    {
      "question": "How many kWh does a machine idling at 100 W continuously use in a year?",
      "options": [
        "About 100",
        "About 8,760",
        "About 876"
      ],
      "answer": 2,
      "explanation": "100 W x 8,760 hours = 876,000 Wh, which is 876 kWh."
    },
    {
      "question": "Why add roughly ten percent contingency to a build budget?",
      "options": [
        "Cables, paste and small items always appear",
        "Parts are cheaper later",
        "Retailers require it"
      ],
      "answer": 0,
      "explanation": "Small unplanned items add up."
    }
  ]
}
---

## In plain words

You do not buy ingredients before you know the meal. Decide what the computer must do, then spend on the part that does that job best.

## Learn

Good builds start with a sentence, not a shopping cart: "This computer will do ___ for ___ people with a budget of ___." The job decides which part deserves the money. A coding and virtual-machine workstation wants **many CPU cores and plenty of RAM**. A gaming PC wants a strong **graphics card (GPU)**. A video editor wants fast storage, cores and RAM. A home server or NAS wants reliability, low power draw and many drive bays. A security-lab host wants RAM and fast SSDs, because you will run several virtual machines at once.

The core parts are: **CPU**, **motherboard**, **RAM**, **storage**, **power supply (PSU)**, **case** and **cooling**, plus a **GPU** if the CPU has no integrated graphics or you need more graphics power. Optional: Wi-Fi card, extra fans, optical drive, capture cards.

Make a **parts list** in a spreadsheet with columns for part, model, price, key specs and **compatibility notes**. Then check it using the manufacturers' compatibility pages and tools, and double-check yourself, because no checker is perfect. Spend your budget in this order for most builds: the part that does the job, then a reliable PSU, then storage, then everything else. Do not buy the cheapest PSU or a case without airflow, because those choices put every other part at risk.

## Worked example

Job: a home lab to run Kali, a Windows target and two Linux servers in virtual machines. Requirements: 8 or more CPU cores, at least 32 GB RAM (64 GB gives headroom), a 1 TB NVMe SSD, integrated or modest graphics, and a quiet case. Rough budget split: CPU and board 40%, RAM 20%, storage 15%, PSU and case 20%, cooler 5%.

## Going deeper: total cost and where to put the money

Parts are only part of the cost. Include **electricity**: watts multiplied by hours gives watt-hours. A machine idling at 100 W around the clock uses 876 kWh a year, which at 0.30 per kWh is about 263 per year; an efficient 20 W machine uses 175 kWh, about 53 per year. For an always-on server, a lower-power build repays a higher purchase price quickly.

Consider **second-hand parts** for components that rarely fail silently (cases, coolers, some CPUs) and be cautious with others (PSUs, storage). Check **warranty length** and the **return window**, and keep receipts and serial numbers. Plan the **upgrade path**: a socket and board that will accept a later, faster CPU, and a PSU with headroom, extend the life of the build. Finally, write the budget with a contingency of around ten percent for cables, thermal paste, an adapter or a wrong-size screw, which every build seems to need.

## Practice

1. Write a one-sentence job statement for a build you would like to make.
2. Build a spreadsheet parts list with at least eight columns of notes.
3. Identify the single part where extra money gains the most for your job.

## Common mistake

Buying parts on sale before the list is complete. Cheap parts that do not fit together cost more than full-price parts that do.
