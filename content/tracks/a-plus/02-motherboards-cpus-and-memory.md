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
        "The socket type",
        "The RAM amount"
      ],
      "answer": 1,
      "explanation": "The CPU socket must match the motherboard socket, and the board must support that CPU."
    },
    {
      "question": "Can DDR4 and DDR5 modules be interchanged?",
      "options": [
        "Yes, always",
        "Only on laptops",
        "No, they are keyed differently and electrically incompatible"
      ],
      "answer": 2,
      "explanation": "Different generations use different notches and signalling."
    },
    {
      "question": "Which form factor is the smallest of these?",
      "options": [
        "Mini-ITX",
        "ATX",
        "Micro-ATX"
      ],
      "answer": 0,
      "explanation": "Mini-ITX boards are very compact."
    },
    {
      "question": "What does ECC memory do?",
      "options": [
        "Triples speed",
        "Detects and corrects single-bit errors",
        "Stores data when powered off"
      ],
      "answer": 1,
      "explanation": "ECC improves reliability, which matters for servers."
    },
    {
      "question": "What is thermal paste for?",
      "options": [
        "Gluing the CPU in",
        "Cleaning the socket",
        "Filling microscopic gaps to improve heat transfer between CPU and cooler"
      ],
      "answer": 2,
      "explanation": "It improves thermal contact between surfaces."
    },
    {
      "question": "What is SO-DIMM?",
      "options": [
        "A smaller memory module used in laptops and small devices",
        "A type of CPU",
        "A storage drive"
      ],
      "answer": 0,
      "explanation": "SO-DIMMs are laptop-sized RAM."
    },
    {
      "question": "Which firmware setting must be enabled to run virtual machines efficiently?",
      "options": [
        "Boot beep",
        "Virtualization support (VT-x or AMD-V)",
        "Fan colour"
      ],
      "answer": 1,
      "explanation": "Hardware virtualisation extensions are often disabled by default."
    },
    {
      "question": "What does Secure Boot do?",
      "options": [
        "Encrypts the disk by itself",
        "Speeds up boot",
        "Only allows trusted signed boot loaders to run"
      ],
      "answer": 2,
      "explanation": "It checks signatures to prevent unauthorised boot code."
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

## Going deeper: firmware settings, cooling and expansion

In UEFI/BIOS setup you will meet settings that appear on the exam and in real tickets: the **boot order**, **Secure Boot** (only signed boot loaders run), the **TPM** (hardware for keys, needed for features like BitLocker and some OS requirements), and **virtualization support** (Intel VT-x or AMD-V, which must be enabled to run virtual machines). A firmware **password** protects settings.

CPU sockets come as **LGA** (pins in the socket, contacts on the CPU) and **PGA** (pins on the CPU). Cooling is **air** (heat sink and fan), **liquid** (pump, radiator, cold plate) or passive. Overheating shows up as sudden shutdowns, throttling and loud fans; check dust, fan operation, paste and airflow before blaming software.

Expansion cards use **PCIe** slots in x1, x4, x8 and x16 lane sizes; a card fits in a slot at least as large (and electrical lanes may be fewer than the physical size). Troubleshooting memory: reseat modules, test one at a time, run a memory test, and recall that mixed or mismatched modules can cause instability. A **POST error beep or code** differs by manufacturer, so look it up in the board manual instead of guessing.

## Practice

1. Open your PC's system information and write down the CPU model, core count, RAM type and amount.
2. Explain why you cannot put DDR5 in a DDR4 slot.
3. Match each board form factor to a typical use case.

## Common mistake

Buying RAM or a CPU by price alone. Compatibility comes first: socket, memory generation and the board's documented support lists.
