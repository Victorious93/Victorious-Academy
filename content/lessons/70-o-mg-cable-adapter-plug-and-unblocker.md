---
{
  "id": 70,
  "title": "O.MG Cable Adapter Plug and UnBlocker",
  "level": 12,
  "visual": null,
  "references": [
    "S142",
    "S143",
    "S144",
    "S145",
    "S146",
    "S387",
    "S388",
    "S389",
    "S390"
  ],
  "quiz": [
    {
      "question": "Does a data-blocker-like shape prove power-only behavior?",
      "options": [
        "Yes",
        "No",
        "Only if the case is white"
      ],
      "answer": 1,
      "explanation": "The O.MG UnBlocker demonstrates why appearance is not a behavioral guarantee."
    },
    {
      "question": "What must be known before the O.MG visible-marker exercise?",
      "options": [
        "Only the target's wallpaper",
        "Active end, model, tier and supported workflow",
        "Only the cable length"
      ],
      "answer": 1,
      "explanation": "Connection and firmware assumptions vary by variant."
    },
    {
      "question": "Is a familiar USB identifier strong identity proof by itself?",
      "options": [
        "Yes",
        "No",
        "Only for a keyboard"
      ],
      "answer": 1,
      "explanation": "Identifiers can be emulated and should not be the sole trust basis."
    },
    {
      "question": "How do O.MG devices ship?",
      "options": [
        "Activated and ready",
        "Deactivated, needing an O.MG Programmer",
        "Preloaded with payloads"
      ],
      "answer": 1,
      "explanation": "Devices ship deactivated and are activated with a programmer (reference S389)."
    },
    {
      "question": "Where is an O.MG device's web interface after flashing?",
      "options": [
        "http://192.168.4.1 on its own O.MG network",
        "http://172.16.84.1",
        "http://10.20.0.10:8080"
      ],
      "answer": 0,
      "explanation": "The setup pages give the O.MG network and 192.168.4.1 (references S387, S388)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many payload slots does the wiki give a Basic O.MG device?",
      "answer": [
        "8"
      ],
      "explanation": "Basic has 8 slots; Plus and Elite go up to 200 (reference S389)."
    },
    {
      "type": "multi",
      "question": "Which products does the universal O.MG flasher support?",
      "options": [
        "O.MG Cable",
        "O.MG Adapter",
        "O.MG UnBlocker",
        "O.MG Plug",
        "Key Croc"
      ],
      "answer": [
        0,
        1,
        2,
        3
      ],
      "explanation": "The wiki names all versions of the Cable, Adapter, UnBlocker and Plug (reference S389)."
    },
    {
      "question": "Why did the worked demo still wait after the payload passed review?",
      "options": [
        "The setup network overlapped the lab",
        "The payload used a forbidden command",
        "The card's active-end field was unknown"
      ],
      "answer": 2,
      "explanation": "A card with an unknown field blocks the demo."
    },
    {
      "question": "Why does the device's own Wi-Fi network matter to a defender?",
      "options": [
        "It is a second path that bypasses the network firewall",
        "It speeds up USB",
        "It encrypts the payload"
      ],
      "answer": 0,
      "explanation": "The device's radio never passes through your network's controls."
    }
  ]
}
---

## Learn

Identify the active connector and model. Explain why appearance is not a trust guarantee. Perform a visible marker demonstration without unrelated host actions.

## USB trust is about behavior

The O.MG family includes cables, adapters, plugs and an UnBlocker form factor. Feature tier, connector arrangement and firmware affect behavior. The UnBlocker illustrates a particularly useful lesson: an object shaped and described like a data blocker can contain an active USB interaction platform. Appearance alone cannot establish that a cable or adapter is only a power accessory.

Identify the active end and supported host connection from the exact product documentation. Activation, programming and recovery can require a compatible programmer and workflow. Do not assume all variants ship in the same state or accept the same update method. A USB power pass-through path and a host-facing active interface are different roles.

Keep the management interface limited to the test environment, change initial credentials using the documented workflow and review every stored payload before connecting a host. A browser-based editor is an authoring interface, not proof that the payload itself is benign. Inspect its source and selected target.

## Worked demonstration

Use the same editor-only text marker as Lesson 64 through the documented O.MG payload editor for the exact model. Open and focus the editor manually. Review the payload to ensure it contains only delay, text and Enter actions supported by that device. Do not add a shell launch, hidden task, file collection or remote-control step to this exercise.

Compare the host's observed USB enumeration with the behavior you expected. A device can emulate a familiar identifier, so a recognizable name alone is not a strong identity proof. Physical custody, trusted procurement, device-control policy and limited host privileges form part of a stronger defense.

