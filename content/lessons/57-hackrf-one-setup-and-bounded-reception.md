---
{
  "id": 57,
  "title": "HackRF One setup and bounded reception",
  "level": 10,
  "visual": null,
  "references": [
    "S107",
    "S111",
    "S112"
  ],
  "quiz": [
    {
      "question": "Can one HackRF One transmit and receive simultaneously?",
      "options": [
        "No, it is half duplex",
        "Only over USB-C",
        "Yes, always"
      ],
      "answer": 0,
      "explanation": "The One's documented architecture is half duplex."
    },
    {
      "question": "What is the documented maximum HackRF One input power?",
      "options": [
        "Minus 5 dBm",
        "Any USB voltage",
        "Plus 30 dBm"
      ],
      "answer": 0,
      "explanation": "This is a hardware protection limit, not the desired operating level."
    },
    {
      "question": "Which transfer option requests reception to a file?",
      "options": [
        "--send-all",
        "-r",
        "-t"
      ],
      "answer": 1,
      "explanation": "The documented receive-file option is -r; review the installed help before use."
    }
  ]
}
---

## Learn

Identify the connected hardware. Verify software and firmware information. Perform a short receive-only capture with conservative settings.

## Check the exact model

HackRF One is a half-duplex software-defined transceiver documented for 1 MHz to 6 GHz operation, with 8-bit samples and supported quadrature sample rates from 2 to 20 Msps. Half duplex means it does not transmit and receive simultaneously through the same device. Newer HackRF products have separate specifications; do not apply the One's limits to a different model.

The manufacturer's documented maximum input for HackRF One is -5 dBm. Treat that as a hard protection constraint, not a recommended operating level. Strong nearby sources, direct transmitter connections and powered accessories can create risk. The antenna-port power feature is distinct from receive gain; leave it disabled unless a documented accessory needs it.

Use the official host tools and firmware guidance. Begin by checking USB enumeration, cable quality, power and permissions. In a VM, pass the actual USB device through. A USB connection working at an unsuitable speed or a busy controller can affect high-rate streaming. Record the exact host, tool and firmware versions rather than claiming compatibility from the product name alone.

## Worked receive-only procedure

On a suitable Kali practice host with the package available:

```bash
sudo apt install hackrf
hackrf_info
hackrf_transfer -h
```

Review your installed tool's help. For a short receive-only observation of an appropriate owned test source near 915 MHz, with antenna-port power disabled:

```bash
hackrf_transfer -r lab-rx.iq -f 915000000 -s 8000000 \
  -n 8000000 -a 0 -l 0 -g 0 -p 0
```

This requests eight million complex samples, approximately one second and 16 MB in the stated raw format. The selected frequency is an example for a controlled lab, not authorization to transmit. This command uses `-r` for reception; it does not enable a transmitter.

## Practice

Complete the receive portion of Lab 24 if you own compatible hardware. Without it, inspect the synthetic IQ fixture and complete the same metadata and storage analysis. Record any streaming error and investigate USB, rate and storage before increasing gain.

## Common mistake

A wide tuning range does not mean every signal can be decoded or that the radio supplies a complete protocol stack for every network in that range.

## Evidence to keep

A hardware identity record, bounded capture metadata and an honestly labeled analysis. Reading: S107, S111, S112.
