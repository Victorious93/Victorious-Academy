---
{
  "id": 6,
  "title": "Build a lab journal and troubleshoot carefully",
  "level": 1,
  "visual": null,
  "references": [
    "S09",
    "S10"
  ],
  "quiz": [
    {
      "question": "Which is an observation rather than a cause claim?",
      "options": [
        "DNS is always unreliable",
        "The request timed out after three seconds",
        "The router is definitely defective"
      ],
      "answer": 1,
      "explanation": "A timeout is directly observed; attributing it to one component requires more evidence."
    },
    {
      "question": "What makes a rollback useful?",
      "options": [
        "A promise to remember later",
        "A specific restoration action and known state",
        "Changing several unrelated settings"
      ],
      "answer": 1,
      "explanation": "Recovery should be concrete and tested against a known baseline."
    },
    {
      "question": "Why change one variable at a time?",
      "options": [
        "Because two interfaces cannot work together",
        "To connect a result to the tested change",
        "To make the command history longer"
      ],
      "answer": 1,
      "explanation": "Controlled changes make competing explanations easier to distinguish."
    },
    {
      "question": "Which are the four signals that the Google SRE book recommends monitoring?",
      "options": [
        "Latency, traffic, errors and saturation",
        "CPU, memory, disk and network",
        "Uptime, cost, users and tickets"
      ],
      "answer": 0,
      "explanation": "The four golden signals are latency, traffic, errors and saturation. They describe what users experience and how close the system is to its limits."
    },
    {
      "question": "What does `netplan try` do if you do not confirm the new configuration?",
      "options": [
        "It makes the change permanent",
        "It restores the previous configuration after a timeout",
        "It reboots the machine"
      ],
      "answer": 1,
      "explanation": "netplan try is a built-in rollback: the new configuration is applied temporarily and reverted unless you accept it in time."
    },
    {
      "question": "Which is the best-formed hypothesis?",
      "options": [
        "The network is acting strangely",
        "Something probably changed overnight",
        "If the gateway is unreachable, a ping to the gateway will fail while a ping to loopback succeeds"
      ],
      "answer": 2,
      "explanation": "A good hypothesis predicts a specific, checkable result and could be proved wrong by it."
    }
  ]
}
---

## Learn

Separate an observation from an explanation. Use repeatable tests. Plan a reversible change with a success condition.

## Work like an investigator

Begin with the user-visible symptom and its scope. "Networking is broken" is not a useful test case. "The practice client times out when fetching the practice web page, while a local console request succeeds" names an action, location and comparison. Ask when it last worked, what changed and which users or paths are affected.

Record a baseline before changing anything. Useful baseline items include interface state, addresses, routes, resolver configuration, a local service test and a remote service test. Keep time, command and viewpoint. If a tool needs privileges, record that too. Different privileges can change what a tool sees.

Use the smallest test that distinguishes plausible causes. If a numeric IP request works but a named request fails, investigate name resolution, certificate naming and name-based virtual hosting; do not immediately conclude that the entire network is healthy. If the service works locally but not remotely, check bind address, forwarding, policy and the return path.

Change one variable, repeat the same test and compare the result. A change record should contain purpose, pre-check, action, expected result, failure signal and rollback. A rollback is a specific operation that restores known state, not a vague promise to "undo it." Keep a console or other recovery route when changing management access.

## Choose a strategy

Three strategies cover most faults. Working bottom up starts at the physical link and moves toward the application: link state, address, route, name resolution, service. It is thorough and works well when you know little about the fault. Working top down starts at the application and moves down when a test fails, which is quick when the application is the likely suspect. Divide and conquer starts in the middle, for example by testing the gateway, and moves up or down depending on the result. Pick one on purpose rather than jumping between them, and write down which one you chose.

## Read-only tests to start with

These commands change nothing and are safe on a practice host. `ip -br addr` lists interfaces with their state and addresses. `ip route` shows the routing table, including the default route. `resolvectl status` shows the resolver settings on systems that use systemd-resolved. `getent hosts` followed by a name tests name resolution the way most programs perform it. `ping -c 3` followed by an address sends three echo requests. `curl -sS --max-time 5 -o /dev/null -w "%{http_code}\n"` followed by a URL prints only the HTTP status code and gives up after five seconds. Record the version of each tool with its `--version` flag, because behavior differs between versions.

## Monitor symptoms, then find causes

The Google Site Reliability Engineering book recommends watching four signals for any service: latency, traffic, errors and saturation. Latency is how long requests take, traffic is how much demand there is, errors are the requests that fail and saturation is how full the most constrained resource is. The same book distinguishes the symptom, which is what the user sees, from the cause, which is why it happened. Start from the symptom and measure it, then narrow toward a cause with tests that can fail.

## Write a hypothesis you can falsify

A useful hypothesis has the form: if this is the cause, then this specific test will show this specific result. "The gateway is unreachable" becomes "if the gateway is unreachable, a ping to the gateway will fail while a ping to the loopback address succeeds." If the prediction fails, the hypothesis is wrong, which is progress. A test that every hypothesis would pass teaches you nothing.

## Safe changes and rollback

Before changing configuration on a remote or production system, make sure you have a way back in. Netplan, the network configuration tool on many Ubuntu systems, provides `netplan try`: it applies the new configuration and restores the previous one automatically after a timeout unless you confirm it. That is a built-in rollback and exactly the kind of mechanism to prefer. A change record then needs only a few lines: why, what you will change, what you expect, how you will know it failed and how you will undo it.

## Worked example

Hypothesis: the practice router is not forwarding. Prediction: the client can reach its local gateway, but the server sees no forwarded request. Observation: those exact tests match. Change: enable forwarding inside the router namespace. Success condition: a client HTTP request returns the known marker. Alternative explanations still include filtering or a missing route; inspect those if the change does not produce the predicted result.

## Practice

Create journal headings: goal, topology, versions, prediction, command, observation, inference, change, rollback and conclusion. Complete Lab 01, which needs no privileged network access. Write one observation that is true even if your favored explanation is wrong.

Use this template for your journal, and copy it for every lab:

```text
Goal:
Topology and versions:
Baseline (commands and results):
Hypothesis and prediction:
Test (exact command):
Observation:
Inference:
Change and rollback:
Result and conclusion:
```

Fill it in for a harmless problem, such as a practice client that cannot resolve a name. Show it to someone else and ask whether they could repeat your steps exactly.

## Common mistake

Copying a screenshot without context does not make the experiment reproducible. Include the exact practice target and the steps that led to the screenshot, while removing secrets.

## Level 1 gate

Explain a local-only conversation, calculate a byte-to-bit conversion, identify a gateway's roles and describe a reversible diagnostic test. Keep the diagram and journal as your first portfolio evidence. Reading: S09, S10.
