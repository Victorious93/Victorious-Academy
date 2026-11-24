---
{
  "id": 37,
  "title": "Gather requirements and choose a design",
  "level": 7,
  "visual": null,
  "references": [
    "S54",
    "S79"
  ],
  "quiz": [
    {
      "question": "Which is a measurable requirement?",
      "options": [
        "The lab client retrieves the known marker within a stated timeout",
        "Use the most fashionable protocol",
        "The network feels professional"
      ],
      "answer": 0,
      "explanation": "A defined action and passing condition make acceptance testable."
    },
    {
      "question": "What should a design comparison include?",
      "options": [
        "Only the number of components",
        "Maintenance and recovery cost",
        "Only product names"
      ],
      "answer": 1,
      "explanation": "Operational consequences help determine the simpler adequate design."
    },
    {
      "question": "Can a mandatory per-request cloud dependency meet fully offline operation?",
      "options": [
        "No",
        "Only with faster Wi-Fi",
        "Yes"
      ],
      "answer": 0,
      "explanation": "The requirements conflict unless the authentication or application design changes."
    }
  ]
}
---

## Learn

Turn vague wishes into measurable requirements. Compare alternatives. Document why a design fits the actual environment.

## Begin with outcomes and constraints

A design starts with users and tasks: which systems communicate, what data they carry, how quickly they must respond and what failures are tolerable. Record security boundaries, physical constraints, budget, existing skills and maintenance ownership. "Fast and secure" becomes useful only when translated into testable behavior.

Separate a requirement from a preference. An existing device may impose Ethernet-only connectivity, while a preference for a particular dashboard can be changed. Identify conflicts early: a fully offline service cannot depend on a mandatory cloud identity check for each request. A zero-downtime requirement cannot be met by one unprotected device and one untested maintenance path.

Compare at least two credible designs. A simple routed network with one managed switch may be more maintainable than an overlay fabric for a small lab. More components create more states, updates and recovery tasks. Choose complexity when it solves a demonstrated requirement, and state its operating cost.

Create an addressing plan, topology, flow matrix, inventory, management path, monitoring plan and recovery procedure. Define acceptance tests before implementation. Use a decision record with context, selected option, alternatives, consequences and a date. A future maintainer should be able to understand the reason without replaying every conversation.

## Worked example

The project needs a PC service, three phone workers and two IoT sensors. Requirements include private access, per-device permissions, temporary disconnection tolerance and local operation without internet. A central coordinator with authenticated worker connections may fit better than exposing every worker directly. The network design must still handle discovery, stable naming, routing and revocation.

## Practice

Write five requirements for your own lab, each with a passing test. Compare a flat LAN and a segmented routed design. Identify what segmentation improves and what maintenance it adds. Select a design and explain how a learner could recover it with the equipment actually available.

## Common mistake

Choosing a fashionable technology before identifying the problem can force requirements to fit the tool. Keep the service goal visible throughout the design.

## Evidence to keep

A one-page requirements sheet and a decision record. Reading: S54, S79.
