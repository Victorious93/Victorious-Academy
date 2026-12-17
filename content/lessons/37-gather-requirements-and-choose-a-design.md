---
{
  "id": 37,
  "title": "Gather requirements and choose a design",
  "level": 7,
  "visual": null,
  "references": [
    "S54",
    "S79",
    "S315",
    "S316",
    "S326",
    "S17"
  ],
  "quiz": [
    {
      "question": "Which is a measurable requirement?",
      "options": [
        "The lab client retrieves the known marker within a stated timeout",
        "Use the most fashionable protocol",
        "The network feels professional"
      ],
      "answer": 0,
      "explanation": "A defined action and passing condition make acceptance testable."
    },
    {
      "question": "What should a design comparison include?",
      "options": [
        "Only the number of components",
        "Maintenance and recovery cost",
        "Only product names"
      ],
      "answer": 1,
      "explanation": "Operational consequences help determine the simpler adequate design."
    },
    {
      "question": "Can a mandatory per-request cloud dependency meet fully offline operation?",
      "options": [
        "No",
        "Only with faster Wi-Fi",
        "Yes"
      ],
      "answer": 0,
      "explanation": "The requirements conflict unless the authentication or application design changes."
    },
    {
      "question": "In RFC 2119, what does SHOULD mean?",
      "options": [
        "Truly optional",
        "An absolute requirement",
        "Recommended, but valid reasons to differ may exist if the implications are weighed"
      ],
      "answer": 2,
      "explanation": "MUST is absolute and MAY is optional; SHOULD sits between them (reference S315)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many usable host addresses does a /26 IPv4 segment have?",
      "answer": [
        "62"
      ],
      "explanation": "A /26 has 64 addresses, minus the network and broadcast addresses."
    },
    {
      "question": "The plan check printed OVERLAP for user 10.10.0.0/24 and guest 10.10.0.128/25. Why is that a problem?",
      "options": [
        "The guest segment is too small",
        "Both segments contain the same addresses, so a router cannot tell them apart",
        "A /25 cannot be routed"
      ],
      "answer": 1,
      "explanation": "10.10.0.128/25 is the upper half of 10.10.0.0/24."
    },
    {
      "question": "The flat LAN scored 4.25 and the segmented design 3.95. Why was the flat LAN rejected?",
      "options": [
        "It failed the isolation requirement, which no score can offset",
        "Its score was rounded wrongly",
        "Flat networks are never allowed"
      ],
      "answer": 0,
      "explanation": "Requirements act as a gate; the weighted score compares only the designs that pass."
    },
    {
      "type": "multi",
      "question": "Which belong in an architecture decision record as Nygard describes it?",
      "options": [
        "The context",
        "The decision, written as \"We will ...\"",
        "The consequences",
        "A list of every meeting attendee"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Title, context, decision, status and consequences (reference S326)."
    },
    {
      "question": "According to RFC 8174, when do the RFC 2119 keywords carry their special meaning?",
      "options": [
        "In any case",
        "Only in documents with a number below 8174",
        "Only when written in capitals"
      ],
      "answer": 2,
      "explanation": "Lowercase \"must\" is ordinary English (reference S316)."
    }
  ]
}
---

## Learn

Turn vague wishes into measurable requirements. Compare alternatives. Document why a design fits the actual environment.

## Begin with outcomes and constraints

A design starts with users and tasks: which systems communicate, what data they carry, how quickly they must respond and what failures are tolerable. Record security boundaries, physical constraints, budget, existing skills and maintenance ownership. "Fast and secure" becomes useful only when translated into testable behavior.

Separate a requirement from a preference. An existing device may impose Ethernet-only connectivity, while a preference for a particular dashboard can be changed. Identify conflicts early: a fully offline service cannot depend on a mandatory cloud identity check for each request. A zero-downtime requirement cannot be met by one unprotected device and one untested maintenance path.

Compare at least two credible designs. A simple routed network with one managed switch may be more maintainable than an overlay fabric for a small lab. More components create more states, updates and recovery tasks. Choose complexity when it solves a demonstrated requirement, and state its operating cost.

Create an addressing plan, topology, flow matrix, inventory, management path, monitoring plan and recovery procedure. Define acceptance tests before implementation. Use a decision record with context, selected option, alternatives, consequences and a date. A future maintainer should be able to understand the reason without replaying every conversation.

## Write requirements someone can test

A requirement is useful when two people would agree on whether it passed. Each one needs a subject, an action, a measurable condition and a test. "Sensors can send readings" is a start. "Each sensor MUST deliver a reading to the service segment within 5 seconds, and the lab check `curl -m 5` from the sensor's address MUST return HTTP 200" is a requirement.

The capital words come from RFC 2119. MUST means an absolute requirement. SHOULD means there may be valid reasons to do otherwise, but the full implications have to be understood and weighed first. MAY means truly optional (reference S315). RFC 8174 adds that these words carry that special meaning only when they are written in capitals, so "the sensor must reconnect" in ordinary prose is just English (reference S316). Using the keywords on purpose makes your own design documents say how strict each line is, and it stops a nice-to-have from quietly becoming a blocker.

Write negative requirements too. "A sensor MUST NOT reach the management port" is as important as the flows you want, and it needs its own test that expects a failure.

## Check the plan before you build it

An addressing plan is a claim that every segment is large enough and that no two segments overlap. Both parts can be checked in a few lines of Python with the standard `ipaddress` module (reference S17). A /26 holds 64 addresses, 62 of them usable for hosts once the network and broadcast addresses are set aside; a /28 holds 14 usable and a /29 holds 6. The lab below checks a plan in which someone put the guest segment inside the user segment by mistake.

## Compare designs without hiding a failed requirement

A weighted score is a fair way to compare designs on things that trade off, such as maintenance effort against cost. It is a poor way to handle a requirement that a design fails outright. If a flat LAN scores well on cost and simplicity, those points can outweigh a failed isolation requirement in the total, and the arithmetic then recommends a design that does not meet the brief. Apply requirements as a gate first, and score only the designs that pass.

## Record the decision

Michael Nygard's architecture decision record is a short document with a title, the context, the decision written as "We will ...", a status and the consequences (reference S326). Its status is proposed, accepted, deprecated or superseded. When a later decision replaces it, you keep the old record and mark it superseded, so the history of why the network looks the way it does stays readable. A decision record belongs next to the configuration it explains, in the same version control.

## Worked example

The project needs a PC service, three phone workers and two IoT sensors. Requirements include private access, per-device permissions, temporary disconnection tolerance and local operation without internet. A central coordinator with authenticated worker connections may fit better than exposing every worker directly. The network design must still handle discovery, stable naming, routing and revocation.

Written with the RFC 2119 keywords, three of those requirements become: "Each worker MUST authenticate to the coordinator with its own credential." "A worker that loses its connection SHOULD resume its queued job within 60 seconds of reconnecting." "The service MUST answer known-content checks with the internet uplink unplugged." Each line names its own test, and the SHOULD tells the reader that a longer resume time is allowed when it is explained.


## Lab: check a plan and a decision

These two programs use only Python's standard library and need no root access. The first checks segment sizes and overlaps:

```python
import ipaddress

plan = {  # segment: (prefix, hosts it must hold)
    "user": ("10.10.0.0/24", 50),
    "service": ("10.20.0.0/28", 10),
    "iot": ("10.30.0.0/26", 20),
    "management": ("10.99.0.0/29", 4),
    "guest": ("10.10.0.128/25", 30),
}
nets = {name: ipaddress.ip_network(p) for name, (p, _) in plan.items()}
for name, (prefix, need) in plan.items():
    usable = nets[name].num_addresses - 2
    print(f"{name:10} {prefix:15} usable {usable:3}  needs {need:3}  {'ok' if usable >= need else 'TOO SMALL'}")
names = list(nets)
for i, a in enumerate(names):
    for b in names[i + 1:]:
        if nets[a].overlaps(nets[b]):
            print(f"OVERLAP: {a} {nets[a]} and {b} {nets[b]}")
```

Its output, as run for the course with Python 3.13:

```text
user       10.10.0.0/24    usable 254  needs  50  ok
service    10.20.0.0/28    usable  14  needs  10  ok
iot        10.30.0.0/26    usable  62  needs  20  ok
management 10.99.0.0/29    usable   6  needs   4  ok
guest      10.10.0.128/25  usable 126  needs  30  ok
OVERLAP: user 10.10.0.0/24 and guest 10.10.0.128/25
```

Every segment is large enough, and the plan is still wrong: 10.10.0.128/25 is the upper half of 10.10.0.0/24, so a guest device and a user device could be given the same address and the router could not tell their segments apart. Moving the guest segment to 10.40.0.0/25 fixes it.

The second program applies the isolation requirement as a gate before it trusts the weighted score:

```python
weights = {"meets requirements": 0.25, "recoverable with our equipment": 0.25,
           "maintenance effort": 0.3, "cost": 0.2}
designs = {
    "flat LAN": {"meets requirements": 2, "recoverable with our equipment": 5,
                 "maintenance effort": 5, "cost": 5},
    "segmented routed": {"meets requirements": 5, "recoverable with our equipment": 4,
                         "maintenance effort": 3, "cost": 4},
}
must_pass = {"flat LAN": False, "segmented routed": True}  # sensor cannot reach the admin port
for name, scores in designs.items():
    total = sum(weights[c] * s for c, s in scores.items())
    gate = "passes" if must_pass[name] else "FAILS"
    print(f"{name:17} weighted score {total:.2f} of 5, isolation test {gate}")
    if not must_pass[name]:
        print("  rejected: a failed requirement is not offset by a high score")
```

Its output, as run for the course with Python 3.13:

```text
flat LAN          weighted score 4.25 of 5, isolation test FAILS
  rejected: a failed requirement is not offset by a high score
segmented routed  weighted score 3.95 of 5, isolation test passes
```

The flat LAN has the higher total, 0.5 + 1.25 + 1.5 + 1.0 = 4.25 against 1.25 + 1.0 + 0.9 + 0.8 = 3.95, and it is still rejected, because the sensor could reach the admin port.

## Practice

Write five requirements for your own lab, each with a passing test. Compare a flat LAN and a segmented routed design. Identify what segmentation improves and what maintenance it adds. Select a design and explain how a learner could recover it with the equipment actually available.

Then change one of your requirements from SHOULD to MUST and write down what the change costs. Finally, write a decision record for your choice, with a status of accepted.


## Common mistake

Choosing a fashionable technology before identifying the problem can force requirements to fit the tool. Keep the service goal visible throughout the design.

## Evidence to keep

A one-page requirements sheet and a decision record. Reading: S54, S79. Further reading: S315, S316, S326.
