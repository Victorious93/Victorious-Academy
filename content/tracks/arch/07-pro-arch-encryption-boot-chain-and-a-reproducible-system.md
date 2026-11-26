---
{
  "id": 7,
  "title": "Pro Arch: encryption, boot chain and a reproducible system",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does LUKS protect against?",
      "options": [
        "Someone reading the disk after the machine is off or stolen",
        "Malware running while unlocked",
        "Network attacks"
      ],
      "answer": 0,
      "explanation": "Full-disk encryption is protection for data at rest."
    },
    {
      "question": "Why back up the LUKS header?",
      "options": [
        "It speeds up boot",
        "A damaged header can make the encrypted data unrecoverable",
        "It is optional decoration"
      ],
      "answer": 1,
      "explanation": "The header holds key slots; without it the volume cannot be unlocked."
    },
    {
      "question": "What is the point of a package list kept in Git?",
      "options": [
        "Saving disk space",
        "Hiding software",
        "Reproducing your system on another machine"
      ],
      "answer": 2,
      "explanation": "A recorded package list makes rebuilds consistent."
    },
    {
      "question": "Why test backups by restoring?",
      "options": [
        "An untested backup may not actually work",
        "Backups are faster that way",
        "It deletes old backups"
      ],
      "answer": 0,
      "explanation": "Restore tests prove the backup is usable."
    },
    {
      "question": "What does the initramfs need to unlock an encrypted root?",
      "options": [
        "A web browser",
        "The proper encryption hook so it can ask for the passphrase",
        "A second kernel"
      ],
      "answer": 1,
      "explanation": "The early boot environment must unlock the volume before the real root can mount."
    },
    {
      "question": "What does binding a LUKS key to the TPM protect against?",
      "options": [
        "All malware",
        "Network attacks",
        "Disk theft, but not someone booting your intact machine"
      ],
      "answer": 2,
      "explanation": "It unlocks only in a trusted boot state."
    },
    {
      "question": "What does an archinstall configuration file provide?",
      "options": [
        "A repeatable, version-controlled description of an install",
        "A faster kernel",
        "Free storage"
      ],
      "answer": 0,
      "explanation": "You can reinstall consistently from it."
    }
  ]
}
---

## In plain words

Encryption is a safe for your data and a recovery plan is the spare combination. A safe whose combination you cannot recover is just a heavy box.

## Learn

Once you can install and repair Arch, the professional questions are about **trust**, **reproducibility** and **recovery**.

**Disk encryption.** Full-disk encryption with **LUKS** (via `cryptsetup`) protects data at rest if the machine is lost or stolen. The usual layout encrypts the root partition and keeps a small unencrypted boot partition (or encrypts that too with a more advanced bootloader setup). The initramfs must contain the `encrypt` or `sd-encrypt` hook so it can ask for the passphrase and unlock the volume before the real root is mounted. Always back up the LUKS header and know your recovery passphrase; a corrupt header with no backup means the data is gone.

**Boot chain.** With UEFI you can use systemd-boot or GRUB, and optionally **Secure Boot** with your own keys and **unified kernel images** (the kernel, initramfs and command line in a single signed file). These raise the bar against tampering but need careful key management, so practise in a VM.

**Reproducibility.** Keep your package list (`pacman -Qqe > packages.txt`), dotfiles and notes in Git, and consider a post-install script that rebuilds your environment. Use backups (`restic`, `borg`, or snapshots) with a tested restore, because an untested backup is a hope, not a backup.

**Hardening.** Minimal packages, a firewall, no unnecessary services, regular updates, and `arch-audit` to check installed packages against known advisories.

## Worked example

In a VM, install Arch with an encrypted root. Boot, enter the passphrase, then run `lsblk -f` and verify the root sits on a mapped crypt device. Back up the header with `cryptsetup luksHeaderBackup` and store it elsewhere. Then simulate disaster by restoring it.

## Going deeper: Btrfs layout, TPM unlocking and repeatable installs

A common **Btrfs subvolume layout** places the system in `@` and home in `@home`, so you can snapshot and roll back the system without touching your files. Combine it with LUKS encryption: modern `cryptsetup` uses **LUKS2**, and recent versions use the Argon2id key derivation by default [Likely, check your version]. For convenience, `systemd-cryptenroll` can bind an unlock key to the machine's **TPM2** so a trusted boot unlocks the disk, with a passphrase kept as recovery. Understand the trade-off: it protects against someone stealing the disk, not against someone who boots your intact machine.

For repeatable installs, `archinstall` accepts a **configuration file** that describes disk layout, packages and settings, which you can keep in Git. Together with your package list and dotfiles, this lets you rebuild a laptop from scratch in under an hour. Test the whole restore path on a VM twice a year: install from your config, restore your data from backup, and check everything works. Document the recovery passphrase location separately from the machine.

## Practice

1. Write the restore procedure for your system as a numbered list and test it.
2. Export your package list and rebuild a second VM from it.
3. Explain why encryption does not protect you from malware running while the disk is unlocked.

## Common mistake

Encrypting a disk and never testing recovery. Verify that you can unlock from the live ISO with your passphrase and restore the header before relying on it.
