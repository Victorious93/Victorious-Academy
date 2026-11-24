---
{
  "id": 36,
  "title": "Automate network checks safely",
  "level": 6,
  "visual": null,
  "references": [
    "S20",
    "S77",
    "S78"
  ],
  "quiz": [
    {
      "question": "What should precede automation that mutates networking?",
      "options": [
        "An unbounded retry loop",
        "Disabling all error checks",
        "Validated scope and explicit success criteria"
      ],
      "answer": 2,
      "explanation": "Automation amplifies assumptions; validate them before applying changes."
    },
    {
      "question": "What does idempotence mean here?",
      "options": [
        "The script never needs permissions",
        "The desired state cannot be wrong",
        "Repeated application converges on the desired state"
      ],
      "answer": 2,
      "explanation": "Repeatability does not prove that the chosen configuration is safe or correct."
    },
    {
      "question": "Why use subprocess argument arrays?",
      "options": [
        "To avoid unintended shell interpretation",
        "To hide failures",
        "To guarantee network success"
      ],
      "answer": 0,
      "explanation": "Argument separation reduces command-injection risk but still requires input validation."
    }
  ]
}
---

## Learn

Separate observation from mutation. Validate structured input. Make changes reviewable, repeatable and reversible.

## Automate the small reliable workflow first

Good automation begins with a known manual procedure and clear success criteria. Start with read-only inventory and validation. Collect addresses, routes, service responses and version information in structured form where available. Validate assumptions before a script changes anything.

Idempotent operations converge toward a desired state rather than accumulating duplicate changes each time they run. Idempotence does not make a bad desired state safe. Add scope checks, resource ownership and a dry-run or planned diff where practical. A script should fail clearly when its assumptions are false.

Use argument arrays instead of building shell commands from untrusted strings. Set timeouts and check exit statuses. Restrict destinations and file paths to the intended lab. Keep secrets out of logs, repository history and exported learning notes. Handle partial failure and make cleanup ownership explicit.

Automated tests should verify outcomes, not merely repeat configuration statements. A route command returning success is useful but incomplete. Send the intended request, check known response content and verify a disallowed path where policy requires one. Keep the evidence and tool versions alongside the result.

## Worked example

The bundled `tools/netcalc.py` uses Python's address parser rather than splitting arbitrary text and assuming it is valid. The lab HTTP checker uses an explicit timeout and reports a structured outcome. The namespace setup refuses existing resource names, which prevents a repeated run from silently taking over unrelated namespaces.

## Practice

Read the included scripts before executing them. Add a read-only check that compares the practice server's response with the expected marker. Run it against the correct service and then against a stopped service. Show how the exit status distinguishes success from failure. Do not make the checker automatically disable a firewall when it sees a timeout.

## Level 6 gate

Explain an OSPF path calculation, a BGP filter decision, an overlay failure, a cloud return path and a bounded automation check. Reading: S20, S77, S78.
