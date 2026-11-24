---
{
  "id": 40,
  "title": "Read standards and evaluate technical claims",
  "level": 7,
  "visual": null,
  "references": [
    "S08",
    "S22",
    "S82"
  ],
  "quiz": [
    {
      "question": "What should you check before applying an old hardware tutorial?",
      "options": [
        "Model, firmware and current matching documentation",
        "Only the enclosure color",
        "Only video popularity"
      ],
      "answer": 0,
      "explanation": "Generation differences can invalidate commands, images and recovery steps."
    },
    {
      "question": "Are all RFCs internet standards?",
      "options": [
        "Only those with four digits",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "RFCs have different streams, categories and status relationships."
    },
    {
      "question": "What makes an experiment informative?",
      "options": [
        "It reports only the desired outcome",
        "It changes everything at once",
        "It can distinguish or challenge an explanation"
      ],
      "answer": 2,
      "explanation": "Evidence should be able to contradict the initial hypothesis."
    }
  ]
}
---

## Learn

Use primary sources. Check document status and version. Design an experiment that can disprove an appealing explanation.

## Learn beyond a command recipe

Technical claims differ in strength. A protocol specification describes intended behavior; a vendor manual describes an implementation; a release note describes changes; a measurement describes one observed environment. Match the claim to its evidence. A diagram copied across blogs is not several independent confirmations.

RFCs have categories and status relationships. Some are standards-track, some informational, some experimental and some historic. Newer documents can update or obsolete earlier ones. Check the RFC information page and errata for the specific question. An old foundational document can remain relevant while later documents refine parts of it.

Vendor defaults change across firmware and hardware generations. Record the product revision and installed version in every hardware lab. A menu path from a TETRA tutorial should not be assumed to exist on a Pineapple Pager. Product catalog presence does not prove current stock or future support.

Use experiments to test the exact claim. If someone says a two-link bundle doubles every transfer, compare a single flow with several concurrent flows. State hardware, configuration and workload. A result from one setup can reject a universal claim, but it may not predict every other implementation.

## Worked example

A guide says IPv6 "has no need for ICMP." The IPv6 and Neighbor Discovery specifications show essential control functions, and a controlled lab can demonstrate the effect of blocking them. The corrected explanation is specific: different ICMPv6 message types have different purposes, and policy must permit required control behavior.

## Practice

Choose one claim from the course and trace it to a primary reference. Note its section, status, version and any relevant limitation. Then write a short experiment that could produce evidence against your initial understanding. The bibliography is a starting point, not an invitation to trust a link without reading it.

## Common mistake

"Latest" is not a stable version identifier. Keep the actual version or document date when compatibility matters.

## Evidence to keep

A claim-evidence-experiment record. Reading: S82, S08, S22.
