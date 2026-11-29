---
{
  "id": 2,
  "title": "Prioritize remediation from asset evidence",
  "tier": "Intermediate",
  "references": [
    "S81",
    "S169"
  ],
  "quiz": [
    {
      "question": "Which example asset has the highest supported priority?",
      "options": [
        "Q with a verified fixed build",
        "P with a confirmed affected build and reachable service",
        "R based only on an old banner"
      ],
      "answer": 1,
      "explanation": "P has both verified applicability and substantial exposure."
    },
    {
      "question": "What can a CISA catalog listing contribute?",
      "options": [
        "The active build from your host",
        "Proof of compromise in your network",
        "Evidence of observed exploitation for the listed weakness"
      ],
      "answer": 2,
      "explanation": "Catalog data helps prioritize when combined with local evidence."
    },
    {
      "question": "Why record the vendor release channel?",
      "options": [
        "Fixes may be backported for a particular supported line",
        "Every version string has universal meaning",
        "It changes the port counter"
      ],
      "answer": 0,
      "explanation": "Release context can clarify update status."
    },
    {
      "question": "What can verify the patch is active?",
      "options": [
        "A deployment schedule alone",
        "A running build check tied to the measured service",
        "The age of the report title"
      ],
      "answer": 1,
      "explanation": "The active instance needs evidence of the fixed release."
    },
    {
      "question": "When a temporary mitigation is used, what should it have?",
      "options": [
        "A permanent unknown expiry",
        "An unrelated security score",
        "An owner, verification result, and review date"
      ],
      "answer": 2,
      "explanation": "Ownership and verification keep temporary controls accountable."
    },
    {
      "question": "What should happen to a host with missing build evidence?",
      "options": [
        "Record it as pending and ask the owner to verify",
        "State the old banner is definitely correct",
        "Close it based on another host"
      ],
      "answer": 0,
      "explanation": "Applicability must be confirmed for the actual system."
    },
    {
      "question": "What makes a strong post-patch pair of checks?",
      "options": [
        "Time and course theme",
        "Active fixed build and normal service behavior",
        "Number of slides and file length"
      ],
      "answer": 1,
      "explanation": "Both the deployed correction and basic functionality matter."
    }
  ]
}
---

## In plain words

Take the most urgent confirmed exposure first. Look at what is actually deployed, who can reach it, and whether reliable sources report exploitation of the relevant weakness.

## Learn

Build a record with the running product, build, vendor release channel, active configuration, asset owner, and access path. Check the vendor's advisory for which versions and configurations are affected. A distribution may backport a fix into its own release line. Include the release channel with the version so that the owner can resolve an apparent disagreement between a network banner and a package record.

CISA's Known Exploited Vulnerabilities catalog identifies vulnerabilities for which exploitation in the wild has been observed. Use it as one prioritization signal alongside vendor applicability, verified local inventory, and exposure. A catalog listing does not resolve whether your asset is affected. A tested patch result on one system also needs a separate check for other instances that serve the same application. Assign open questions to an owner with a measurable next result.

## Going deeper

Triage is an explanation of priorities. For every asset, write what supports applicability, what path makes the affected behavior reachable, and what operational impact a fix could have. Track the available mitigations when the owner cannot deploy the update immediately. A temporary control needs a verification result and review date so it remains a deliberate choice. Record where the control applies and which relationships are still permitted.

After rollout, inspect the running build on relevant instances. A deployment tool can show a scheduled package or image while an older process continues running. Include a dated service health check and evidence that the expected build serves the measured environment. Compare release evidence to the tested path. Retain a pending status for systems outside the observation so progress reports reflect actual completion.

## Worked example

A fictional vendor says demo versions earlier than 4.2.8 in its illustrated release line need attention. Asset P is reachable by customers and confirmed on 4.2.6. Q is restricted to a lab and verified at 4.2.8. R has an older banner but no current inventory. Prioritize P, record the verified status of Q, and ask R's owner for its actual build and path. These versions are fictional worksheet data.

## Practice

1. Create a row for each example asset with owner, access path, vendor applicability, and confidence.
2. Add a fictional external signal of observed exploitation and describe how it changes priority for confirmed exposed assets.
3. Request one source that can settle R's build and deployment state.
4. Draft two post-change checks for P. Verify the running version and one normal supported workflow.
5. If P needs a temporary control, name the owner, review date, and evidence needed for closure. Keep that record alongside the deployment ticket and show which cases should remain pending.

## Common mistake

Letting an urgency score substitute for verifying the affected build and access path. Resolve the local facts and use external evidence to prioritize the response.

## References

- [CISA Known Exploited Vulnerabilities data](https://github.com/cisagov/kev-data)
- [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
