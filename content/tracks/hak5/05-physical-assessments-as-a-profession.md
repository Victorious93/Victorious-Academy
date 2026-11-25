---
{
  "id": 5,
  "title": "Physical assessments as a profession",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why carry an authorisation letter during a physical test?",
      "options": [
        "To get a discount",
        "To improve Wi-Fi",
        "To prove permission if challenged by staff or police"
      ],
      "answer": 2,
      "explanation": "It protects testers from being treated as intruders."
    },
    {
      "question": "Who should sign off on a physical assessment?",
      "options": [
        "A person with real authority over the premises",
        "Any employee",
        "Nobody"
      ],
      "answer": 0,
      "explanation": "Authorisation must come from someone entitled to give it."
    },
    {
      "question": "What must be done with every placed device at the end of an engagement?",
      "options": [
        "Leave it as a test",
        "Recover it and record that it was removed",
        "Sell it"
      ],
      "answer": 1,
      "explanation": "Leftover devices are a real risk to the client."
    },
    {
      "question": "What should a good report focus on?",
      "options": [
        "Blaming staff",
        "Screenshots only",
        "Control failures and how to fix them"
      ],
      "answer": 2,
      "explanation": "The aim is to improve security."
    },
    {
      "question": "What happens after remediation?",
      "options": [
        "Retest to confirm the fix",
        "Nothing",
        "Delete the report"
      ],
      "answer": 0,
      "explanation": "Retesting closes the loop."
    }
  ]
}
---

## In plain words

A professional physical test is a fire drill that the building owner paid for. Everything is agreed beforehand, written down, safe for people, and aimed at making the building better.

## Learn

Professional physical and hardware assessments, where authorised testers try to gain access to buildings or plug devices into systems, are among the highest-risk engagements in security. Handled badly, they can lead to arrests, injury or lawsuits. Handled well, they show a client exactly where their physical security fails. The practice rests on five things.

**Contract and scope.** A signed agreement names who may authorise the test (an executive with real authority), the locations and dates, permitted techniques (and explicit exclusions), and escalation contacts available 24 hours. Testers carry an **authorisation letter** with contact numbers, often called a "get out of jail free" letter, because guards or police may respond. Without it, you can be detained.

**Rules of engagement and safety.** No danger to people, no damage, no theft of real data beyond proof, stop immediately if a real incident or an unplanned risk appears. Plan for rehearsed, honest, non-coercive tests; staff are not the enemy, and the goal is process improvement, not shaming individuals.

**Technique selection.** Use the least invasive method that answers the question, such as whether a staffer reports an unknown USB cable or whether a network port in a meeting room is live and unfiltered. Document every device you place and recover each one at the end of the engagement. Keep a log with timestamps and photographs.

**Evidence and handling.** Store data encrypted, collect the minimum, and delete according to the contract. Report **findings**, not blame: what the control failure was, what it enabled, and how to fix it (visitor policy, badge controls, port security, device allow-lists, training).

**Debrief and retest.** Present results in plain language, rank fixes by effect and cost, and retest after remediation. Compare with the defender checklist from the previous lesson, since a report that does not help the client improve has failed.

## Worked example

Scope: test whether an unattended meeting-room network port allows access to the corporate network. Rules: no access to systems beyond proving the port gives a DHCP lease on a VLAN that should be guest-only, then stop. Finding: the port is on the corporate VLAN with no 802.1X. Fix: disable unused ports, apply NAC, and place meeting rooms on a guest VLAN. Retest in 30 days.

## Practice

1. Draft the first page of a rules-of-engagement document for a hypothetical office test.
2. Write what you would say to a guard who stops you mid-test.
3. Convert one defender control from the previous lesson into a testable assessment question.

## Common mistake

Treating the engagement as a game of "gotcha". Success is a measurably safer organisation, not a trophy photograph.