## What the documentation says

The O.MG firmware wiki says the same universal flasher supports all versions of the O.MG Cable, Adapter, UnBlocker and Plug (reference S389). Devices ship **deactivated** and are activated with an O.MG Programmer, which also installs the first firmware; on Windows the programmer may need CP2102 drivers. Setup uses the browser-based WebFlasher (references S387, S388). After flashing, the device creates its own Wi-Fi network named `O.MG`, and its web interface is at `http://192.168.4.1`, where you change the Wi-Fi settings. The setup page publishes a default passphrase, so change it before anything else. Hak5's own page describes the cable as carrying a web server and an 802.11 radio (reference S390), which is why appearance tells you nothing.

Tiers matter. The wiki gives Basic devices 8 payload slots and Plus and Elite models up to 200, and some features, such as a keylogger, belong to specific models only (reference S389). Write the tier on the card from the packaging or the device's own interface, not from a photo of another unit. The wiki also documents a self-destruct feature, which is one more reason for careful custody and a written record of what you loaded.

Two facts carry over to defense. First, a host sees whatever identifiers the device chooses to present, so a familiar name is weak evidence (Lesson 64). Second, the device's own Wi-Fi network is a second path that never touches your network's firewall. Include a wireless survey when you inspect unknown cables, and keep your practice device's network named and logged.

## Worked example

The program below holds a device card and the only payload this lesson allows. It reports the slot count for the tier, refuses to clear the demo while a card field is unknown, checks that the setup network cannot collide with the practice network, and reviews the payload command by command.

```python
# Victorious lab model: review an O.MG device card and its one payload before connecting. No hardware.
import ipaddress

SLOTS = {"Basic": 8, "Plus": 200, "Elite": 200}   # payload slots, from the O.MG firmware wiki
card = {
    "product": "O.MG Cable",
    "tier": "Basic",
    "active end": "unknown",
    "firmware source": "O.MG WebFlasher, version recorded",
    "programmer needed": "yes, ships deactivated",
    "management": "own Wi-Fi network, web UI at 192.168.4.1",
    "storage state": "sealed bag, labeled",
}
unknown = [k for k, v in card.items() if v == "unknown"]
print(f"{card['product']} ({card['tier']}): {SLOTS[card['tier']]} payload slots")
print("unknown fields:", ", ".join(unknown) if unknown else "none", "->",
      "do not run the demo yet" if unknown else "ready for the marker demo")

# Its setup network must not collide with the practice network.
setup = ipaddress.ip_interface("192.168.4.1/24").network   # the /24 is this course's assumption
lab = ipaddress.ip_network("10.20.0.0/24")
print(f"setup network {setup} overlaps lab {lab}: {'yes' if setup.overlaps(lab) else 'no'}")

# The only payload allowed in this course: delays, one line of text, one Enter.
ALLOWED = {"DELAY", "STRING", "ENTER", "REM"}
payload = """REM Victorious visible marker, editor already focused by hand
DELAY 1000
STRING Victorious networking lab - visible keyboard demo
ENTER"""
words = [line.split(" ", 1)[0] for line in payload.splitlines() if line.strip()]
bad = [w for w in words if w not in ALLOWED]
typed = [line[7:] for line in payload.splitlines() if line.startswith("STRING ")]
print("commands:", " ".join(words))
print("not allowed:", bad if bad else "none")
print("text typed:", repr(typed[0]), f"({len(typed[0])} characters)")
```

It printed:

```text
O.MG Cable (Basic): 8 payload slots
unknown fields: active end -> do not run the demo yet
setup network 192.168.4.0/24 overlaps lab 10.20.0.0/24: no
commands: REM DELAY STRING ENTER
not allowed: none
text typed: 'Victorious networking lab - visible keyboard demo' (49 characters)
```

The payload passes review, but the demo still waits, because the active end of this cable is unknown. Find it in the product's documentation, write it on the card, run the program again, and only then connect the cable to the practice host with the editor already focused by hand.

## Practice

Create separate cards for Cable, Adapter, Plug and UnBlocker: connector roles, feature tier, firmware source, programmer requirement, management path and safe storage state. Mark unknown values for your unit rather than copying from a different tier. Run the visible marker exercise only when those fields are resolved.

Add the setup facts to each card: deactivated or activated, the programmer used, the firmware version, where the changed Wi-Fi passphrase is stored, and the slot count for the tier.

## Common mistake

A charging cable functioning normally does not prove it has no additional USB or wireless behavior. Conversely, an unfamiliar cable is not proof of an active implant without evidence.

## Evidence to keep

A model-specific connector diagram and a reviewed visible marker result. Reading: S142, S143, S144, S145, S146.
