---
{
  "id": 6,
  "title": "Methodology, evidence and writing the report",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why must scanner results be validated?",
      "options": [
        "Scanners can report false positives and guesses",
        "Scanners never work",
        "Validation is optional for clients"
      ],
      "answer": 0,
      "explanation": "A candidate becomes a finding only after you confirm it with minimal impact."
    },
    {
      "question": "Which element makes a finding actionable?",
      "options": [
        "A longer title",
        "A specific recommendation the owner can implement",
        "A bigger screenshot"
      ],
      "answer": 1,
      "explanation": "Owners need to know what to change."
    },
    {
      "question": "What should you do on discovering signs of an earlier compromise during testing?",
      "options": [
        "Keep exploring the attacker's foothold",
        "Delete the evidence",
        "Stop and notify your contact"
      ],
      "answer": 2,
      "explanation": "It is outside the planned work and may be an active incident that the owner must handle."
    },
    {
      "question": "What is the purpose of a retest?",
      "options": [
        "Verify that fixes actually resolved the finding",
        "Increase the severity",
        "Replace the report"
      ],
      "answer": 0,
      "explanation": "Retesting confirms remediation rather than assuming it."
    },
    {
      "question": "Which of these is a framework for testing technical security?",
      "options": [
        "IEEE 802.3",
        "NIST SP 800-115",
        "RFC 791"
      ],
      "answer": 1,
      "explanation": "NIST SP 800-115 is a technical guide to information security testing and assessment."
    },
    {
      "question": "Why combine CVSS with business context?",
      "options": [
        "CVSS is always wrong",
        "It makes reports shorter",
        "A base score ignores the system's role and exposure"
      ],
      "answer": 2,
      "explanation": "Priority depends on likelihood and impact in your environment."
    },
    {
      "question": "What belongs in an executive summary?",
      "options": [
        "Overall risk and the most important fixes in plain language",
        "Raw scan output",
        "Every command run"
      ],
      "answer": 0,
      "explanation": "Executives need decisions, not logs."
    }
  ]
}
---

## In plain words

A report is the product. A mechanic who fixes your car but cannot explain what was wrong, what they did and what to watch for has only done half the job.

## Learn

Professional security work is more writing than typing. Clients and teachers cannot act on "I ran tools"; they can act on a finding that states what was found, where, how you know, how serious it is and how to fix it. Frameworks give structure: NIST SP 800-115 (technical guide to security testing), the OWASP Web Security Testing Guide for web applications, and the PTES for penetration-test phases. You do not need to memorise them; use them as checklists so you do not skip steps.

A typical flow: **scope and rules**, **reconnaissance** within scope, **assessment** (identify weaknesses), **validation** (confirm each finding with minimal impact, because a scanner's guess is not a finding), **reporting**, and **retest** after fixes. At every stage, stop if you reach anything outside scope or discover signs that someone else has already compromised the system; that is a call to your contact, not a moment to keep exploring.

A good finding has: a clear title, affected asset, a plain description, **evidence** (command, output, screenshot, timestamp), **impact** in business terms, a **severity** with the rating method named (for example CVSS), and a **recommendation** that a system owner can carry out. Keep the evidence reproducible: another person following your steps should see the same result. Remove or protect secrets in screenshots.

## Worked example

Weak finding: "Port 22 open." Strong finding: "SSH on 192.168.56.101 permits password authentication (observed with `ssh -o PreferredAuthentications=password` at 14:05). Impact: password guessing is possible from any host that can reach the service. Recommendation: disable PasswordAuthentication in sshd_config, require keys, and restrict the source addresses." The second is verifiable, scoped and actionable.

## Going deeper: severity, structure and tone

Rate severity with a stated method. **CVSS** scores vulnerabilities from vectors such as attack complexity, privileges required and impact, but a base score ignores your context; combine it with **likelihood** and **business impact** to prioritise (a medium-scored flaw on an internet-facing payment system may outrank a high-scored one on an isolated test box). State the method and your assumptions in the report.

Structure reports for two readers. The **executive summary** is half a page in plain language: what was tested, the overall risk, the three most important fixes. The **technical findings** hold evidence, reproduction steps and remediation. Use consistent evidence names (`F03-ssh-password-auth.png`) and timestamps. Keep the tone factual and blame-free: "the control did not prevent X" rather than "the team failed". Mark false positives you ruled out, because they show the clients that you validated rather than pasted scanner output. Agree retention and deletion of evidence in advance, and finish with a clear retest plan.

## Practice

1. Convert two of your Nmap results into findings using the structure above.
2. Rewrite one finding for a non-technical manager in three sentences.
3. Create a template report with headings: scope, method, summary, findings, appendix of raw evidence. See the [assessment reports lesson](#lesson/48).

## Common mistake

Reporting unvalidated scanner output as truth. Scanners produce candidates, including false positives. Validate before you assert.
