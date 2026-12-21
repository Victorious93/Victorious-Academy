---
{
  "id": 3,
  "title": "How uploads, downloads and multiple carriers share spectrum",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which direction carries a photo from your phone to a server?",
      "options": [
        "Uplink",
        "Downlink",
        "Idle"
      ],
      "answer": 0,
      "explanation": "The phone is transmitting the photo."
    },
    {
      "question": "How does n41 separate directions?",
      "options": [
        "Separate paired frequencies",
        "Separate SIMs",
        "Different times"
      ],
      "answer": 2,
      "explanation": "n41 uses TDD."
    },
    {
      "question": "Which range does a phone receive on n71?",
      "options": [
        "663 to 698 MHz",
        "617 to 652 MHz",
        "2496 to 2690 MHz"
      ],
      "answer": 1,
      "explanation": "The lower range of this particular pair is downlink."
    },
    {
      "question": "What remains after dropping 5 MHz from 40 MHz?",
      "options": [
        "45 MHz",
        "35 MHz",
        "35 Mbps"
      ],
      "answer": 1,
      "explanation": "Subtract channel widths in MHz."
    },
    {
      "question": "What does 3CA count?",
      "options": [
        "Component carriers",
        "Physical towers",
        "Mobile operators"
      ],
      "answer": 0,
      "explanation": "Three carriers may even share a band."
    }
  ]
}
---

## Learn

Sending a photo uses the **uplink**, from phone to network. Watching a video mainly uses the **downlink**, from network to phone. A radio system needs a way to separate those directions so that a powerful transmission does not drown out a weak incoming signal.

**Frequency division duplex (FDD)** gives the two directions different frequency ranges. On n71 the phone receives in 617 to 652 MHz and transmits in 663 to 698 MHz. A phone can transmit and receive at the same time on paired frequencies. These ranges describe the full band. Your carrier may use only a portion.

**Time division duplex (TDD)** gives the directions different times on the same frequency channel. On n41, within 2496 to 2690 MHz, a network can allocate more time to downloads. That helps explain why a fast download can coexist with a modest upload.

### What does the plus sign mean?

Carrier aggregation (CA) combines multiple component carriers within a radio technology. LTE can combine LTE carriers. NR can combine NR carriers. Two carriers can even occupy different parts of one band. The count in 3CA refers to three component carriers.

## Practice

A fictional modem shows three LTE downlink carriers. B2 has 15 MHz, B66 has 20 MHz and B12 has 5 MHz. Add the widths to get 40 MHz. Now suppose the modem drops B12. You have lost one eighth of the original combined width. You cannot predict an exact one eighth drop in speed because signal quality and scheduling vary.

Next, consider LTE B66 as an anchor with NR n41 active. That pairing shows dual connectivity. It does not by itself show two aggregated NR carriers. A phone can use dual connectivity and aggregation together if the modem and network support the combination.

## Common mistake

Adding the upload and download halves of an FDD pair overstates download bandwidth. Count only the channels assigned to the direction you are measuring. Check the supported combinations too. Two bands listed separately on a box may be unavailable together.

**Reference** — 3GPP TS 38.101-1, operating bands and duplex modes.
