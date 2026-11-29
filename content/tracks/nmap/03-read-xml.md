---
{
  "id": 3,
  "title": "Read inventory XML and explain states",
  "tier": "Advanced",
  "references": [
    "S162",
    "S88"
  ],
  "quiz": [
    {
      "question": "What identifies a port endpoint across the two records?",
      "options": [
        "Address family, address, protocol, and port",
        "Filename only",
        "Service display name only"
      ],
      "answer": 0,
      "explanation": "The tuple identifies a single measured endpoint."
    },
    {
      "question": "What is an extraports entry useful for?",
      "options": [
        "Providing confirmed passwords",
        "Summarizing repeated port states",
        "Setting the scan source"
      ],
      "answer": 1,
      "explanation": "Nmap can represent multiple matching ports in a summary."
    },
    {
      "question": "What should you record with the measured state?",
      "options": [
        "The author's theme",
        "A guess about all other ports",
        "Its time, reason when available, and vantage"
      ],
      "answer": 2,
      "explanation": "Context makes a scan finding interpretable."
    },
    {
      "question": "How should ambiguous omitted detail be recorded?",
      "options": [
        "As a limitation of what can be inferred",
        "As open by default",
        "As permanently closed"
      ],
      "answer": 0,
      "explanation": "The scan scope and summary govern the interpretation."
    },
    {
      "question": "Which observation supports the known control in the table?",
      "options": [
        "8080 is always equally reachable",
        "443 remains open in both runs",
        "The date changed"
      ],
      "answer": 1,
      "explanation": "The control endpoint still produces its expected result."
    },
    {
      "question": "What can corroborate why 8080 changed?",
      "options": [
        "The address's visual appearance",
        "A new unrelated port scan",
        "Owner-side route or firewall records"
      ],
      "answer": 2,
      "explanation": "Independent path evidence can explain the measured change."
    },
    {
      "question": "Why keep original scan files separate from your report?",
      "options": [
        "Reviewers can audit how you derived each conclusion",
        "The edited report replaces every timestamp",
        "It removes the need for stable scope"
      ],
      "answer": 0,
      "explanation": "Raw data lets someone reconstruct the comparison."
    }
  ]
}
---

## In plain words

A saved scan is an evidence file. You can read its target, transport, and state data without scanning anything again. Set up a comparison with identifiers that match between runs.

## Learn

Open an Nmap XML result in a local plain text editor. Find the run metadata and address, then locate the port, protocol, state, and reason elements for the observation you need. Use the original output as evidence and write your interpretation separately. A status label describes this particular measurement. A service label may be a name inferred from a port list rather than an owner-confirmed identity.

Some output aggregates ports with shared state. For example, an `extraports` element can summarize multiple closed or filtered ports. Respect the scan's scope and the information the report actually exposes. A missing detailed row can be part of a summary or outside the measured port list. Before constructing a table, verify the measured ports from the run parameters and decide whether the data supports each requested row. Preserve raw scan output in an authorized evidence location.

## Going deeper

Use address family, address, port, and transport together as the endpoint key. Keep the asset label and scan vantage in other columns and match both when comparing periods. An application may change its bind interface, a firewall may alter replies, or an address can be reused. If you can trace a new observation to an approved control change, name it as a hypothesis first and verify with the owner of that change.

Treat XML as data. A plain text editor lets you inspect it without following any processing instruction. Use a reviewed parser for a managed workflow and protect data that reveals internal service names and infrastructure. Reports prepared for routine review can show the required scope and observations with sensitive fields redacted. Include enough metadata to audit the original comparison privately.

## Worked example

| Run | Address | Port | State |
|---|---|---|---|
| Baseline | 192.0.2.25 | 443/tcp | open |
| Retest | 192.0.2.25 | 443/tcp | open |
| Baseline | 192.0.2.25 | 8080/tcp | closed |
| Retest | 192.0.2.25 | 8080/tcp | filtered |

The synthetic 8080 result changed from a reachable closed observation to a filtering observation. Keep the firewall and route hypotheses open until someone checks the owner records. The 443 control shows that one known observation remained present from the measured point.

## Practice

1. Open the two XML files from [lesson 2](#track/nmap/2) or use the table above.
2. Match rows by endpoint and write both states with UTC times and an observation point. Open [Nmap inventory comparison](#inventory) to check your matches with the files or try the built-in samples. Compare the tool's list of explicit endpoints with the grouped counts in the original XML.
3. Identify one observation that is suitable as a control. Describe how losing it changes your certainty about the comparison.
4. For the filtered result, identify one route observation and one firewall record that an owner could use to verify the path.
5. Write a short sanitized finding. Include which endpoints were explicitly measured and which inferences still require corroboration. Keep an original record identifier for each row so another reviewer can trace your claims to the same run.

## Common mistake

Marking every omitted port closed. Check summary fields and the declared scan scope before making a state assertion.

## References

- [Nmap output and XML](https://nmap.org/book/man-output.html)
- [Nmap port scanning basics](https://nmap.org/book/man-port-scanning-basics.html)
