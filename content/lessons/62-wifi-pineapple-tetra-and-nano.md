---
{
  "id": 62,
  "title": "WiFi Pineapple TETRA and NANO",
  "level": 11,
  "visual": null,
  "references": [
    "S118",
    "S119",
    "S120",
    "S359",
    "S360",
    "S361",
    "S362"
  ],
  "quiz": [
    {
      "question": "How does the official portal classify TETRA and NANO here?",
      "options": [
        "Identical to Pager",
        "Legacy",
        "Universal SDR transmitters"
      ],
      "answer": 1,
      "explanation": "Legacy status calls for matching firmware and recovery guidance."
    },
    {
      "question": "Can Mark VII firmware be assumed compatible with TETRA?",
      "options": [
        "No",
        "Yes",
        "Only after changing the filename"
      ],
      "answer": 0,
      "explanation": "Firmware must target the actual hardware."
    },
    {
      "question": "What does TETRA mean in this lesson?",
      "options": [
        "An IPv6 routing standard",
        "Proof of trunked-radio support",
        "A WiFi Pineapple model"
      ],
      "answer": 2,
      "explanation": "The appliance name is unrelated to the TETRA radio standard."
    },
    {
      "question": "Which legacy Pineapple can observe a practice AP on channel 36?",
      "options": [
        "Only the NANO",
        "Only the TETRA",
        "Both"
      ],
      "answer": 1,
      "explanation": "Channel 36 is 5 GHz; the comparison lists the NANO as single-band 2.4 GHz (reference S119)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the center frequency of 2.4 GHz channel 6, in MHz?",
      "answer": [
        "2437"
      ],
      "explanation": "2407 + 5 x 6 = 2437 MHz."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "The NANO's USB input is listed as 5 V 1.5 A. How many watts is that?",
      "answer": [
        "7.5"
      ],
      "explanation": "5 x 1.5 = 7.5 W, less than the 9 W the same page says it needs under high load."
    },
    {
      "question": "What address does the recovery page have you browse to?",
      "options": [
        "http://172.16.42.1:1471",
        "http://192.168.1.1",
        "http://172.16.24.1"
      ],
      "answer": 1,
      "explanation": "Recovery uses 192.168.1.1, with the host set to 192.168.1.2/24 (reference S361)."
    },
    {
      "type": "multi",
      "question": "Which checks must a firmware file pass before recovery?",
      "options": [
        "Its hash matches the published value",
        "It is the image for this exact model",
        "It is the newest file on the page",
        "Power will stay on while it writes"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The recovery page asks for the image for the correct device, not the newest one, and an uninterrupted supply."
    },
    {
      "question": "In the worked example, why does the NANO image fail although its hash matches?",
      "options": [
        "The hash was computed wrongly",
        "It is a good file for the wrong hardware",
        "SHA-256 cannot check images"
      ],
      "answer": 1,
      "explanation": "A hash shows the bytes are the published ones; only the target check shows they are for this device."
    }
  ]
}
---

## Learn

Identify legacy Pineapple equipment. Establish a separate management connection. Perform a bounded observation without applying newer-generation instructions blindly.

## Treat legacy as a real compatibility constraint

The official download portal labels TETRA and NANO as legacy. TETRA was a dual-band 2.4/5 GHz platform; NANO has different hardware capabilities. Do not copy power, radio, storage or firmware assumptions from one to the other. The TETRA is still useful for learning when operated in a controlled environment with its actual capabilities and support limits understood.

Keep the management network separate from the practice wireless network. Follow the exact model's documented first-boot or recovery workflow for port selection, power, addressing and login. This edition intentionally does not invent one fixed default address or button sequence for every firmware generation. Record the address your management interface actually receives and the route used to reach it.

Before changing firmware, save a device inventory and any permitted configuration backup. Select the image for TETRA specifically, verify the vendor's provided checksum and keep stable power throughout the operation. Do not flash Mark VII or Pager firmware onto a TETRA. A checksum identifies bytes; source trust and the correct hardware target are additional checks.

## Worked observation

Use a practice AP advertising a unique test SSID with no sensitive client accounts. In the TETRA interface, verify which radio is used for management and which can observe the chosen practice channel. Keep any active association or automated interaction features disabled for this exercise. Record only your lab AP's BSSID, band, channel and advertised security, then compare with its actual configuration.

If the appliance cannot join or observe the chosen channel, inspect band support, regulatory configuration, radio role, power and firmware documentation. Do not interpret every absent network as proof of a defective radio. A client-side monitor and a second known-good receiver can help isolate the issue.

## Read the hardware before the guide

The two legacy Pineapples are not one device in two sizes. The official comparison lists the TETRA as dual-band, 2.4 and 5 GHz, and the NANO as single-band, 2.4 GHz (reference S119). The specification page names the radios: the NANO has two Atheros 802.11 b/g/n radios, AR9331 as wlan0 and AR9271 as wlan1, and the TETRA has two 802.11 a/b/g/n radios, AR9344 and AR9580 (reference S359). A **band** is a range of radio frequencies; a **channel** is one numbered slot inside it. A NANO cannot observe a 5 GHz practice AP however its software is configured.

Power is part of the hardware too. The NANO's input is listed as USB 5 V 1.5 A, which is 7.5 W, yet the same page says it needs 9 W for stable operation under high load and ships with a USB Y-cable. The TETRA's table says 18 W while its power section says 24 W for normal stable operation; the page does not reconcile the two, and it names the 12 V 2 A DC adapter, which supplies 24 W, as the recommended and only guaranteed method (reference S359). When a source disagrees with itself, record both figures and plan for the higher one. An underpowered radio can look exactly like a broken one.

The setup guide gives the management address for first setup: browse to http://172.16.42.1:1471 with the device attached by its USB cable (reference S360). During setup it asks for the reset button: a short press when connected by USB disables the radios, and holding it for three seconds or more continues setup over Wi-Fi. For a bounded observation, setting up over USB with the radios off first keeps management traffic off the air.

Firmware recovery is a different path with different numbers. The recovery page has you hold RESET while powering on and keep holding it for 10 seconds, set the host's interface to 192.168.1.2 with netmask 255.255.255.0, and browse to http://192.168.1.1 (reference S361). It insists on the recovery image for the exact device and warns not to interrupt power while it writes, which takes several minutes. Afterwards the host goes back to DHCP or to 172.16.42.42/24.

Channels have rules of their own. The channels page says 2.4 GHz has 14 channels, that channel 1 is centered at 2.412 GHz, that a channel is 22 MHz wide, and that 1, 6, 11 and 14 do not overlap. North America may use channels 1 to 11, most of the world 1 to 13, and channel 14 is for Japan only (reference S362). Channels are 5 MHz apart, so channel n is centered at 2407 + 5n MHz, apart from 14 at 2484 MHz.

## Worked example

Before switching anything on, check that the practice AP is something the unit can see. This program applies the band and channel facts above to three candidate channels for the practice AP.

```python
WIDTH = 22  # MHz, the 2.4 GHz channel width the NANO/TETRA guide uses

def centre(ch):
    return 2484 if ch == 14 else 2407 + 5 * ch  # MHz; channel 1 is 2412

def band(ch):
    return '2.4 GHz' if 1 <= ch <= 14 else '5 GHz'

CAN_OBSERVE = {'NANO': {'2.4 GHz'}, 'TETRA': {'2.4 GHz', '5 GHz'}}

for ch in [6, 13, 36]:
    b = band(ch)
    devices = [d for d, bands in CAN_OBSERVE.items() if b in bands]
    line = f'channel {ch}: {b}'
    if b == '2.4 GHz':
        line += f', centre {centre(ch)} MHz'
    if ch in (12, 13):
        line += ', not for North American use'
    print(line + '; observable with ' + ' and '.join(devices))

overlap = [n for n in range(1, 14) if n != 6 and abs(centre(n) - centre(6)) < WIDTH]
print('channels overlapping 6:', overlap)
print('1, 6 and 11 overlap:', abs(centre(6) - centre(1)) < WIDTH or abs(centre(11) - centre(6)) < WIDTH)
```

It printed:

```text
channel 6: 2.4 GHz, centre 2437 MHz; observable with NANO and TETRA
channel 13: 2.4 GHz, centre 2472 MHz, not for North American use; observable with NANO and TETRA
channel 36: 5 GHz; observable with TETRA
channels overlapping 6: [2, 3, 4, 5, 7, 8, 9, 10]
1, 6 and 11 overlap: False
```

Channel 6 at 2,437 MHz suits both units. Channel 13 is centered at 2,472 MHz but is not for North American use, so a lab there should not pick it. Channel 36 is 5 GHz and only the TETRA can observe it. Eight other channels overlap channel 6 because their 22 MHz spans touch it, while 1, 6 and 11 stay clear of one another, as the guide says.

The firmware step deserves the same care. This second program writes three synthetic files, none of them real firmware, and checks each against a published list of names, hashes and targets. Here the list uses SHA-256; use whichever algorithm the vendor's page names.

```python
import hashlib
from pathlib import Path

# The vendor's list, as you would copy it from the download page: file, SHA-256, hardware target.
PUBLISHED = {
    'tetra-synthetic.bin': ('5f4f2170fc957379f97ca8aa4d09686793a4100a7239dbbc3364c4dbf440c62b', 'TETRA'),
    'nano-synthetic.bin': ('cbe90e9b6d928103c6a700fda9913616e9409ddcbaea8ba384c8207811f5beb5', 'NANO'),
}

def image(target):
    return f'VICTORIOUS SYNTHETIC IMAGE target={target}\n'.encode() + bytes(range(256)) * 16

# Three synthetic downloads, none of them real firmware: a good TETRA file, the same file with one byte
# changed in transit, and a good file for the wrong model.
Path('tetra-synthetic.bin').write_bytes(image('tetra'))
damaged = bytearray(image('tetra')); damaged[100] ^= 1
Path('tetra-damaged.bin').write_bytes(bytes(damaged))
Path('nano-synthetic.bin').write_bytes(image('nano'))

def check(name, listed_as, my_model):
    digest = hashlib.sha256(Path(name).read_bytes()).hexdigest()
    expected, target = PUBLISHED[listed_as]
    if digest != expected:
        return 'hash mismatch: do not flash, download again'
    if target != my_model:
        return f'hash matches, but the image is for {target}: do not flash a {my_model}'
    return 'hash and target match: ready for the recovery procedure'

for name, listed_as in [('tetra-synthetic.bin', 'tetra-synthetic.bin'),
                        ('tetra-damaged.bin', 'tetra-synthetic.bin'),
                        ('nano-synthetic.bin', 'nano-synthetic.bin')]:
    print(f'{name}: {check(name, listed_as, "TETRA")}')
```

It printed:

```text
tetra-synthetic.bin: hash and target match: ready for the recovery procedure
tetra-damaged.bin: hash mismatch: do not flash, download again
nano-synthetic.bin: hash matches, but the image is for NANO: do not flash a TETRA
```

The first file passes both checks. The second differs by one changed bit, so its hash does not match. The third is a perfect download of the wrong image: its hash matches the published entry, and only the target check stops it. This is why a matching checksum is necessary but not sufficient.

## Practice

Create a TETRA-specific setup checklist: model, power supply, management attachment, observed addressing, firmware source, backup, observation scope and recovery reference. Take no action on firmware until you can identify the correct image and recovery path. If the device is unavailable, review the checklist as a paper lab and leave physical validation pending.

Add the observed numbers to your checklist: the setup address you actually reached, the recovery address and host settings from the recovery page, the power figure you planned for, and the practice AP's channel with its band. If your unit is a NANO, pick a 2.4 GHz channel for the practice AP.

## Common mistake

The word TETRA here names a WiFi Pineapple appliance. It is not a claim that the device implements the unrelated TETRA trunked-radio standard.

## Evidence to keep

A legacy-device record, management path and bounded lab AP observation. Reading: S118, S119, S120.
