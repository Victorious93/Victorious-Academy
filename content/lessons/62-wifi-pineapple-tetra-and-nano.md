---
{
  "id": 62,
  "title": "WiFi Pineapple TETRA and NANO",
  "level": 11,
  "visual": null,
  "references": [
    "S118",
    "S119",
    "S120"
  ],
  "quiz": [
    {
      "question": "How does the official portal classify TETRA and NANO here?",
      "options": [
        "Identical to Pager",
        "Legacy",
        "Universal SDR transmitters"
      ],
      "answer": 1,
      "explanation": "Legacy status calls for matching firmware and recovery guidance."
    },
    {
      "question": "Can Mark VII firmware be assumed compatible with TETRA?",
      "options": [
        "No",
        "Yes",
        "Only after changing the filename"
      ],
      "answer": 0,
      "explanation": "Firmware must target the actual hardware."
    },
    {
      "question": "What does TETRA mean in this lesson?",
      "options": [
        "An IPv6 routing standard",
        "Proof of trunked-radio support",
        "A WiFi Pineapple model"
      ],
      "answer": 2,
      "explanation": "The appliance name is unrelated to the TETRA radio standard."
    }
  ]
}
---

## Learn

Identify legacy Pineapple equipment. Establish a separate management connection. Perform a bounded observation without applying newer-generation instructions blindly.

## Treat legacy as a real compatibility constraint

The official download portal labels TETRA and NANO as legacy. TETRA was a dual-band 2.4/5 GHz platform; NANO has different hardware capabilities. Do not copy power, radio, storage or firmware assumptions from one to the other. The TETRA is still useful for learning when operated in a controlled environment with its actual capabilities and support limits understood.

Keep the management network separate from the practice wireless network. Follow the exact model's documented first-boot or recovery workflow for port selection, power, addressing and login. This edition intentionally does not invent one fixed default address or button sequence for every firmware generation. Record the address your management interface actually receives and the route used to reach it.

Before changing firmware, save a device inventory and any permitted configuration backup. Select the image for TETRA specifically, verify the vendor's provided checksum and keep stable power throughout the operation. Do not flash Mark VII or Pager firmware onto a TETRA. A checksum identifies bytes; source trust and the correct hardware target are additional checks.

## Worked observation

Use a practice AP advertising a unique test SSID with no sensitive client accounts. In the TETRA interface, verify which radio is used for management and which can observe the chosen practice channel. Keep any active association or automated interaction features disabled for this exercise. Record only your lab AP's BSSID, band, channel and advertised security, then compare with its actual configuration.

If the appliance cannot join or observe the chosen channel, inspect band support, regulatory configuration, radio role, power and firmware documentation. Do not interpret every absent network as proof of a defective radio. A client-side monitor and a second known-good receiver can help isolate the issue.

## Practice

Create a TETRA-specific setup checklist: model, power supply, management attachment, observed addressing, firmware source, backup, observation scope and recovery reference. Take no action on firmware until you can identify the correct image and recovery path. If the device is unavailable, review the checklist as a paper lab and leave physical validation pending.

## Common mistake

The word TETRA here names a WiFi Pineapple appliance. It is not a claim that the device implements the unrelated TETRA trunked-radio standard.

## Evidence to keep

A legacy-device record, management path and bounded lab AP observation. Reading: S118, S119, S120.
