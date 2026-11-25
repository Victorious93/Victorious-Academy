---
{
  "id": 3,
  "title": "pacman: install, query, remove and keep the system consistent",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does pacman -Syu do?",
      "options": [
        "Searches for packages",
        "Refreshes the database and upgrades the entire system",
        "Removes unused packages"
      ],
      "answer": 1,
      "explanation": "This is the standard full update."
    },
    {
      "question": "Why avoid pacman -Sy followed by installing one package?",
      "options": [
        "It is slower",
        "It deletes the cache",
        "It can create a partial upgrade with mismatched libraries"
      ],
      "answer": 2,
      "explanation": "Arch expects the whole system to move forward together."
    },
    {
      "question": "Which command shows which package owns a file?",
      "options": [
        "pacman -Qo /usr/bin/htop",
        "pacman -Ss htop",
        "pacman -Sc"
      ],
      "answer": 0,
      "explanation": "-Qo queries ownership of an installed path."
    },
    {
      "question": "What does pacman -Rns do?",
      "options": [
        "Reinstalls",
        "Removes the package, unneeded dependencies and its config files",
        "Searches"
      ],
      "answer": 1,
      "explanation": "-n removes saved configuration, -s removes dependencies no longer required."
    },
    {
      "question": "Signature errors often point to what?",
      "options": [
        "A broken monitor",
        "Too much RAM",
        "An outdated archlinux-keyring"
      ],
      "answer": 2,
      "explanation": "Updating the keyring package resolves many signature failures."
    }
  ]
}
---

## In plain words

pacman is a very fussy but very reliable warehouse manager. Ask clearly, with the right letter, and it keeps everything consistent; ask for half an update and it will let you make a mess.

## Learn

pacman is small, fast and very consistent once you see its pattern: the **uppercase letter** chooses the operation and **lowercase letters** modify it.

- **-S** sync (install from repositories): `pacman -S pkg`; `-Ss word` searches; `-Si pkg` shows repository info.
- **-Syu** refresh the package database and upgrade the entire system. This is the standard update command.
- **-R** remove: `-Rs` also removes dependencies no longer needed; `-Rns` also removes the package's saved config files.
- **-Q** query installed packages: `-Qi pkg` info, `-Ql pkg` files, `-Qo /path` which package owns a file, `-Qe` explicitly installed, `-Qdt` orphans.
- **-U** install a local package file.

**Never run partial upgrades.** On Arch, packages are built against each other's current versions. Installing a new package with `pacman -Sy pkg` (refresh only, then install) or upgrading only some packages can leave you with mismatched libraries and a broken system. Use `pacman -Syu`, then install.

Configuration lives in `/etc/pacman.conf`; mirrors in `/etc/pacman.d/mirrorlist`. The `reflector` tool can pick fast mirrors. The package cache grows over time: `paccache` (from `pacman-contrib`) trims old versions. If signature errors appear, the cause is usually an outdated `archlinux-keyring`; update that package first, as the Wiki describes.

## Worked example

```bash
sudo pacman -Syu                 # full upgrade
pacman -Ss "^htop$"              # exact name search
sudo pacman -S htop
pacman -Qi htop | head
pacman -Qo /usr/bin/htop
sudo pacman -Rns htop
pacman -Qdt                      # orphans you may review
```

## Going further: reading a pacman transaction

Before pressing Y at a pacman prompt, read what it says. The list of **packages to be upgraded** shows old and new versions, and a large jump in a core library (such as `glibc` or the kernel) is a reason to be near power and to reboot afterwards. The **total download size** and **net upgrade size** tell you whether you have enough disk space. Warnings mention files that already exist, which usually points to a package installed outside pacman or a leftover from an old version.

Hooks run after the transaction and do work such as rebuilding the initramfs or updating the font cache, and their output is part of the update, so scroll back if something looks off. If an update fails halfway, do not reboot. Run `pacman -Syu` again, read the error, and fix the cause (a full disk, a failed signature, a mirror problem) before you continue. Keep `/var/log/pacman.log` in mind: it records every transaction with a timestamp, which is exactly what you need to answer "what changed yesterday?".

## Practice

1. List your explicitly installed packages with `pacman -Qe`; recognise every entry.
2. Find which package owns `/etc/pacman.conf`.
3. Explain why `pacman -Sy htop` is discouraged.

## Common mistake

Removing a package with `-Rdd`, which skips dependency checks, to "force" something. That is exactly how base libraries disappear.
