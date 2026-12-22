---
{
  "id": 2,
  "title": "Decode B66, n71, n41 and n77",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which is the lower frequency?",
      "options": [
        "n41",
        "n261",
        "n71"
      ],
      "answer": 2,
      "explanation": "The 600 MHz range lies below 2.5 GHz and 28 GHz."
    },
    {
      "question": "What distinguishes B41 from n41?",
      "options": [
        "Country code",
        "Radio technology",
        "Signal quality"
      ],
      "answer": 1,
      "explanation": "B41 indicates LTE and n41 indicates NR."
    },
    {
      "question": "What is 2.5 GHz in MHz?",
      "options": [
        "2500 MHz",
        "250 MHz",
        "25 MHz"
      ],
      "answer": 0,
      "explanation": "Multiply GHz by one thousand."
    },
    {
      "question": "Which value describes channel width in the outside example?",
      "options": [
        "100 MHz",
        "2.5 GHz",
        "41"
      ],
      "answer": 0,
      "explanation": "The channel occupies 100 MHz near 2.5 GHz."
    },
    {
      "question": "What can a list of supported bands establish?",
      "options": [
        "Current serving cell",
        "Current download rate",
        "Device capability"
      ],
      "answer": 2,
      "explanation": "A supported band may be absent locally."
    },
    {
      "question": "How wide is the full n41 range from 2496 to 2690 MHz?",
      "options": [
        "100 MHz",
        "41 MHz",
        "194 MHz"
      ],
      "answer": 2,
      "explanation": "Subtract the lower endpoint from the upper endpoint."
    },
    {
      "question": "What is useful when checking a phone sold in several countries?",
      "options": [
        "Exact regional model number",
        "Wallpaper version",
        "Battery percentage"
      ],
      "answer": 0,
      "explanation": "Radio support can vary by hardware variant."
    }
  ]
}
---

## In plain words

A band label gives you a place to look on the radio dial. Read the letter first, then look up the number. If your screen says n71, read it as “5G radio, band seventy one.” The phone is not telling you that it is tuned to 71 MHz.

## Learn

Think of tuning a radio. The frequency tells you where to tune. A cellular **band** describes a permitted range of frequencies and rules for using them. A **channel** occupies part of that range. Its **bandwidth** tells you how wide that part is.

In a diagnostic readout, B usually means LTE and a lowercase n means NR. The number is an identifier. For example, B41 and n41 use the same general spectrum with different radio technologies. A phone that supports B41 still needs explicit NR support for n41.

### A pocket guide to US examples

| Label | Approximate spectrum | Typical use |
|---|---|---|
| B12 | 700 MHz | LTE coverage |
| B66 | 1700 and 2100 MHz | LTE capacity |
| n71 | 600 MHz | Wide coverage |
| n41 | 2.5 GHz | Mid-band capacity |
| n77 | 3.3 to 4.2 GHz | Includes US C-band deployments |
| n261 | 28 GHz | Local mmWave capacity |

One gigahertz equals 1,000 megahertz. Lower frequencies generally travel farther and cope better with walls under similar conditions. Mid-band often offers wider channels. Very high frequencies can offer even more capacity nearby but are easily blocked. Site placement and local spectrum holdings matter.

## Practice

Imagine you walk from a sidewalk into a building. Outside you see n41 with a 100 MHz channel. Inside you see n71 with a 15 MHz channel. Which has the higher frequency? Which has the wider channel? Why might the phone switch?

The outside channel sits near 2,500 MHz and is wider. Inside, the lower frequency may reach you more reliably. The switch alone cannot tell you the carrier's exact reason. Cell load and network priorities may also influence it.

## Going deeper

### How much of a band can one phone use?

Subtract 2496 from 2690. The result is 194 MHz, the span of band n41. That number describes the standardized range. A carrier might hold rights to a smaller portion in one city, split that portion into several channels and configure your phone to use only one of those channels.

Compare that with a diagnostic screen showing a 100 MHz channel. The remaining 94 MHz is not necessarily spare capacity waiting for you. Part of the band may belong to another operator. Even within a single channel the network shares time and frequency resources among connected devices.

Try a second comparison. Look up B66 and n66. Matching frequency ranges tell you that the radios can use similar spectrum. They do not tell you whether the operator runs both technologies there. To check a phone before buying it, look up its exact regional model number and compare the manufacturer's supported technologies and bands with the carrier's local service.

::: {.vblock data-type="cellular" data-id="radio-bands"}
Compare B41 and n41. Both span 2496 to 2690 MHz. B41 uses LTE and n41 uses NR.
:::

## Common mistake

A larger band number does not mean a higher frequency. Compare n71 with n41. Also, a specification sheet listing n77 describes a capability. It cannot tell you which channel your local site uses or whether your phone is currently connected.

**Reference** — 3GPP TS 38.101-1 and 38.101-2, NR operating bands.
