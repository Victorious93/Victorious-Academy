---
{
  "id": 47,
  "title": "Wireless tooling and local password experiments",
  "level": 8,
  "visual": null,
  "references": [
    "S93",
    "S94",
    "S95"
  ],
  "quiz": [
    {
      "question": "What does the toy hash exercise contain?",
      "options": [
        "An explicit artificial phrase and three candidates",
        "A universal password benchmark",
        "Real stolen passwords"
      ],
      "answer": 0,
      "explanation": "The example demonstrates comparison mechanics without using actual credentials."
    },
    {
      "question": "Does failure of one word list prove a password unguessable?",
      "options": [
        "No",
        "Yes",
        "Only with SHA-256"
      ],
      "answer": 0,
      "explanation": "It establishes only that the tested candidates did not match under that method."
    },
    {
      "question": "Does installing a wireless suite guarantee adapter injection support?",
      "options": [
        "No",
        "Only on Kali",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Physical chipset, driver, firmware and mode determine radio capabilities."
    }
  ]
}
---

## Learn

Identify which radio capabilities a tool requires. Separate passive observation from active disruption. Explain why password-storage design changes offline guessing cost.

## Use the smallest experiment that teaches the concept

Aircrack-ng is a suite with capture and wireless-analysis functions. Its capabilities depend on adapter, chipset, driver and radio mode. A suitable adapter can observe your practice AP's frames on an appropriate channel, but that does not mean every adapter supports injection or every capture contains useful authentication information. Record the actual hardware and driver.

This course's wireless exercise is a bounded observation of an owned test network. It does not require deauthentication, jamming, credential collection or impersonating someone else's access point. Compare beacon metadata, channel and security settings with your AP configuration. Keep unrelated nearby identifiers out of shared reports.

Password-auditing tools illustrate another principle: an offline hash can be checked without contacting the original service. Hash type, salt and work factor change the cost. A fast unsalted SHA-256 hash is a useful teaching example but a poor choice for storing human passwords in a real service. Prefer established password-hashing schemes with suitable parameters through maintained libraries.

## Worked offline exercise

The bundled `tools/toy_hash.py` writes a SHA-256 hash of the explicit training phrase `lab-only-sunrise` and a three-item word list. It contains no real credentials. In a Kali VM with a working Hashcat compute backend:

```bash
python3 tools/toy_hash.py
hashcat -m 1400 -a 0 toy.sha256 toy-words.txt \
  --potfile-disable
```

Mode 1400 identifies raw SHA-256 in the documented tool. Do not add `--force` to silence a backend error; use the included Python comparison mode if your VM lacks a supported backend. The point is to understand the candidate-and-hash comparison, not to claim a benchmark from one tiny exercise.

## Practice

Explain why the tiny word list succeeds and why a failed word list would not prove a password unguessable. For wireless work, document whether your adapter supports the required observation mode before buying or configuring anything. Complete the no-radio version of Lab 22 if no adapter is available.

## Common mistake

A tool's presence in Kali is not proof that your physical hardware supports its intended radio operation.

## Evidence to keep

A hardware capability record and an explicitly synthetic password experiment. Reading: S93, S94, S95.
