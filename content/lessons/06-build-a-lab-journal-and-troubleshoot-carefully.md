---
{
  "id": 6,
  "title": "Build a lab journal and troubleshoot carefully",
  "level": 1,
  "format": "cards",
  "hook": "Separate observations from guesses, run read-only baselines, and make every change reversible.",
  "evidence": "desk-checked",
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

## Stop guessing: work like an investigator

**You'll learn** to separate observations from cause claims, pick a troubleshooting strategy, and plan changes with real rollbacks.

## Try it: observation or guess?

::: {.vblock data-type="predict" data-id="l6-c2"}
**Predict:** A practice client cannot load a web page. Which line belongs in the **Observation** section of your journal?

- DNS is definitely broken
- curl returned HTTP 000 (timed out after 5 s) while ping to 10.10.0.1 succeeded
- Someone misconfigured the firewall

```json
{"answer":1,"why":"An observation records what a specific command actually showed, without jumping to a cause claim."}
```
:::

## Symptoms, signals, and strategies

Begin with the user-visible **symptom** and scope—action, location, and comparison—not "networking is broken." Record a baseline (time, command, viewpoint, and privileges) before changing anything.

The Google SRE book monitors four signals—**latency, traffic, errors, and saturation**—and separates symptoms (what users see) from causes (why it happened). Pick one strategy on purpose instead of jumping around.

::: {.vblock data-type="compare" data-id="l6-c3"}
- **Bottom-up:** physical link → address → route → DNS → app.
- **Top-down:** application → transport → network → link.
- **Divide and conquer:** test the middle (such as the gateway) and branch up or down.

```json
{"items":[{"name":"Bottom-up","summary":"Start at link state and climb through addressing, routing, DNS, and the service.","specs":{"Strength":"Thorough and methodical","Risk":"Slower if the app itself crashed"},"bestFor":"Unfamiliar faults with few clues"},{"name":"Top-down","summary":"Test the application first and move down only when a layer fails.","specs":{"Strength":"Fast when the service is suspect","Risk":"Misses quiet lower-layer errors at first"},"bestFor":"App or config changes that just broke"},{"name":"Divide & conquer","summary":"Test a midpoint—like the default gateway—then cut the search space in half.","specs":{"Strength":"Quickly isolates LAN vs upstream","Risk":"Needs a clear midpoint test"},"bestFor":"Multi-hop paths and routed labs"}]}
```
:::

::: {.vblock data-type="microcheck" data-id="l6-c3q"}
Select the four signals that the Google SRE book recommends monitoring.

- Latency
- Traffic
- Errors
- Saturation
- Cable color

```json
{"type":"multi","answer":[0,1,2,3],"explanation":"The four golden signals are latency, traffic, errors, and saturation."}
```
:::

## Narrow the cause with small tests

Use the smallest read-only test that separates plausible causes. If a numeric IP request works while a named request fails, investigate DNS, certificate naming, and virtual hosting—do not assume the whole network is healthy.

If a service answers locally on the server but fails remotely, check its bind address, forwarding, firewall policy, and return route.

**Takeaway:** A test that every hypothesis would pass teaches you nothing.

## Six safe read-only baseline commands

Step through these read-only checks on a practice host and record `--version` for tools you rely on, since behavior varies across versions.

::: {.vblock data-type="steps" data-id="l6-c4"}
1. `ip -br addr` — interface states and addresses.
2. `ip route` — routing table and default route.
3. `resolvectl status` — systemd-resolved DNS settings.
4. `getent hosts <name>` — system name lookup.
5. `ping -c 3 <addr>` — three ICMP echo probes.
6. `curl -sS --max-time 5 -o /dev/null -w "%{http_code}\n" <url>` — HTTP status only.

```json
{"steps":[{"title":"1. Interfaces & IPs","detail":"List every interface's state and assigned addresses without changing anything.","check":"ip -br addr"},{"title":"2. Routes","detail":"Verify the local subnet route and default gateway.","check":"ip route"},{"title":"3. Resolver config","detail":"Check which DNS servers systemd-resolved is using.","check":"resolvectl status"},{"title":"4. Name lookup","detail":"Test hostname resolution the same way ordinary programs do.","check":"getent hosts example.test"},{"title":"5. Reachability","detail":"Send three echo probes to the gateway or target IP.","check":"ping -c 3 10.10.0.1"},{"title":"6. HTTP status","detail":"Print just the HTTP status code with a 5-second timeout.","check":"curl -sS --max-time 5 -o /dev/null -w '%{http_code}' http://10.20.0.10/"}]}
```
:::

## Falsifiable hypotheses and safe rollbacks

Write a **falsifiable hypothesis**: *"If X is the cause, test Y will show Z."* Change **one variable at a time**, repeat the exact same test, and keep a recovery console when changing remote access.

A **rollback** is a specific operation that restores known state—not a vague promise to undo it. On Ubuntu, `netplan try` applies a new config and **automatically restores** the previous one after a timeout unless you confirm it.

::: {.vblock data-type="microcheck" data-id="l6-c5q"}
What does `netplan try` do if you do not confirm the new configuration before the timer expires?

- Keeps the new configuration permanently
- Automatically restores the previous configuration
- Reboots the server into recovery mode

```json
{"answer":1,"explanation":"netplan try provides a built-in rollback: if you lose access and cannot confirm, it restores the previous configuration automatically."}
```
:::

## Lab: test a hypothesis & start your journal

**No hardware needed.** Complete **Lab 01** (needs no privileged access), write one observation that stays true even if your favored cause is wrong, and check off every heading in your lab journal.

::: {.vblock data-type="fault-finder" data-id="l6-c6"}
Hypothesis: the practice router is not forwarding. Client pings its gateway (10.10.0.1) fine, but the server (10.20.0.10) sees zero forwarded requests.

- The client's local cable is unplugged
- Forwarding (or a route/filter) on the router blocks traffic between subnets
- The client's loopback interface is down

```json
{"symptom":"Client reaches local gateway 10.10.0.1, but server 10.20.0.10 receives no forwarded packets.","faults":["The client's local cable is unplugged","Forwarding (or a route/filter) on the router blocks traffic between subnets","The client's loopback interface is down"],"answer":1,"fix":"Enable forwarding inside the router namespace, re-run the exact HTTP check, and inspect routes or filters if it still fails."}
```
:::

::: {.vblock data-type="checklist" data-id="l6-c6b"}
- Goal, topology, and tool versions recorded
- Read-only baseline commands and exact outputs saved
- Falsifiable hypothesis and prediction written before changing anything
- One-variable change, success condition, and concrete rollback logged
- Level 1 gate ready: local-only path, byte-to-bit math, gateway roles, reversible test
:::

## Common mistake → Quick fix

**Mistake:** Pasting a cropped screenshot without the command, target, or steps that produced it.

**Quick fix:** Log the exact practice target, command, output, and viewpoint so someone else can repeat your test—and strip any secrets first.

## Level 1 gate & cheat sheet

Before moving to Level 2, explain a local-only conversation, calculate a byte-to-bit conversion, identify a gateway's roles, and describe a reversible diagnostic test. Keep your diagram and journal as portfolio evidence.

::: {.vblock data-type="cheatsheet" data-id="l6-c8"}
- **Observation ≠ cause:** record what the command returned first.
- **Four SRE signals:** latency, traffic, errors, saturation.
- **One variable at a time** + **falsifiable prediction** ("If X, then test Y shows Z").
- **Rollback:** a specific restore step (e.g., `netplan try` auto-reverts if unconfirmed).
- **Level 1 gate:** local-only path, byte-to-bit math, gateway roles, reversible test.
:::
