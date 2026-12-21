---
{
  "id": 2,
  "title": "Headless setup: image, SSH and first boot",
  "tier": "Beginner",
  "format": "cards",
  "hook": "Preconfigure OS image, hostname, Wi-Fi and SSH keys so a Pi boots ready for remote login.",
  "references": [
    "S06",
    "S98",
    "S99",
    "S101",
    "S338",
    "S415"
  ],
  "quiz": [
    {
      "question": "What does headless mean for a Pi?",
      "options": [
        "Running without a monitor, keyboard or mouse, managed over the network",
        "Running without a CPU",
        "Running without storage"
      ],
      "answer": 0,
      "explanation": "Headless Pis are set up and controlled remotely."
    },
    {
      "question": "Which tool writes the OS image and preconfigures settings?",
      "options": [
        "Wireshark",
        "Raspberry Pi Imager",
        "GParted"
      ],
      "answer": 1,
      "explanation": "Imager can set hostname, user, Wi-Fi and SSH before first boot."
    },
    {
      "question": "What does vcgencmd get_throttled return when nothing is wrong?",
      "options": [
        "0xFFFF",
        "error",
        "0x0"
      ],
      "answer": 2,
      "explanation": "Zero means no undervoltage or throttling has been recorded."
    },
    {
      "question": "Why avoid default passwords on a networked Pi?",
      "options": [
        "Automated scanners try them first",
        "They expire daily",
        "They disable SSH"
      ],
      "answer": 0,
      "explanation": "Defaults are well known and commonly attacked."
    },
    {
      "question": "What is a DHCP reservation useful for here?",
      "options": [
        "Increasing Wi-Fi speed",
        "Giving the Pi the same address every time",
        "Encrypting the card"
      ],
      "answer": 1,
      "explanation": "A fixed address makes the Pi easy to find and to firewall."
    },
    {
      "question": "Which command updates a Pi OS system fully?",
      "options": [
        "sudo rm -rf /var",
        "pacman -Syu",
        "sudo apt update && sudo apt full-upgrade"
      ],
      "answer": 2,
      "explanation": "Raspberry Pi OS uses apt like other Debian-family systems."
    }
  ]
}
---

## Boot a Pi with no monitor

**Headless** means no screen, keyboard or mouse. You preconfigure the OS card before first boot so the Pi joins your network and accepts SSH right away.

**You'll learn** how to pick headless options in Raspberry Pi Imager, run first-boot health checks, and troubleshoot a Pi that does not show up. Evidence: **simulated / desk-checked** walk-through; no physical Pi required.

## Try it first: choose your headless settings

Walk through the Imager choices before writing a card. Every step avoids weak defaults.

::: {.vblock data-type="steps" data-id="pi2-c2s"}
1. Choose Raspberry Pi OS Lite (64-bit) for a headless server.
2. Set a clear hostname such as `labpi`.
3. Create your own username and disable password-only defaults.
4. Paste your SSH public key from `ssh-keygen`.
5. Enter your local Wi-Fi SSID, password and country code (or use Ethernet).

```json
{"steps": [
  {"title": "1. OS image", "detail": "Pick Raspberry Pi OS Lite (64-bit) for a headless server—no desktop overhead.", "check": "Lite uses less RAM and fewer writes on the microSD card."},
  {"title": "2. Hostname", "detail": "Give the board a unique hostname like labpi so you can reach labpi.local.", "check": "Avoid leaving multiple boards named raspberrypi."},
  {"title": "3. User account", "detail": "Create your own username instead of relying on old defaults.", "check": "Bots constantly scan networks for default accounts."},
  {"title": "4. SSH public key", "detail": "Enable SSH with key authentication using your public key.", "check": "Keys resist brute-force password guessing."},
  {"title": "5. Network", "detail": "Set Wi-Fi SSID, password and country code, or plug in Ethernet.", "check": "Wrong country code or 5 GHz on a 2.4 GHz-only board stops Wi-Fi."}
]}
```
:::

