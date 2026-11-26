---
{
  "title": "Lab: run a mini risk assessment and incident tabletop",
  "minutes": 90
}
---

## Goal

Assess the risks of a small fictional office, choose controls with numbers, and walk a ransomware incident through the four response phases.

## Safety and scope

This is a paper exercise on a **fictional company**. Do not use a real employer's data. Work with a friend if you can, one playing the manager.

## Steps

1. **Scenario.** "BlueFin Accounts" has 8 staff, one file server, laptops, cloud email, a guest Wi-Fi and a flat network. Write down its assets and their value in a table.
2. **Threats and weaknesses.** List five realistic threats (phishing, ransomware, lost laptop, weak passwords, unpatched software) and the weakness that enables each.
3. **Rate and calculate.** For the file server, estimate a single loss expectancy and an annual rate of occurrence, then compute ALE = SLE x ARO. Example: SLE 40,000 and ARO 0.5 give an ALE of 20,000.
4. **Choose controls.** Pick four controls, classify each by type and function, and estimate the new ARO or SLE. Check that each control costs less than the loss it prevents.
5. **Identity.** Decide which accounts need MFA first and why.
6. **Tabletop.** Walk "ransomware found on the file server at 09:10" through preparation, detection and analysis, containment, eradication and recovery, and lessons learned. Record who does what at each step and what evidence you preserve.
7. **Write a one-page summary** for the manager: top three risks, top three actions, and the cost.

## Check your result

- Your numbers are consistent and your assumptions are written down.
- Each control maps to a named risk.
- The tabletop includes backups, communication and a retest or lessons-learned step.

## Clean up

Keep the risk table and the response plan as templates for future exercises.
