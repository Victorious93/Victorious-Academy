---
{
  "title": "Review a browser integrity incident and prove recovery",
  "minutes": 40
}
---

## Goal

Use synthetic release, browser, and network records to separate a policy report, a network denial, and a verified recovery.

## Safety and scope

Use only the offline case study or an owned staging site's approved defensive checks. Use redacted records and written permission for any real environment.

## Steps

1. Create an expected-script inventory from [lesson 1](#track/beef/1).
2. Evaluate the policy against the approved and unapproved sources from [lesson 2](#track/beef/2).
3. Assemble the synthetic report-only and denial events from [lesson 3](#track/beef/3).
4. Verify the clean and affected profile rows in [lesson 4](#track/beef/4).

Start by listing the expected script and API origins for the fictional portal. Keep the approved release identifier next to each entry. Given the same-origin policy from the lesson, predict which origin would trigger a policy event. Mark that prediction as report-only before reading the recorded network result.

In your timeline record the original page and release, the policy directive and disposition, and the actual outcome for the proxy event. Attach each observation to the page or client profile where it was observed. Write one question about missing coverage before concluding how much activity was contained. Your case can remain useful while the identity of the underlying toolkit is unknown.

Finally, keep separate deployment and client recovery rows. Describe the observed good release and one ordinary approved workflow, then assign the older profile's discrepancy to a named owner. Record one repeat observation that would close the row and one signal that would reopen the investigation after recovery.

## Check your result

Your report distinguishes the direct policy and network outcomes, the tested good build, and the client profile that needs follow-up.

## Clean up

Close the offline exercise and retain only the synthetic evidence needed for your report.
