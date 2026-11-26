---
{
  "id": 4,
  "title": "Ports, displays, printers and peripherals",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Is every USB-C port capable of video output?",
      "options": [
        "Yes, always",
        "Only on desktops",
        "No, capability depends on the device and standard"
      ],
      "answer": 2,
      "explanation": "USB-C describes the connector, not guaranteed features."
    },
    {
      "question": "What is the correct order of the laser printer process start?",
      "options": [
        "Processing, charging, exposing, developing",
        "Fusing, charging, exposing, processing",
        "Developing, processing, charging, fusing"
      ],
      "answer": 0,
      "explanation": "The sequence begins with processing, then charging, exposing and developing."
    },
    {
      "question": "What printer type prints on carbon-copy forms?",
      "options": [
        "Thermal",
        "Impact (dot matrix)",
        "Inkjet"
      ],
      "answer": 1,
      "explanation": "Impact printers can strike through multipart forms."
    },
    {
      "question": "Which video connector is analog?",
      "options": [
        "HDMI",
        "DisplayPort",
        "VGA"
      ],
      "answer": 2,
      "explanation": "VGA carries analog video signals."
    },
    {
      "question": "A vertical black line on every printed page most likely points to:",
      "options": [
        "A damaged drum or dirty/damaged component in the laser path",
        "A bad monitor",
        "A bad network cable"
      ],
      "answer": 0,
      "explanation": "A repeating defect usually indicates a worn or contaminated part in the print path."
    },
    {
      "question": "A laser printer has a stuck job and nothing prints. What is a typical fix?",
      "options": [
        "Replace the monitor",
        "Clear the print spooler and restart the queue",
        "Install a new router"
      ],
      "answer": 1,
      "explanation": "A stuck job in the spooler can block everything behind it."
    },
    {
      "question": "A monitor flickers or goes blank at one setting. What should you check?",
      "options": [
        "The keyboard layout",
        "The BIOS date",
        "Refresh rate and resolution supported by the display"
      ],
      "answer": 2,
      "explanation": "An unsupported refresh rate commonly causes blank or flickering output."
    }
  ]
}
---

## In plain words

Ports are the sockets in a wall: the shape tells you what fits, but the wiring behind it decides what it can really do. Printers are mostly about moving paper and toner through a predictable path.

## Learn

Support technicians identify a port by shape, then by capability. **USB** has many connectors (A, B, Mini, Micro, C) and many speed generations. USB-C is a **connector shape**; the speed and power behind it depends on the standard the device and cable support, so two USB-C cables can behave very differently. **Thunderbolt** also uses USB-C connectors and carries PCI Express and DisplayPort data, so it is faster and more capable.

For video: **HDMI** carries video and audio and is common on TVs; **DisplayPort** is common on PCs and supports daisy-chaining on many versions; older **DVI** and **VGA** exist in legacy gear, and VGA is analog. Adapters cannot always convert between them, especially from digital to analog without an active converter.

**Printers** appear in many scenarios. **Laser** printers use a seven-step process: processing, charging, exposing, developing, transferring, fusing, cleaning. **Inkjet** printers spray ink and suffer from clogged nozzles; **thermal** printers heat paper (receipts); **impact** (dot matrix) printers hit a ribbon and can print on carbon copies. Typical faults: streaks from a dirty or worn drum or roller, ghost images from a failing drum, toner smearing from a fuser problem, paper jams from worn pickup rollers. Network printers use an IP address and drivers, often through a print server.

Input devices, KVM switches, scanners and barcode readers connect through standard ports; many are plug-and-play drivers.

## Worked example

A user plugs a second monitor into a laptop's USB-C port and nothing appears. Questions to ask: does that port support video output (DisplayPort Alt Mode or Thunderbolt)? Is the cable rated for video? Is the monitor on the correct input? Check the laptop's specification, not just the connector shape.

## Going deeper: symptom-led peripheral troubleshooting

For a **display with no image**, confirm power and the correct input source, test the cable, try another port or monitor, and check resolution and refresh settings (an unsupported refresh rate gives a blank or flickering screen). **Dead or stuck pixels** are hardware faults; **ghosting or burn-in** can affect some panels. **Flickering** often points at refresh rate, a loose cable or a failing backlight.

For **printing**, follow the path: is the printer powered and online, is the right queue selected, is the job stuck (clear the print spooler), is the driver correct, is the network address reachable? Paper jams call for removing paper gently in the direction of travel and checking rollers. A blank page from a laser printer can point to a missing toner cartridge seal or a transfer problem; faint print suggests low toner or a worn component.

Legacy and mobile connectors still appear: **Lightning** (Apple's older mobile connector), **FireWire**, **serial** and **parallel** ports. Wireless peripherals use **Bluetooth**, so pairing and battery or interference checks come first. Keep the order from earlier: identify, theorise, test, fix, verify, document, and write down what resolved the ticket for the next person.

## Practice

1. List five ports and one device type each is used for.
2. Put the seven laser printer steps in order from memory, then check.
3. Diagnose: pages come out with a vertical black line on every copy. Name the likely component.

## Common mistake

Assuming every USB-C port does everything. Read the symbol next to the port or the manual.
