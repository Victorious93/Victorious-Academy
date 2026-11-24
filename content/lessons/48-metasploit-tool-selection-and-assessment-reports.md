---
{
  "id": 48,
  "title": "Metasploit tool selection and assessment reports",
  "level": 8,
  "visual": null,
  "references": [
    "S88",
    "S92",
    "S96"
  ],
  "quiz": [
    {
      "question": "What should you read before a framework module runs?",
      "options": [
        "Description, options, references and effects",
        "Only its name",
        "Only its popularity"
      ],
      "answer": 0,
      "explanation": "Module behavior and scope need inspection before active requests."
    },
    {
      "question": "Is a module check universally passive and available?",
      "options": [
        "Only for HTTP",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Some checks are active and some modules do not implement one."
    },
    {
      "question": "What makes an assessment finding reviewable?",
      "options": [
        "Only a dramatic screenshot",
        "Evidence, scope, impact, limitations and remediation",
        "Only a vulnerability label"
      ],
      "answer": 1,
      "explanation": "A claim needs specific support and a practical corrective action."
    }
  ]
}
---

## Learn

Read module information before execution. Distinguish discovery, validation and exploitation. Produce a finding with evidence, impact and remediation.

## A framework is not a result

Metasploit organizes modules for assessment workflows. Module types and behavior differ: some gather information, some exploit a vulnerability and some support other tasks. A module name or a matching version string does not prove a target is vulnerable. Read the module's description, options, references and documented effects.

Use only deliberately owned practice targets on an isolated network. For this lesson, module discovery and documentation inspection are sufficient. A `check` function, where available, can still make active requests and should not be assumed harmless or universally supported. No framework operation substitutes for a scope and recovery plan.

## Worked inspection

In the Kali VM, open the framework console and inspect its help:

```text
msfconsole -q
help
search type:auxiliary name:http
```

Select a result only to read its `info` and `show options`, then exit without running it. The exact module inventory depends on the installed release, so this book does not invent a module path that must exist forever. Record the module you actually inspected and explain what traffic it would generate and what target information it needs.

The broader toolkit includes `dig` for DNS, `ss` for sockets, `curl` for application requests, `openssl` for cryptographic inspection, Nmap for bounded inventory, tcpdump/TShark/Wireshark for packet evidence, Scapy for packet models, Burp for web transactions, and specialized radio or offline-auditing tools when the experiment requires them. Choose by question rather than running everything.

## Practice

Write a short assessment report on the local practice web service. Include scope, exact versions, method, observations, limitations and one actionable improvement. A plain HTTP teaching endpoint in an isolated namespace is an intentional training choice; do not report it as a real customer breach. Distinguish an observed exposed port from a demonstrated vulnerability.

## Level 8 gate

Rebuild the Kali practice environment, run one bounded Nmap test, inspect one packet file and explain one HTTP exchange. Submit a report that supports every finding with its actual evidence. Reading: S96, S88, S92.
