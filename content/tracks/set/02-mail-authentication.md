---
{
  "id": 2,
  "title": "Interpret SPF, DKIM, and DMARC evidence",
  "tier": "Intermediate",
  "references": [
    "S172",
    "S174"
  ],
  "quiz": [
    {
      "question": "What does SPF evaluate in this example?",
      "options": [
        "Authorizing the sending host for the evaluated SMTP identity",
        "The encryption of a web page",
        "The legitimacy of the requested payment"
      ],
      "answer": 0,
      "explanation": "SPF associates sending hosts with an SMTP identity."
    },
    {
      "question": "Which verified mechanism aligns in the example?",
      "options": [
        "SPF for forwarding.example",
        "DKIM for vendor.example",
        "The sender's displayed name"
      ],
      "answer": 1,
      "explanation": "The signing domain matches the visible From domain in the example."
    },
    {
      "question": "What does DKIM validation describe?",
      "options": [
        "The recipient's private password",
        "The authority of a person to approve access",
        "A verified signature and its associated domain"
      ],
      "answer": 2,
      "explanation": "Signature verification supplies domain evidence."
    },
    {
      "question": "Which source should an investigator use for results?",
      "options": [
        "Trusted receiving provider or gateway metadata",
        "Arbitrary text sent in the message",
        "The first unknown screenshot found online"
      ],
      "answer": 0,
      "explanation": "Evidence needs trusted provenance."
    },
    {
      "question": "Why can forwarding affect SPF?",
      "options": [
        "The subject line becomes an IP address",
        "The receiver may observe a different sending host",
        "The recipient no longer has an account"
      ],
      "answer": 1,
      "explanation": "Forwarding changes the transport path."
    },
    {
      "question": "What should happen to an unusual payment request after DMARC pass?",
      "options": [
        "Approve it based solely on DMARC",
        "Publish raw mail records",
        "Verify it through the ordinary independent process"
      ],
      "answer": 2,
      "explanation": "Authentication does not establish business approval."
    },
    {
      "question": "Which condition can support DMARC pass?",
      "options": [
        "A passing and aligned SPF or DKIM identity",
        "Any display name that looks expected",
        "An unaligned SPF pass alone"
      ],
      "answer": 0,
      "explanation": "DMARC requires at least one aligned passing identity."
    }
  ]
}
---

## In plain words

A mail receiver can verify how a sending domain presented itself. Read the actual domains and verification results. Use a separate trusted process for deciding whether the requested business action is legitimate.

## Learn

SPF checks whether a sending host is authorized for the relevant SMTP identity. For typical email, the results identify the evaluated envelope sender domain. DKIM verifies a cryptographic signature over selected message elements and records the signing domain. DMARC evaluates alignment between the visible From domain and a passing SPF or DKIM identity. The example below supplies authentication results from a trusted receiving gateway for a fictional message.

When investigating a real case, use authentication evidence from the known provider or gateway. A message can include arbitrary header text, so a pasted result with unclear origin has limited value. Record the domain in the visible From field, the identities authenticated by the receiver, and the requested action. Keep a sender display name in its own field if it matters to the case.

## Going deeper

Forwarding can affect which sending host the receiver sees. Intermediaries can also change the content or fields covered by a DKIM signature. Treat the route and the receiver's verified results as part of the context. If an operator confirms an expected forwarding path, record that evidence. When you see an unexpected result, request the smallest verified gateway record that could explain it.

A domain that authenticates successfully can still be used to send a misleading request. A legitimate account may also be misused. The next check for a payment, access, or identity change is the existing business approval path. Combine that check with the observed mail authentication results so a case report can distinguish delivery and identity evidence from whether the claimed action is authorized. Protect personal addresses and message details when distributing a summary.

## Worked example

| Field | Trusted gateway result |
|---|---|
| Visible From | vendor.example |
| SPF | pass for forwarding.example |
| DKIM | pass with signing domain vendor.example |
| DMARC | pass for vendor.example |

The shown DKIM identity aligns with the visible domain. The displayed SPF identity is a distinct domain in this synthetic record. An unusual payment action still calls for the independent check from [lesson 1](#track/set/1). Keep the approved action decision and mail authentication evidence on separate rows.

## Practice

1. Name the visible From, envelope, and signing domains in the example.
2. Identify the passing identity that supplies alignment. Describe the conclusion if that result failed and neither method supplied alignment.
3. Describe a forwarding hypothesis and an authorized provider record to request for it.
4. Write a short case note with the authentication evidence and a separate business decision.
5. Show which fields can be preserved in a redacted exercise summary and which fields belong in the approved evidence location.

## Common mistake

Treating DMARC success as a business authorization. Use the receiving evidence for the domain question and verify the requested action through a trusted channel.

## References

- [NIST SP 800-177 Rev. 1, Trustworthy Email](https://csrc.nist.gov/pubs/sp/800/177/r1/final)
- [FTC guidance on phishing recognition](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams)