## First-boot checks over SSH

After first boot, connect with `ssh youruser@labpi.local` (or use the IP from your router). Update packages and run four baseline checks:

```bash
sudo apt update && sudo apt full-upgrade -y
hostnamectl
ip -br addr
vcgencmd measure_temp && vcgencmd get_throttled
```

`get_throttled=0x0` means the board has not recorded undervoltage or thermal throttling.

::: {.vblock data-type="predict" data-id="pi2-c3p"}
After first boot, `vcgencmd get_throttled` prints `0x50005`. What does that tell you?

- The Pi has experienced undervoltage and throttling, so check the power supply
- SSH is disabled on port 22
- The microSD card is full

```json
{"answer": 0, "why": "Only 0x0 means clean power and thermals. Non-zero bits warn of undervoltage or throttling, usually from a weak power supply or thin cable."}
```
:::

## When the Pi does not show up

Troubleshoot from the bottom layer up, just like any network device.

::: {.vblock data-type="fault-finder" data-id="pi2-c4f"}
Symptom: You flashed the card and powered on the Pi Zero 2 W, but `ssh labpi.local` times out.

```json
{
  "symptom": "ssh labpi.local times out after first boot.",
  "faults": [
    "The microSD card was formatted in NTFS by Linux",
    "Wrong Wi-Fi credentials, missing country code, or .local mDNS blocked on the client",
    "The HDMI cable is unplugged"
  ],
  "answer": 1,
  "fix": "Check the power and activity LEDs, look up the Pi's IP in your router's DHCP table, try ssh -v user@IP, and verify Wi-Fi band and country settings (or test with Ethernet)."
}
```
:::

::: {.vblock data-type="microcheck" data-id="pi2-c4q"}
Which check tells you whether the Pi joined your router even if `labpi.local` does not resolve?

- Look for the Pi's lease in your router's DHCP device list and SSH to its IP
- Unplug power while the green LED is flashing
- Change the SSH port to 80

```json
{"answer": 0, "why": "Checking the router's DHCP list separates name-resolution (mDNS) issues from Wi-Fi or boot failures."}
```
:::

## Pick the right model and power supply

A **Raspberry Pi 5** handles heavier services and an optional SSD, while a **Pi Zero 2 W** makes a tiny low-power sensor gateway. Match the board with its **official rated power supply**—phone chargers often sag under load and trigger undervoltage warnings (`vcgencmd get_throttled` non-zero), which can corrupt writes on the microSD card.

**Takeaway:** Stable power comes before software troubleshooting.

## Keep a rebuildable note

Write down your hostname, user, DHCP reservation IP, and Imager settings in a local notes file (never commit Wi-Fi passwords to shared repos). A Pi you can rebuild in ten minutes is safe to experiment on.

::: {.vblock data-type="microcheck" data-id="pi2-c5q"}
Why reserve a fixed DHCP address for a headless Pi in your router?

- So the Pi keeps the same predictable LAN IP after reboots
- So the Pi can be reached from the public internet
- So SSH no longer needs authentication

```json
{"answer": 0, "why": "A DHCP reservation gives the Pi a stable local IP without hand-editing static network files on the card."}
```
:::

## Hardware (optional) and safety

**Offline path (no hardware):** Practice the Imager decisions, command output, and fault-finder right here on your phone.

**If you want real hardware (optional):** A Raspberry Pi 5 or Pi Zero 2 W, the **official rated power supply** for that model, and a microSD card. Always shut down cleanly (`sudo shutdown -h now`) before removing power, keep GPIO signals at **3.3 V** only, and keep the Pi on your **local network only**.

## Common mistake

Leaving a weak or default password on a headless Pi reachable on the network. Use SSH keys from day one, or at minimum a unique strong password, and verify login with a second terminal before locking anything down.
