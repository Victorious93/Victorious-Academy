---
{
  "id": 2,
  "title": "Motherboards, CPUs and memory",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What determines whether a CPU physically fits a motherboard?",
      "options": [
        "The case colour",
        "The RAM amount",
        "The socket type"
      ],
      "answer": 2,
      "explanation": "The CPU socket must match the motherboard socket, and the board must support that CPU."
    },
    {
      "question": "Can DDR4 and DDR5 modules be interchanged?",
      "options": [
        "No, they are keyed differently and electrically incompatible",
        "Yes, always",
        "Only on laptops"
      ],
      "answer": 0,
      "explanation": "Different generations use different notches and signalling."
    },
    {
      "question": "Which form factor is the smallest of these?",
      "options": [
        "ATX",
        "Mini-ITX",
        "Micro-ATX"
      ],
      "answer": 1,
      "explanation": "Mini-ITX boards are very compact."
    },
    {
      "question": "What does ECC memory do?",
      "options": [
        "Triples speed",
        "Stores data when powered off",
        "Detects and corrects single-bit errors"
      ],
      "answer": 2,
      "explanation": "ECC improves reliability, which matters for servers."
    },
    {
      "question": "What is thermal paste for?",
      "options": [
        "Filling microscopic gaps to improve heat transfer between CPU and cooler",
        "Gluing the CPU in",
        "Cleaning the socket"
      ],
      "answer": 0,
      "explanation": "It improves thermal contact between surfaces."
    },
    {
      "question": "What is SO-DIMM?",
      "options": [
        "A type of CPU",
        "A smaller memory module used in laptops and small devices",
        "A storage drive"
      ],
      "answer": 1,
      "explanation": "SO-DIMMs are laptop-sized RAM."
    }
  ]
}
---

## In plain words

The motherboard is the city, the CPU is the busy city hall making decisions, and RAM is the desks where the work currently in progress is spread out. Faster desks help, but they must be the right type for the building.

## Learn

The **motherboard** is the circuit board that connects everything. Its **form factor** sets its size and what cases it fits: **ATX** (full size), **micro-ATX** (smaller, fewer slots) and **Mini-ITX** (very small, usually one expansion slot). The **chipset** determines which features exist, such as how many USB ports, SATA ports and PCIe lanes it offers, and the **socket** determines which CPUs fit. A CPU and board must share a socket type (for example AMD's AM4 and AM5 families, or an Intel LGA socket), and even then the board may need a firmware update to recognise a newer CPU.

The **CPU** executes instructions. Key terms: **cores** (independent processing units), **threads** (logical units; some CPUs run two per core with simultaneous multithreading), **clock speed**, **cache** (small, very fast memory on the CPU), and **TDP** (a guide to heat output and cooling requirement). A cooler uses a **heat sink**, fan or liquid loop, and **thermal paste** fills microscopic gaps between the CPU and the cooler.

**RAM** is fast, volatile working memory. Generations such as **DDR4** and **DDR5** are physically keyed differently and are **not interchangeable**. Laptops use smaller **SO-DIMM** modules. **Dual-channel** operation uses matched modules in the correct slots to double the data path width. **ECC** memory detects and corrects single-bit errors and is used in servers and workstations, and it needs CPU and board support.

## Worked example

You are asked to upgrade a desktop's RAM. Open the board manual or a system information tool to find: the memory generation (DDR4 or DDR5), the maximum supported capacity, the number of slots, and the supported speeds. Buy matched modules of the supported type, and install them in the slots the manual names for dual channel.

## Practice

1. Open your PC's system information and write down the CPU model, core count, RAM type and amount.
2. Explain why you cannot put DDR5 in a DDR4 slot.
3. Match each board form factor to a typical use case.

## Common mistake

Buying RAM or a CPU by price alone. Compatibility comes first: socket, memory generation and the board's documented support lists.
