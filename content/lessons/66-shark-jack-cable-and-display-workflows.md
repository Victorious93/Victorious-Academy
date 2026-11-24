---
{
  "id": 66,
  "title": "Shark Jack Cable and Display workflows",
  "level": 11,
  "visual": null,
  "references": [
    "S129",
    "S130",
    "S131"
  ],
  "quiz": [
    {
      "question": "Are Shark Jack Cable and Display identical in power and feedback?",
      "options": [
        "Yes",
        "Only their names differ",
        "No"
      ],
      "answer": 2,
      "explanation": "The official comparison describes distinct power and interaction arrangements."
    },
    {
      "question": "What is the intended scan scope here?",
      "options": [
        "Every nearby network",
        "Any public IP that replies",
        "One owned lab server and two stated ports"
      ],
      "answer": 2,
      "explanation": "A bounded question produces reviewable evidence and avoids accidental scope expansion."
    },
    {
      "question": "Does a display summary replace the result file for detailed evidence?",
      "options": [
        "Only if the font is large",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Preserve the underlying observation and context when investigating behavior."
    }
  ]
}
---

## Learn

Compare power and feedback differences. Plan an explicit single-host Ethernet inventory. Interpret absence of results without inventing a cause.

## Portable does not mean scope-free

Shark Jack, Shark Jack Cable and Shark Jack Display are distinct variants. The reviewed official comparison describes differences in battery or cable power, feedback and arming interfaces. Use the exact model's instructions for management and payload deployment. Do not assume an older LED-only guide describes the Display interface.

The networking principles remain familiar: physical link, address configuration, route, target and result storage. A device can power on yet fail DHCP. A successful lease can coexist with a blocked target port. A display message summarizes device logic; preserve the actual result file when you need evidence.

For the course, use a dedicated Ethernet practice segment with one known server. Prepare a small reviewed payload or built-in workflow that tests only the named server and ports 8080 and 8081. Do not use a broad discovery payload on a normal household or work network. Review network mode, output path and the exact scan command before deploying.

## Worked plan

The expected server is 10.20.0.10 only within a real isolated lab configured with that address. The intended result is a comparison of the known listening practice port and an unused port. The payload's acceptance conditions include bounded execution, a result file and a clean return to the documented management state. If the physical tool is on another segment, this address is not automatically reachable; design its attachment first.

## Practice

Create a model-specific deployment sheet: power, arming method, link role, address source, one target, short port list, output location, stop condition and cleanup. Run the equivalent Nmap exercise in software first. Then compare physical evidence if you own the device, without claiming the software run verified its battery, Ethernet PHY or interface.

## Level 11 gate

Identify each device's role, review a visible HID payload and plan one bounded Ethernet workflow. Record the exact generations and leave unavailable physical checks pending. Reading: S129, S130, S131.
