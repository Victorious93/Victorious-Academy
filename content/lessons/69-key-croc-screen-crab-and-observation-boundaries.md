---
{
  "id": 69,
  "title": "Key Croc Screen Crab and observation boundaries",
  "level": 12,
  "visual": null,
  "references": [
    "S139",
    "S140",
    "S141",
    "S379",
    "S380",
    "S381",
    "S382",
    "S383",
    "S384",
    "S385",
    "S386"
  ],
  "quiz": [
    {
      "question": "Do keyboard observation and video observation capture the same boundary?",
      "options": [
        "Only with HDMI",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Input events and displayed pixels provide different evidence."
    },
    {
      "question": "What is appropriate test material for Screen Crab?",
      "options": [
        "An unrelated private account",
        "Every screen on a work LAN",
        "A static non-sensitive timestamped lab slide"
      ],
      "answer": 2,
      "explanation": "Known content makes compatibility and output review possible without unrelated data."
    },
    {
      "question": "Does a blank video capture identify one certain cause?",
      "options": [
        "No",
        "Only if power is on",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Power, negotiation, compatibility and content protection can produce similar symptoms."
    },
    {
      "question": "How does the Key Croc enter arming mode?",
      "options": [
        "By typing the marker",
        "By pressing the hidden button underneath",
        "By unplugging the keyboard"
      ],
      "answer": 1,
      "explanation": "The button stops passthrough and recording and enters arming mode (reference S379)."
    },
    {
      "question": "How should a Key Croc MATCH regular expression be written?",
      "options": [
        "Without ^ and $ anchors",
        "With ^ and $ anchors",
        "As plain words only"
      ],
      "answer": 0,
      "explanation": "MATCH takes Python regular expressions without start and end anchors (reference S381)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A Screen Crab saves one image every 5 seconds. How many images is that in 60 minutes?",
      "answer": [
        "720"
      ],
      "explanation": "3,600 seconds divided by 5 is 720."
    },
    {
      "question": "Which Screen Crab video bitrate is LOW?",
      "options": [
        "16 Mbps",
        "4 Mbps",
        "2 Mbps"
      ],
      "answer": 2,
      "explanation": "LOW is 2 Mbps, MEDIUM 4 Mbps and HIGH 16 Mbps (reference S385)."
    },
    {
      "type": "multi",
      "question": "Which checks does the Screen Crab troubleshooting page list for a blank capture?",
      "options": [
        "Cables fully seated",
        "Power through a working USB-C cable",
        "A supported 16:9 resolution",
        "Nonstandard codecs",
        "The target's password"
      ],
      "answer": [
        0,
        1,
        2,
        3
      ],
      "explanation": "The page lists cabling, power, resolution and codecs (reference S386)."
    },
    {
      "question": "Where is the Key Croc keyboard layout set?",
      "options": [
        "In matches.log",
        "DUCKY_LANG in config.txt",
        "In /root/loot"
      ],
      "answer": 1,
      "explanation": "DUCKY_LANG names a two-letter keymap from the languages folder (reference S382)."
    }
  ]
}
---

## Learn

Separate keyboard-event and video observation. Use visible practice material. Plan storage, access control and cleanup for recorded data.

## Match the tool to the signal

Key Croc is associated with keyboard interaction and programmable behavior; Screen Crab observes a video path. They operate at different boundaries. Neither is a substitute for a full network capture or a guarantee of decrypting an application session. A screen image can reveal displayed information without revealing every underlying packet, and a keyboard event does not prove which application accepted it.

For Key Croc, use a spare USB keyboard and an owned practice host with an editor displaying only a deliberately typed marker. Read the exact device's arming and storage workflow. Disable or remove unrelated payloads and inspect what the reviewed practice configuration records. Do not use an everyday login session containing actual passwords for this demonstration.

For Screen Crab, use a practice computer and compatible video path showing a static test slide. Verify the supported connectors, resolution and power requirements from the actual device documentation. Protected-content behavior is a limitation to respect, not an invitation to bypass it. Check whether insertion changes the negotiated display mode.

## Worked project

The test slide contains a large timestamp and `VICTORIOUS LAB ONLY`. Capture a bounded sample through the documented Screen Crab workflow and compare it with the displayed slide. A blank image can reflect signal compatibility, negotiation, power or content protection; it does not identify one universal failure cause. Record the source display settings and appliance configuration.

## What the documentation says about each device

The Key Croc sits between a USB keyboard and the computer (reference S379). In normal use it passes keystrokes through to the computer while saving them to a log, and it clones the keyboard's hardware identifiers, so the computer sees the keyboard it expects. A hidden button underneath stops passthrough and recording and enters **arming mode**, shown by a blinking blue LED. In arming mode it appears as a serial device and a 2 GB FAT32 USB drive labeled KeyCroc (references S379, S380). That drive holds `config.txt`, a `payloads` folder and a `loot` folder. Payloads save their output to `/root/loot`, which is copied to the drive in arming mode (reference S380).

A payload waits for a `MATCH` rule: a string or Python regular expression typed on the keyboard, written without `^` and `$` anchors (reference S381). Each match is written with a time stamp to `matches.log`. The keyboard layout comes from `DUCKY_LANG` in `config.txt`, set to a two-letter code from the languages folder. The default is US English, where the `a` key is HID usage 0x04 (reference S382). In this course the only rule you write matches your own visible marker, and the device is used only with a spare keyboard and a practice host. Because a Key Croc records everything typed, never put it on a keyboard someone else uses or one you sign in with.

The Screen Crab sits between two HDMI devices (reference S383). By default it saves a screenshot every 5 seconds to a FAT32 or exFAT microSD card. The button stops recording, and you wait for a solid green LED before removing the card. `config.txt` on the card sets capture to IMAGE, VIDEO or OFF, the interval, FILL or ROTATE storage, the button, de-duplication and the video bitrate: LOW 2 Mbps, MEDIUM 4 Mbps or HIGH 16 Mbps (reference S385). The specification lists HDMI 1.4 and DVI 1.0, most 16:9 resolutions below 1920x1080, 2.4 GHz Wi-Fi, and 5 W from USB at 5 V and 1 A (reference S384). For a blank capture, the troubleshooting page checks cables, power, a supported 16:9 resolution and nonstandard codecs (reference S386). None of these pages discusses protected content, so the earlier rule stands: respect it and do not work around it.

## Worked example

This program checks the marker rule and the storage to plan for. It tests three MATCH rules against a typed stream, turns the word `lab` into HID usage IDs, counts Screen Crab images at the default interval and the video size at the LOW bitrate, and checks the aspect ratio of three source modes.

```python
# Victorious lab model: what a Key Croc MATCH rule and a Screen Crab interval would do, no hardware.
import re

# Key Croc MATCH takes a Python regular expression, and the docs say to leave out ^ and $.
# In this model the typed keys form one running stream, so an anchored rule misses.
typed = "notes ... VICTORIOUS LAB ONLY ... done"
for rule in ("VICTORIOUS LAB ONLY", "(LAB|TEST) ONLY", "^VICTORIOUS LAB ONLY$"):
    hit = re.search(rule, typed)
    print(f"MATCH {rule!r:<26} -> {'matches' if hit else 'no match in this stream'}")

# Keymaps translate characters into USB HID usage IDs; in the US layout 'a' is 0x04.
def usage_id(ch):
    return 0x04 + ord(ch) - ord("a")
print("lab ->", " ".join(f"0x{usage_id(c):02x}" for c in "lab"))

# Screen Crab defaults: one image every 5 seconds. How many images in a 60 minute lab?
interval_s, minutes = 5, 60
print(f"images in {minutes} min at {interval_s} s: {minutes * 60 // interval_s}")
# Video at the LOW bitrate (2 Mbps) for one minute, in megabytes (10**6 bytes).
print(f"LOW video for 60 s: {2_000_000 * 60 / 8 / 1_000_000:.0f} MB")

# The documented capture range is 16:9 below 1920x1080; check a few source modes.
from math import gcd
for w, h in ((1280, 720), (1920, 1080), (1280, 1024)):
    g = gcd(w, h)
    print(f"{w}x{h}: aspect {w // g}:{h // g}")
```

It printed:

```text
MATCH 'VICTORIOUS LAB ONLY'      -> matches
MATCH '(LAB|TEST) ONLY'          -> matches
MATCH '^VICTORIOUS LAB ONLY$'    -> no match in this stream
lab -> 0x0f 0x04 0x05
images in 60 min at 5 s: 720
LOW video for 60 s: 15 MB
1280x720: aspect 16:9
1920x1080: aspect 16:9
1280x1024: aspect 5:4
```

The anchored rule shows why the documentation asks you to leave anchors out. The 720 images in one hour, and 15 MB for each minute of LOW video, are the files you delete at the end, so plan the card and the cleanup before you start. The 1280x1024 source is 5:4, outside the documented 16:9 range, so a blank capture there is expected rather than a fault.

## Practice

For the keyboard activity, type a known non-sensitive phrase and compare the recorded or observed result with the expected phrase. For the video activity, use only the test slide and verify the saved output. Inventory files afterward, retain only the required teaching evidence and remove temporary recordings through the documented workflow.

Record the `config.txt` values you used on each device, the MATCH rule, the capture interval, and how many files you deleted afterward.

## Common mistake

Observation hardware can collect sensitive information simply by remaining connected. End the experiment deliberately and restore the ordinary cable path.

## Evidence to keep

A data-boundary diagram, a visible marker and a bounded retention record. Reading: S139, S140, S141.
