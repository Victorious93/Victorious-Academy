---
{
  "id": 4,
  "title": "Configuring the system: systemd, networking and users",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which tool sets the hostname on a systemd system?",
      "options": [
        "hostnamectl",
        "ifconfig",
        "mkfs"
      ],
      "answer": 0,
      "explanation": "hostnamectl reads and sets the system hostname."
    },
    {
      "question": "What is a problem with running two network managers on one interface?",
      "options": [
        "It speeds up Wi-Fi",
        "They conflict over the interface configuration",
        "It is required by Arch"
      ],
      "answer": 1,
      "explanation": "Two managers each try to configure the same link and fight."
    },
    {
      "question": "What does systemctl enable --now do?",
      "options": [
        "Deletes the service",
        "Reboots",
        "Enables at boot and starts it immediately"
      ],
      "answer": 2,
      "explanation": "--now adds an immediate start to the enable action."
    },
    {
      "question": "Which group commonly grants sudo on Arch?",
      "options": [
        "wheel",
        "users",
        "sysadmin"
      ],
      "answer": 0,
      "explanation": "The sudoers file is usually configured to allow members of wheel."
    },
    {
      "question": "Why keep notes of your own changes?",
      "options": [
        "Arch requires it",
        "You can rebuild or debug your system from them",
        "They speed up the CPU"
      ],
      "answer": 1,
      "explanation": "On a self-assembled system your notes are the documentation."
    },
    {
      "question": "What do you use if the graphical desktop breaks?",
      "options": [
        "Reinstall at once",
        "Disconnect the power",
        "A text console such as Ctrl+Alt+F3"
      ],
      "answer": 2,
      "explanation": "You can log in on a virtual console and repair it."
    },
    {
      "question": "Why keep dotfiles in Git?",
      "options": [
        "To rebuild your environment quickly",
        "To make the kernel faster",
        "Arch requires it"
      ],
      "answer": 0,
      "explanation": "Version control makes your setup reproducible."
    }
  ]
}
---

## In plain words

After installation you have an empty room. You pick one network manager, one firewall and one desktop, add them deliberately and write down what you did.

## Learn

A fresh Arch system is deliberately bare, so after the install you configure each layer with a standard tool.

- **Time and locale:** `timedatectl set-timezone Region/City`, `localectl`, and `hostnamectl set-hostname name`.
- **Users:** create an unprivileged user (`useradd -m -G wheel name`) and enable sudo for the `wheel` group with `visudo`.
- **Networking:** choose one manager. **NetworkManager** is friendly for laptops and Wi-Fi. **systemd-networkd** with **systemd-resolved** is lean and good for servers and VMs. Running two managers on the same interface causes conflicts, so enable one and disable the other.
- **Services:** `systemctl enable --now service` starts and enables at boot.
- **Firewall:** install and enable one (`nftables`, `ufw`, or `firewalld`) with a default-deny inbound rule.
- **Audio, graphics, desktop:** each is a small group of packages; install a driver for your GPU, a display server or compositor, and a desktop or window manager. Add only what you will use.

Maintain a plain text file of every deliberate change you make, ideally in a Git repository of your dotfiles and notes. Rebuilding a machine from your own notes teaches more than any tutorial.

## Worked example

Set up wired networking with systemd-networkd by creating `/etc/systemd/network/20-wired.network` with `[Match] Name=en*` and `[Network] DHCP=yes`, then `systemctl enable --now systemd-networkd systemd-resolved`. Check with `networkctl` and `resolvectl status`.

## Going further: a clean first-hour checklist

After the first successful boot, work through the same short list every time so that nothing is forgotten. Update the system with `pacman -Syu` and reboot if the kernel changed. Confirm the clock with `timedatectl` and the hostname with `hostnamectl`. Create your normal user, test `sudo`, then **lock the root account's password login** if you do not need it (`passwd -l root`) so that the only way to administrative power is your own account. Enable a firewall with a default-deny inbound policy and add rules only for services you deliberately run. Install `man-db` and `man-pages` so documentation works offline, and `pacman-contrib` for `paccache` and `pacdiff`. Finally, record every package and setting in your notes, because on Arch the notes *are* the system's documentation.

Verify the result: `systemctl --failed` should list nothing, `ss -tulpn` should show only services you recognise, and `journalctl -p warning -b` should have no unexplained entries. A habit of ending each configuration session with those three commands catches most mistakes before they become mysteries.

## Going deeper: choosing and building a desktop

A desktop is a stack of choices. The **display server** is either X11 or Wayland, and most modern environments favour Wayland. A **desktop environment** (KDE Plasma, GNOME, Xfce) is complete and friendly; a **window manager or compositor** (i3, Sway, Hyprland) is lean and keyboard-driven but needs more configuration. Add a **display manager** to log in, **PipeWire** for audio, **NetworkManager** for laptop networking, and the right **GPU driver** (Mesa for most Intel and AMD GPUs, vendor drivers for NVIDIA). Install `linux-firmware` so hardware loads its firmware, and fonts so text looks right.

On a laptop add power management (`power-profiles-daemon` or `tlp`) and check suspend. Keep your **dotfiles** (shell, editor, window manager settings) in a Git repository so you can rebuild your environment in minutes. Introduce changes one at a time and test, because a graphical failure is harder to diagnose than a failed service. If the desktop breaks, you can still log in on a text console with Ctrl+Alt+F3 and repair it there.

## Practice

1. Set a hostname and timezone and verify with `hostnamectl` and `timedatectl`.
2. Create a normal user, give sudo through wheel, and prove that logging in as root is no longer required.
3. List exactly which services start at boot with `systemctl list-unit-files --state=enabled`.

## Common mistake

Enabling both NetworkManager and systemd-networkd on the same interface. Choose one network manager per interface.
