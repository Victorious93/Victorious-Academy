---
{
  "id": 6,
  "title": "Maintenance, breakage and recovery",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does a .pacnew file indicate?",
      "options": [
        "A new package",
        "A virus",
        "A new default config shipped while you had modified your own copy"
      ],
      "answer": 2,
      "explanation": "Pacman does not overwrite your edited config and saves the new default for you to merge."
    },
    {
      "question": "Why keep the linux-lts kernel installed?",
      "options": [
        "It gives you a fallback boot if the latest kernel causes problems",
        "It is faster",
        "It is required for pacman"
      ],
      "answer": 0,
      "explanation": "A second kernel is a simple safety net."
    },
    {
      "question": "What is the first step to repair a system that will not boot?",
      "options": [
        "Reinstall from scratch",
        "Boot a live USB, mount and arch-chroot into it",
        "Delete /etc"
      ],
      "answer": 1,
      "explanation": "Chrooting lets you use the installed system's tools to fix it."
    },
    {
      "question": "What is a good reason not to clear the pacman cache aggressively?",
      "options": [
        "It speeds up reboot",
        "It holds passwords",
        "It holds older package versions you can downgrade to"
      ],
      "answer": 2,
      "explanation": "Downgrading often requires the previous package file."
    },
    {
      "question": "What command regenerates the initramfs?",
      "options": [
        "mkinitcpio -P",
        "systemctl restart",
        "ls -l"
      ],
      "answer": 0,
      "explanation": "mkinitcpio builds initramfs images for installed kernels."
    },
    {
      "question": "What does snap-pac with Snapper provide?",
      "options": [
        "Faster downloads",
        "Automatic snapshots before and after pacman transactions",
        "Package signing"
      ],
      "answer": 1,
      "explanation": "Snapshots allow a quick rollback after a bad update."
    },
    {
      "question": "What does paccache -r do?",
      "options": [
        "Deletes all packages",
        "Updates the keyring",
        "Trims the cache, keeping recent versions of each package"
      ],
      "answer": 2,
      "explanation": "It removes older cached versions to save space."
    }
  ]
}
---

## In plain words

Maintaining a rolling system is like servicing a car you drive every day: small regular check-ups and a spare key mean a breakdown is a nuisance, not a disaster.

## Learn

Arch rarely breaks on its own; it breaks when updates are ignored, partially applied, or interrupted. A small routine prevents nearly all pain.

**Before updating**, read the Arch news (archlinux.org/news) for manual intervention notices. **Update with** `pacman -Syu` and do not interrupt it. **After updating**, look for **.pacnew** files: when you changed a config file and the package ships a new default, pacman saves the new version as `file.pacnew` and leaves yours alone. Merge differences with `pacdiff` (in `pacman-contrib`). Reboot after kernel or core library updates, because the running kernel's modules may no longer match the installed ones.

**Safety nets.** Keep the `linux-lts` kernel installed as a fallback boot entry. Use Btrfs snapshots (with a tool such as Snapper or Timeshift) or backups so you can roll back. Keep a live USB available.

**Recovery.** If the system will not boot after an update: boot the live ISO, mount your root and boot partitions, `arch-chroot` into the system, and repair. Typical fixes: reinstall the kernel (`pacman -S linux`), regenerate the initramfs (`mkinitcpio -P`), reinstall the bootloader, or downgrade a package from the cache (`pacman -U /var/cache/pacman/pkg/pkg-old-version.pkg.tar.zst`). That cache is exactly why you should not clear it aggressively.

## Worked example

After a Wednesday update: the screen goes black. Boot the live ISO, mount the partitions, run `arch-chroot /mnt`, check `journalctl -b -1 -p err` for the previous boot, find the failing GPU driver, downgrade it from the cache, rebuild the initramfs, exit, reboot. Total: ten minutes, no reinstall.

## Going deeper: snapshots, audits and a weekly routine

On Btrfs, take a **snapshot before every update**: Snapper together with `snap-pac` creates pre and post snapshots around each pacman transaction automatically, and a snapshot-aware bootloader entry lets you boot a previous state. This turns a bad update into a thirty-second rollback.

A weekly routine keeps the system healthy: read the Arch news, run `checkupdates` (from pacman-contrib) to preview, update with `pacman -Syu`, merge `.pacnew` files with `pacdiff`, check `systemctl --failed` and `journalctl -p err -b`, trim the cache with `paccache -r` (keeps the last three versions of each package), and review orphans with `pacman -Qdt`. Run `arch-audit` to check installed packages against known security advisories. Write down anything unusual in your notes; a one-line log of "date, what changed, what broke" is the cheapest debugging tool you will ever own. If you manage several Arch machines, keep their package lists side by side and diff them occasionally, so you notice when one has drifted from the others.

## Practice

1. Install `linux-lts` and confirm the bootloader lists it.
2. Create a deliberate breakage in a VM (remove `/boot/vmlinuz-linux`), then recover using the live ISO.
3. Find and merge any `.pacnew` files on your system.

## Common mistake

Updating a laptop at 5% battery or over a weak connection and powering off mid-upgrade. Update when you can finish, and stay near power.
