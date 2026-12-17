---
{
  "id": 66,
  "title": "Shark Jack Cable and Display workflows",
  "level": 11,
  "visual": null,
  "references": [
    "S129",
    "S130",
    "S131",
    "S355",
    "S356",
    "S357",
    "S358"
  ],
  "quiz": [
    {
      "question": "Are Shark Jack Cable and Display identical in power and feedback?",
      "options": [
        "Yes",
        "Only their names differ",
        "No"
      ],
      "answer": 2,
      "explanation": "The official comparison describes distinct power and interaction arrangements."
    },
    {
      "question": "What is the intended scan scope here?",
      "options": [
        "Every nearby network",
        "Any public IP that replies",
        "One owned lab server and two stated ports"
      ],
      "answer": 2,
      "explanation": "A bounded question produces reviewable evidence and avoids accidental scope expansion."
    },
    {
      "question": "Does a display summary replace the result file for detailed evidence?",
      "options": [
        "Only if the font is large",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Preserve the underlying observation and context when investigating behavior."
    },
    {
      "question": "What address does a Shark Jack take in arming mode?",
      "options": [
        "172.16.42.1",
        "172.16.24.1",
        "192.168.1.1"
      ],
      "answer": 1,
      "explanation": "Arming mode uses the static address 172.16.24.1 with an SSH server (reference S355)."
    },
    {
      "question": "Which NETMODE hands an address to the single computer cabled to the Shark Jack?",
      "options": [
        "DHCP_CLIENT",
        "TRANSPARENT",
        "DHCP_SERVER"
      ],
      "answer": 2,
      "explanation": "DHCP_SERVER offers an address in 172.16.24.0/24 (reference S357)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "The Shark Jack draws USB 5 V at 0.5 A. How many watts is that?",
      "answer": [
        "2.5"
      ],
      "explanation": "5 x 0.5 = 2.5 W, as the specification page states (reference S358)."
    },
    {
      "question": "Where do Shark Jack payloads keep their results?",
      "options": [
        "/root/loot/",
        "/payloads/switch1",
        "/tmp/bt_observation"
      ],
      "answer": 0,
      "explanation": "The default settings page gives /root/loot/ (reference S356)."
    },
    {
      "type": "multi",
      "question": "What did the worked loopback run verify?",
      "options": [
        "The scope check refuses an unlisted address",
        "The open and closed ports are told apart",
        "The result file holds every probe",
        "A Shark Jack's Ethernet port works"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "A software run checks the logic, not the hardware."
    },
    {
      "question": "Which variant has no battery?",
      "options": [
        "Shark Jack Display",
        "Shark Jack",
        "Shark Jack Cable"
      ],
      "answer": 2,
      "explanation": "The comparison lists the Cable as USB-C only (reference S129)."
    }
  ]
}
---

## Learn

Compare power and feedback differences. Plan an explicit single-host Ethernet inventory. Interpret absence of results without inventing a cause.

## Portable does not mean scope-free

Shark Jack, Shark Jack Cable and Shark Jack Display are distinct variants. The reviewed official comparison describes differences in battery or cable power, feedback and arming interfaces. Use the exact model's instructions for management and payload deployment. Do not assume an older LED-only guide describes the Display interface.

The networking principles remain familiar: physical link, address configuration, route, target and result storage. A device can power on yet fail DHCP. A successful lease can coexist with a blocked target port. A display message summarizes device logic; preserve the actual result file when you need evidence.

For the course, use a dedicated Ethernet practice segment with one known server. Prepare a small reviewed payload or built-in workflow that tests only the named server and ports 8080 and 8081. Do not use a broad discovery payload on a normal household or work network. Review network mode, output path and the exact scan command before deploying.

## Worked plan

The expected server is 10.20.0.10 only within a real isolated lab configured with that address. The intended result is a comparison of the known listening practice port and an unused port. The payload's acceptance conditions include bounded execution, a result file and a clean return to the documented management state. If the physical tool is on another segment, this address is not automatically reachable; design its attachment first.

## Modes, paths and power, from the documentation

Besides off and charging, the Shark Jack has two working modes (reference S355). In **arming mode** it takes the static address 172.16.24.1 and starts an SSH server, so a computer on 172.16.24.0/24, for example at 172.16.24.2, can manage it. In **attack mode** it runs the `payload.sh` or `payload.txt` script in `/root/payload`. Payloads keep their results in `/root/loot/` (reference S356). The default settings page also publishes a default login; change it in arming mode before the device is used on any network.

`NETMODE` decides how the device gets an address on the network it is plugged into (reference S357):

- `DHCP_CLIENT` asks the network's DHCP server for an address.
- `DHCP_SERVER` hands out an address in 172.16.24.0/24 to the single computer cabled to it.
- `TRANSPARENT` neither asks for nor offers an address.

For the course lab, `DHCP_CLIENT` on the practice segment, or a reviewed static configuration, fits the plan. A payload that switches to `DHCP_SERVER` changes the exercise: the device then acts as an address server to whatever it is cabled to.

Power differs by variant, and it limits how long a payload can run. The specification page gives both the Shark Jack and the Cable a 2.5 W draw from USB 5 V 0.5 A, and a 50 mAh LiPo battery for the Shark Jack (reference S358). The Display's comparison lists a 110 mAh battery with a runtime of 30 minutes or more, the Shark Jack 10 to 15 minutes, and the Cable no battery at all (reference S129). Plan the payload's stop condition inside the shortest runtime of the unit you own.

## Worked example

Run the software version first, as the practice section asks. This program stands in for the bounded payload on loopback: one target, two ports, a written scope, and a result file in a `loot` folder. The lab's 10.20.0.10 with ports 8080 and 8081 becomes 127.0.0.1 with two ports the operating system chooses, so the program runs anywhere without clashing with another service.

```python
import socket
from pathlib import Path

# Software stand-in on loopback: the lab's 10.20.0.10 with ports 8080 and 8081 becomes 127.0.0.1 with two
# ports the operating system picks, one listening and one known to be unused.
listener = socket.socket(); listener.bind(('127.0.0.1', 0)); listener.listen()
spare = socket.socket(); spare.bind(('127.0.0.1', 0)); unused = spare.getsockname()[1]; spare.close()
TARGET, PORTS = '127.0.0.1', {'practice': listener.getsockname()[1], 'unused': unused}

def in_scope(host, port):
    return host == TARGET and port in PORTS.values()

def probe(host, port):
    if not in_scope(host, port):
        return 'refused: outside the written scope'
    try:
        with socket.create_connection((host, port), timeout=2):
            return 'open'
    except ConnectionRefusedError:
        return 'closed'
    except OSError:
        return 'no answer'

results = [(role, probe(TARGET, port)) for role, port in PORTS.items()]
results.append(('neighbour', probe('127.0.0.2', PORTS['practice'])))
Path('loot').mkdir(exist_ok=True)
Path('loot', 'result.txt').write_text(''.join(f'{role} {state}\n' for role, state in results))
listener.close()

for role, state in results:
    print(f'{role}: {state}')
print('result file lines:', len(Path('loot', 'result.txt').read_text().splitlines()))
```

It printed:

```text
practice: open
unused: closed
neighbour: refused: outside the written scope
result file lines: 3
```

The listening port reads open and the unused port reads closed, which is the comparison the plan asks for. The third probe shows the scope working: an address that was not written into the plan is refused before any connection is tried. The result file keeps all three lines, so the evidence is the file, not a summary on a screen. This run verifies the logic only; it says nothing about a Shark Jack's battery, Ethernet port or firmware.

## Practice

Create a model-specific deployment sheet: power, arming method, link role, address source, one target, short port list, output location, stop condition and cleanup. Run the equivalent Nmap exercise in software first. Then compare physical evidence if you own the device, without claiming the software run verified its battery, Ethernet PHY or interface.

Add the documented values to the sheet: the arming address and the host address you used, the payload path, the loot path, the `NETMODE` the payload sets, and the runtime limit of your variant.

## Common mistake

A display or LED showing that a payload finished does not show that it reached the right target. Read the result file, and compare it with the scope written in the deployment sheet.

## Level 11 gate

Identify each device's role, review a visible HID payload and plan one bounded Ethernet workflow. Record the exact generations and leave unavailable physical checks pending. Reading: S129, S130, S131.
