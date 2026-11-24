---
{
  "id": 71,
  "title": "Cloud C2 authoring software and the workbench",
  "level": 12,
  "visual": null,
  "references": [
    "S147",
    "S148",
    "S149",
    "S150",
    "S151",
    "S152",
    "S153"
  ],
  "quiz": [
    {
      "question": "What is Cloud C2 primarily in this course?",
      "options": [
        "A management service for supported devices",
        "A universal RF decoder",
        "A guarantee that every device is healthy"
      ],
      "answer": 0,
      "explanation": "Management status still needs freshness, identity and service-level verification."
    },
    {
      "question": "Does a clean cable-detector result prove every implant is absent?",
      "options": [
        "Only with a green LED",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "A result is bounded by the detector's documented scope and test conditions."
    },
    {
      "question": "What should a Pager mod review include?",
      "options": [
        "Only its price",
        "Model, electrical and software compatibility",
        "Only the product photo"
      ],
      "answer": 1,
      "explanation": "Accessories must fit the actual host and operating requirements."
    }
  ]
}
---

## Learn

Separate management, payload authoring and theme creation. Assess accessory compatibility. Understand the limits of a cable detector and a legacy appliance.

## Manage the toolchain as carefully as the tool

Hak5 Cloud C2 manages supported devices through a self-hosted service and device enrollment workflow. Supported products and license features differ. Hosting it creates responsibilities for server updates, authentication, backups, logs and network exposure. A cloud management name does not require placing an unprotected administrative service on the public internet.

Use a local or private practice deployment with one supported owned device. Follow current official installation and enrollment documentation rather than guessing executable names or download URLs. Record the chosen release, listening addresses, TLS or private access method, device identity and revocation steps. Test enrollment, status reporting and removal. A stale dashboard connection is not evidence of current device health.

Payload Studio is an authoring and compilation workflow with product-specific targets. Theme Studio serves theme work for supported interfaces and is not a network assessment engine. The DuckyScript Course and vendor books are separate learning products. This original course does not reproduce their contents or include paid licenses.

The Malicious Cable Detector provides observations under its documented procedure; a clean result should not be presented as proof that every possible implant is absent. Compare a known ordinary test cable and a documented training device when supported. Record detector revision, connection direction, power arrangement and result.

The Glytch Crash Kit is an electronics repair toolkit, including soldering and hand tools, rather than a network appliance. Pager Mods belong to a separate accessory ecosystem. Identify each board, adapter or mod by its actual documentation and electrical compatibility before connection. Do not assume a mod is compatible with every Pineapple generation. GPS-related accessories add location and antenna considerations rather than replacing wireless capture capability. Kits, cases, antennas, power supplies and cables require a component manifest.

Signal Owl and older Pineapple, Turtle, Bunny and Squirrel generations require legacy documentation. Preserve firmware provenance, supported accessories and a recovery reference. An older product can remain educational while needing stronger isolation and a realistic support plan.

## Worked project

Create one asset record per physical device and one per supporting software service. Link an approved payload source, target version and test result. Enroll a single supported practice unit into the private management service, verify its status, then revoke it and confirm that its old enrollment no longer grants the intended access.

## Practice

Use the appendix catalog checklist to cover the remaining named software, workbench and accessory families. For an unavailable item, complete its role and compatibility review without inventing a hands-on result. Keep merchandise, gift cards, colors and bundle packaging separate from technical functionality.

## Common mistake

One tool managing several devices can concentrate authority. Protect the management service and test selective revocation rather than relying on a single shared permanent secret.

## Evidence to keep

A management trust map, authoring record and accessory compatibility manifest. Reading: S147, S148, S149, S150, S151, S152, S153.
