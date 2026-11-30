---
{
  "id": 1,
  "title": "Recognize browser integrity warning signs",
  "tier": "Beginner",
  "references": [
    "S81",
    "S170"
  ],
  "quiz": [
    {
      "question": "Which fields form an HTTP URL origin?",
      "options": [
        "Path, query, and fragment",
        "Scheme, host, and port",
        "Page title, icon, and body"
      ],
      "answer": 1,
      "explanation": "Isolation decisions use the scheme, host, and port tuple."
    },
    {
      "question": "What comparison helps interpret an unfamiliar script?",
      "options": [
        "Guess from the name of the domain",
        "Assume every recurring request is the same",
        "Compare with the approved dependency and release inventory"
      ],
      "answer": 2,
      "explanation": "Approved records give the responder a baseline."
    },
    {
      "question": "Which source can show a request initiator?",
      "options": [
        "A captured browser network panel",
        "Only the application title",
        "The disk size on the server"
      ],
      "answer": 0,
      "explanation": "The browser can connect requests to their initiators."
    },
    {
      "question": "Why verify same-origin scripts against release records?",
      "options": [
        "Same-origin code always has no effect",
        "They can still belong to an unapproved or altered build",
        "Release records identify browser wallpapers"
      ],
      "answer": 1,
      "explanation": "Same-origin policy alone cannot establish code provenance."
    },
    {
      "question": "What does the synthetic unknown origin support by itself?",
      "options": [
        "Definite attribution to BeEF",
        "Confirmed disclosure of all data",
        "A discrepancy that needs review"
      ],
      "answer": 2,
      "explanation": "The observed origin lacks approved evidence and needs investigation."
    },
    {
      "question": "Which record can support a legitimate new dependency?",
      "options": [
        "An owner-approved deployment and dependency record",
        "The substring in its URL alone",
        "A different application's home page"
      ],
      "answer": 0,
      "explanation": "Known approval and build evidence can explain the new resource."
    },
    {
      "question": "What should be stated first in a report?",
      "options": [
        "The assumed actor",
        "The exact observed page, source, time, and outcome",
        "The name of every suspected tool"
      ],
      "answer": 1,
      "explanation": "A bounded observation gives the next responder useful evidence."
    }
  ]
}
---

## In plain words

A page can run code in your browser. Code that arrives unexpectedly may be able to use that page's privileges. Start by recording what code the application is supposed to run and which systems it should contact.

## Learn

The Browser Exploitation Framework, or BeEF, is associated with assessing browser-context control. A defender studying a suspected case needs to know the page origin, approved dependencies, affected profile, and observed connections. An origin is the scheme, host, and port. It provides an important boundary for interpreting the page's access to data and resources. Review case evidence in the context of that boundary and the application's approved behavior.

Build a script inventory with the application release and owner, the script source, and what function the script performs. Keep owner-approved changes visible so a responder can distinguish new legitimate code from unexpected code. Include same-origin scripts as well as approved external dependencies. A same-origin source rule can still permit a build artifact that was released by mistake or altered before deployment. Compare unexpected code with the trusted release record.

## Going deeper

Different telemetry sees different things. A captured browser network panel can show which document or script initiated a request and whether the browser attempted it. A service log often shows requests the service received. A network control may report which outbound connections it allowed. Establish the visibility of each source before interpreting a gap.

Keep hypotheses separate from direct observations. Unexpected connections could be related to an approved feature, a browser extension, an altered deployment, or unauthorized code. Compare the same route and build in an approved clean profile when permitted. Ask the owner about changes and inspect the release manifest. Tool attribution requires additional evidence. A well-supported claim about unexpected execution or egress can guide a defender before an implementation name is known.

## Worked example

A synthetic portal normally loads a single approved script from its own origin. One record shows a request for an external script at `assets-unapproved.example` followed by repeated network activity. The release owner finds no corresponding approved change. Record a possible browser integrity incident. Identify the affected build and browser scope, then request the original network outcome and release evidence.

## Practice

1. Build a four-column inventory with script, origin, responsible owner, and documented purpose.
2. Compare the approved inventory with the fictional observation. Indicate the unknown origin and which record established that it was absent from the approved list.
3. List one piece of browser evidence and one release record that could help explain the difference.
4. Write a handoff with the direct observations and the open question about which code actually ran.
5. Describe how a legitimate future script would be registered and what its owner would need to verify before using it on the affected page.

## Common mistake

Assuming an unfamiliar destination identifies a specific assessment tool. Describe the actual behavior and collect evidence about the active page before making attribution claims.

## References

- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
