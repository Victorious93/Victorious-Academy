---
{
  "id": 71,
  "title": "Cloud C2 authoring software and the workbench",
  "level": 12,
  "visual": null,
  "references": [
    "S147",
    "S148",
    "S149",
    "S150",
    "S151",
    "S152",
    "S153",
    "S391",
    "S392",
    "S393",
    "S394",
    "S395"
  ],
  "quiz": [
    {
      "question": "What is Cloud C2 primarily in this course?",
      "options": [
        "A management service for supported devices",
        "A universal RF decoder",
        "A guarantee that every device is healthy"
      ],
      "answer": 0,
      "explanation": "Management status still needs freshness, identity and service-level verification."
    },
    {
      "question": "Does a clean cable-detector result prove every implant is absent?",
      "options": [
        "Only with a green LED",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "A result is bounded by the detector's documented scope and test conditions."
    },
    {
      "question": "What should a Pager mod review include?",
      "options": [
        "Only its price",
        "Model, electrical and software compatibility",
        "Only the product photo"
      ],
      "answer": 1,
      "explanation": "Accessories must fit the actual host and operating requirements."
    },
    {
      "question": "What is Cloud C2's default web port?",
      "options": [
        "2022",
        "443",
        "8080"
      ],
      "answer": 2,
      "explanation": "-listenport defaults to 8080 (reference S392)."
    },
    {
      "question": "Which Cloud C2 flag is required?",
      "options": [
        "-hostname",
        "-https",
        "-db"
      ],
      "answer": 0,
      "explanation": "-hostname names the server's IP address or DNS name (reference S392)."
    },
    {
      "type": "multi",
      "question": "What does the -https flag need?",
      "options": [
        "Ports 80 and 443",
        "A domain name",
        "A self-signed certificate file",
        "The Community edition"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "-https uses Let's Encrypt, which needs ports 80 and 443 and a domain name (reference S392)."
    },
    {
      "question": "Where does a Key Croc take its device.config file?",
      "options": [
        "In /etc/",
        "At the root of its USB drive in arming mode",
        "In the web interface"
      ],
      "answer": 1,
      "explanation": "The Screen Crab and Key Croc take it at the root of their storage (reference S393)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is Cloud C2's default SSH port?",
      "answer": [
        "2022"
      ],
      "explanation": "-sshport defaults to 2022 (reference S392)."
    },
    {
      "question": "What does the Remove button do, according to the documentation?",
      "options": [
        "It erases the file on the device",
        "It factory resets the device",
        "It deletes the device from the listing"
      ],
      "answer": 2,
      "explanation": "Removal deletes the listing; the effect on the device's file is untested here (reference S395)."
    }
  ]
}
---

## Learn

Separate management, payload authoring and theme creation. Assess accessory compatibility. Understand the limits of a cable detector and a legacy appliance.

## Manage the toolchain as carefully as the tool

Hak5 Cloud C2 manages supported devices through a self-hosted service and device enrollment workflow. Supported products and license features differ. Hosting it creates responsibilities for server updates, authentication, backups, logs and network exposure. A cloud management name does not require placing an unprotected administrative service on the public internet.

Use a local or private practice deployment with one supported owned device. Follow current official installation and enrollment documentation rather than guessing executable names or download URLs. Record the chosen release, listening addresses, TLS or private access method, device identity and revocation steps. Test enrollment, status reporting and removal. A stale dashboard connection is not evidence of current device health.

Payload Studio is an authoring and compilation workflow with product-specific targets. Theme Studio serves theme work for supported interfaces and is not a network assessment engine. The DuckyScript Course and vendor books are separate learning products. This original course does not reproduce their contents or include paid licenses.

The Malicious Cable Detector provides observations under its documented procedure; a clean result should not be presented as proof that every possible implant is absent. Compare a known ordinary test cable and a documented training device when supported. Record detector revision, connection direction, power arrangement and result.

The Glytch Crash Kit is an electronics repair toolkit, including soldering and hand tools, rather than a network appliance. Pager Mods belong to a separate accessory ecosystem. Identify each board, adapter or mod by its actual documentation and electrical compatibility before connection. Do not assume a mod is compatible with every Pineapple generation. GPS-related accessories add location and antenna considerations rather than replacing wireless capture capability. Kits, cases, antennas, power supplies and cables require a component manifest.

Signal Owl and older Pineapple, Turtle, Bunny and Squirrel generations require legacy documentation. Preserve firmware provenance, supported accessories and a recovery reference. An older product can remain educational while needing stronger isolation and a realistic support plan.

## Worked project

Create one asset record per physical device and one per supporting software service. Link an approved payload source, target version and test result. Enroll a single supported practice unit into the private management service, verify its status, then revoke it and confirm that its old enrollment no longer grants the intended access.

## What the documentation says about Cloud C2

Cloud C2 is a self-hosted web application for managing Hak5 devices. The server runs on Linux, Mac and Windows, and the documented clients include the WiFi Pineapple, LAN Turtle and Packet Squirrel (reference S391). You run the binary from the release you downloaded, with command-line flags (reference S392):

- **-hostname:** required; the server's IP address or DNS name.
- **-listenip and -listenport:** the listening address and web port, 8080 by default.
- **-sshport:** 2022 by default.
- **-db:** the database file, `c2.db` by default.
- **-https:** a Let's Encrypt certificate, which needs ports 80 and 443 and a domain name; **-certFile** uses your own certificate instead.

The first run creates the database and prints a one-time setup token, which you enter in the browser with the license key. The free Community edition is not for commercial use, while Professional and Teams are (reference S394).

Enrollment is a file. You add a device in the web interface and download its `device.config`. Most devices take it in `/etc/`, while the Screen Crab and Key Croc take it at the root of their SD card or USB drive, the Key Croc in arming mode (reference S393). If you later change the server's hostname, port or protocol, every device needs a new file. The Remove button deletes a device from the listing (reference S395). The page does not say what happens to the file already on the device, so that is a test you run, not an assumption.

The safe design follows from those facts. Listen on a private address, reach it over a VPN or a private network, keep the setup token and license key out of shared notes, back up `c2.db`, and write down which devices hold a `device.config` for which endpoint.

## Worked example

This program checks a planned launch line without starting anything. It parses the flags, confirms the listening address is private, notes that `-https` is not used, lists the devices that would need a new file if the port changed, and leaves the revocation question open for the bench.

```python
# Victorious lab model: check a planned private Cloud C2 launch before running it. No server is started.
import ipaddress, shlex

# CLOUD_C2_BINARY stands for the file name in the release you downloaded; do not guess it.
planned = "CLOUD_C2_BINARY -hostname c2.lab.internal -listenip 10.20.0.5 -listenport 8080 -sshport 2022 -db /srv/c2/c2.db"
args = shlex.split(planned)[1:]
flags = dict(zip(args[0::2], args[1::2]))
for k in ("-hostname", "-listenip", "-listenport", "-sshport", "-db"):
    print(f"{k:<12} {flags.get(k, '(default)')}")

ip = ipaddress.ip_address(flags["-listenip"])
print("listens on a private address:", "yes" if ip.is_private else "no")
print("uses -https (needs ports 80 and 443 and a domain name):", "yes" if "-https" in args else "no")
print("private access method still required: VPN or a private network to", flags["-listenip"])

# The docs say a change of hostname, port or protocol means redeploying device.config everywhere.
enrolled = {"squirrel-01": "c2.lab.internal:8080", "turtle-01": "c2.lab.internal:8080"}
new_endpoint = "c2.lab.internal:8443"
redeploy = sorted(d for d, ep in enrolled.items() if ep != new_endpoint)
print("moving to", new_endpoint, "-> redeploy device.config to:", ", ".join(redeploy))

# Removing a device deletes it from the listing. Whether its old file can still connect is a test you run.
listing = set(enrolled)
listing.discard("turtle-01")
print("listing after removal:", ", ".join(sorted(listing)))
print("still to verify on the bench: turtle-01 can no longer check in")
```

It printed:

```text
-hostname    c2.lab.internal
-listenip    10.20.0.5
-listenport  8080
-sshport     2022
-db          /srv/c2/c2.db
listens on a private address: yes
uses -https (needs ports 80 and 443 and a domain name): no
private access method still required: VPN or a private network to 10.20.0.5
moving to c2.lab.internal:8443 -> redeploy device.config to: squirrel-01, turtle-01
listing after removal: squirrel-01
still to verify on the bench: turtle-01 can no longer check in
```

The last line is the honest result. Removing `turtle-01` from the listing is documented; whether its old file still checks in is not. So the worked project's final step is to watch the server and the device after removal and record what you see.

## Practice

Use the appendix catalog checklist to cover the remaining named software, workbench and accessory families. For an unavailable item, complete its role and compatibility review without inventing a hands-on result. Keep merchandise, gift cards, colors and bundle packaging separate from technical functionality.

For the server record, add the flags you used, the setup date, where `c2.db` is backed up, the edition, and each device's enrollment date and removal test result.

## Common mistake

One tool managing several devices can concentrate authority. Protect the management service and test selective revocation rather than relying on a single shared permanent secret.

## Evidence to keep

A management trust map, authoring record and accessory compatibility manifest. Reading: S147, S148, S149, S150, S151, S152, S153.
