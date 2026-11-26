---
{
  "id": 2,
  "title": "Headless setup: image, SSH and first boot",
  "tier": "Beginner",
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

## In plain words

Setting up headless is like moving into a flat before the furniture arrives: you give the Pi its name, its door key and the Wi-Fi password in advance, so it can let you in the moment it boots.

## Learn

"Headless" means no monitor, keyboard or mouse. It is the normal way to run a Pi because it works from your laptop over the network. The tool is **Raspberry Pi Imager**, which writes the operating system to the card and lets you **preconfigure** the hostname, a user name and password, your Wi-Fi network and, importantly, **SSH access**, before the first boot. Avoid the old default `pi` / `raspberry` login: choose your own user and a strong password or, better, an SSH public key.

After inserting the card and powering on, wait a minute or two for the first boot, then find the Pi. Try `ssh youruser@hostname.local` (name discovery through mDNS), or look in your router's device list for its address. On first login run:

```bash
sudo apt update && sudo apt full-upgrade -y
sudo raspi-config        # locale, time zone, interface options, expand filesystem
sudo reboot
```

Then verify: `hostnamectl`, `ip -br addr`, `vcgencmd measure_temp` (CPU temperature) and `vcgencmd get_throttled` (a value of `0x0` means no undervoltage or throttling has been recorded). Keep the card's image and your settings written in a notes file; a Pi that you cannot rebuild from notes is a Pi you fear to touch.

## Worked example

Prepare a card for a Pi Zero 2 W: choose the OS, set hostname `labpi`, create a user, enter your Wi-Fi details and country, enable SSH with your public key, write the card, boot, and connect with `ssh labpi.local`. If it does not appear, check that you used the correct Wi-Fi band and spelling, and that your router allows the device to connect.

## Going deeper: when the Pi does not show up

Work from the bottom up, like network troubleshooting. Is the **power LED** lit and is a green activity LED flickering (the card is being read)? If not, re-seat the card and try a different supply. Does the Pi join the network? Check your router's device list for the hostname; if it is missing, the Wi-Fi details or country setting are the usual cause, and a **network cable** is a quick way to rule Wi-Fi out. Can you resolve the name? Use the IP address directly instead of `.local`. Does SSH answer? `ssh -v user@address` prints exactly where the connection fails. If all else fails, attach a monitor, because boot messages usually name the problem.

## Practice

1. Write a card using Imager with a non-default user and key-based SSH.
2. After boot, record the output of `vcgencmd get_throttled`.
3. Reserve a fixed address for the Pi in your router (a DHCP reservation) and note it.

## Common mistake

Leaving a default or weak password on a Pi that is reachable from the network. Bots scan for exactly that. Use keys, or at least a unique strong password.
