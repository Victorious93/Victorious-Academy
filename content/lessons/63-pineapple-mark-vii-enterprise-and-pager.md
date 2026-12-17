---
{
  "id": 63,
  "title": "Pineapple Mark VII Enterprise and Pager",
  "level": 11,
  "visual": null,
  "references": [
    "S121",
    "S122",
    "S123",
    "S119",
    "S363"
  ],
  "quiz": [
    {
      "question": "What should precede using a downloaded Pineapple payload?",
      "options": [
        "Trusting the title alone",
        "Enabling every feature",
        "Source and compatibility review"
      ],
      "answer": 2,
      "explanation": "Scripts are part of a software supply chain with model-specific effects."
    },
    {
      "question": "Must management and assessment traffic be understood separately?",
      "options": [
        "Yes",
        "No",
        "Only when the battery is low"
      ],
      "answer": 0,
      "explanation": "Different interfaces and routes can cross different trust boundaries."
    },
    {
      "question": "Does an old menu path necessarily exist on Pager?",
      "options": [
        "Yes",
        "Only with the same SSID",
        "No"
      ],
      "answer": 2,
      "explanation": "Generation-specific UI and firmware behavior require matching documentation."
    },
    {
      "question": "What does the Mark VII need to work on 5 GHz?",
      "options": [
        "Nothing; it is dual-band",
        "The MK7AC module",
        "A firmware setting only"
      ],
      "answer": 1,
      "explanation": "Its page lists 2.4 GHz b/g/n, with 5 GHz/ac through the add-on MK7AC adapter (reference S121)."
    },
    {
      "question": "Which current Pineapple lists 6 GHz among its bands?",
      "options": [
        "Pager",
        "Mark VII",
        "Enterprise"
      ],
      "answer": 0,
      "explanation": "The Pager page lists 2.4, 5 and 6 GHz (reference S123)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many radios does the Enterprise page list?",
      "answer": [
        "5"
      ],
      "explanation": "Radio0/1 and Radio2/3/4, all 2.4 and 5 GHz (reference S122)."
    },
    {
      "question": "What should fill a comparison cell the official page does not cover?",
      "options": [
        "The value from the closest older model",
        "The word unknown, until the model's own documentation answers it",
        "A typical value from a forum"
      ],
      "answer": 1,
      "explanation": "A guessed cell looks just like a checked one later."
    },
    {
      "type": "multi",
      "question": "Which statements match the product pages read for this edition?",
      "options": [
        "The Enterprise runs on built-in AC power",
        "The Pager has a battery",
        "The Mark VII page gives its web interface address",
        "The Pager page says Cloud C2 support is not planned"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The Mark VII page describes a web interface but gives no address."
    },
    {
      "question": "What is a role-based radio?",
      "options": [
        "A radio that changes band at random",
        "A radio assigned to one job, such as management or monitoring",
        "A radio used only for Bluetooth"
      ],
      "answer": 1,
      "explanation": "Knowing each radio's job tells you which one the observation uses."
    }
  ]
}
---

## Learn

Compare generations by documented capabilities. Separate management and assessment traffic. Use a repeatable observation and cleanup workflow.

## Similar family different execution environments

Mark VII, Enterprise and Pager appear in the reviewed official catalog. Their interfaces, radios, form factors and software workflows differ. A current product name is not a guarantee that an old module or script runs unchanged. Consult the model's own documentation and record the installed firmware before applying instructions.

First establish a reliable management connection and change initial credentials through the supported workflow. Inspect network interfaces and routes. Determine which interface carries management, which connects upstream if any and which is used for the bounded wireless exercise. A route created for upstream access can also change what the appliance can reach.

Use a dedicated practice AP and explicitly limited test scope. Collect its advertised configuration and compare it with the network plan. Avoid treating nearby devices as practice targets merely because they are visible. A passive observation can still collect identifying metadata, so keep only the evidence required for your own lab.

Payload and module systems are software supply chains. Read scripts, review network modes and destinations, and inspect where output is stored. Community availability is not a validation of quality or compatibility. Store a reviewed copy and its version or hash with the lab rather than relying on a moving download link.

## Worked comparison

Your learning goal is to confirm that the test AP advertises the expected channel and security configuration. TETRA, Mark VII and Pager can require different navigation and radio setup to reach that goal. The acceptance evidence is the same kind of observation, but the device-specific steps must come from the matching manual.

## What the official pages say, and what they leave out

The three current Pineapples are built for different jobs, and their own pages show it (references S121, S122, S123).

| Model | Bands | Radios | Power | Management named on the page |
| --- | --- | --- | --- | --- |
| Mark VII | 2.4 GHz; 5 GHz only with the MK7AC module | Three role-based radios | USB-C | Web interface |
| Enterprise | 2.4 and 5 GHz on all five radios | Five | 100 to 240 V AC, built in | Web interface, SSH, Cloud C2 |
| Pager | 2.4, 5 and 6 GHz | Dual-PHY primary and a secondary radio | USB-C 5 V 2 A, 2000 mAh battery | Virtual Pager web interface, SSH |

Each row is a summary of a product page read for this edition, not a full specification. The Mark VII page describes a web-based interface but gives no address for it. The Enterprise is a 1U metal unit with two gigabit Ethernet ports. The Pager has a 2.4-inch screen and runs DuckyScript and Bash payloads on a Linux base, and its page says Cloud C2 support is not planned. None of these pages gives a firmware recovery procedure; that comes from each model's own documentation tree (reference S363).

A **role-based radio** is one assigned to a single job, such as management, client mode or monitoring. Before an exercise, write down which radio does which job on your unit. The same goal, here confirming a practice AP's channel and security, needs different steps on each model, and a missing module or band can make it impossible.

## Worked example

This program holds the table above as data, prints it, and refuses to guess. It also answers one planning question: which model can reach a 5 GHz practice AP?

```python
# Cells come only from the official pages read for this edition; None means the page did not say.
MODELS = {
    'TETRA':      {'bands': {'2.4', '5'}, 'needs': None, 'power': '12 V 2 A DC',
                   'setup address': '172.16.42.1:1471'},
    'Mark VII':   {'bands': {'2.4'}, 'needs': {'5': 'MK7AC module'}, 'power': 'USB-C',
                   'setup address': None},
    'Enterprise': {'bands': {'2.4', '5'}, 'needs': None, 'power': '100-240 V AC',
                   'setup address': None},
    'Pager':      {'bands': {'2.4', '5', '6'}, 'needs': None, 'power': 'USB-C 5 V 2 A, battery',
                   'setup address': None},
}

def cell(v):
    if v is None:
        return 'unknown'
    if isinstance(v, set):
        return '/'.join(sorted(v, key=float)) + ' GHz'
    return v

fields = ['bands', 'power', 'setup address']
print(' | '.join(['model'] + fields))
unknown = 0
for name, m in MODELS.items():
    unknown += sum(m[f] is None for f in fields)
    print(' | '.join([name] + [cell(m[f]) for f in fields]))
print(f'{unknown} cells left unknown, not guessed')

goal = '5'
for name, m in MODELS.items():
    if goal in m['bands']:
        print(f'{name}: can reach the 5 GHz practice AP')
    elif m['needs'] and goal in m['needs']:
        print(f"{name}: only with the {m['needs'][goal]}")
```

It printed:

```text
model | bands | power | setup address
TETRA | 2.4/5 GHz | 12 V 2 A DC | 172.16.42.1:1471
Mark VII | 2.4 GHz | USB-C | unknown
Enterprise | 2.4/5 GHz | 100-240 V AC | unknown
Pager | 2.4/5/6 GHz | USB-C 5 V 2 A, battery | unknown
3 cells left unknown, not guessed
TETRA: can reach the 5 GHz practice AP
Mark VII: only with the MK7AC module
Enterprise: can reach the 5 GHz practice AP
Pager: can reach the 5 GHz practice AP
```

Three cells stay unknown because the pages read for this edition did not give a setup address for those models; the right next step is the model's own documentation, not a guess copied from an older unit. The Mark VII line shows a conditional answer: without the MK7AC module it cannot reach the 5 GHz AP at all, which changes the lab plan before anything is plugged in.

## Practice

Build a comparison table for one legacy and one current Pineapple model using official sources. Include power, management interfaces, supported bands, firmware path and recovery reference. Do not fill an unknown cell with an assumption. Run the observation exercise only on the model actually present.

Add one row for your own unit from its own page, and keep every unknown cell marked unknown. Then extend the program's planning question to the band your practice AP actually uses.

## Common mistake

An available payload button is not a reason to enable an active wireless operation. Define the experiment first and review its exact behavior.

## Evidence to keep

A generation comparison and a reproducible, limited observation workflow. Reading: S121, S122, S123.
