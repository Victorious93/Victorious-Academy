---
{
  "id": 2,
  "title": "Installing Arch: the sequence and why each step exists",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does arch-chroot /mnt do?",
      "options": [
        "Mounts the internet",
        "Enters the newly installed system so you can configure it",
        "Deletes the live ISO"
      ],
      "answer": 1,
      "explanation": "It changes root into the mounted new system with the needed pseudo-filesystems available."
    },
    {
      "question": "What command installs the base system onto the mounted target?",
      "options": [
        "apt install",
        "rsync",
        "pacstrap"
      ],
      "answer": 2,
      "explanation": "pacstrap installs packages into a new root."
    },
    {
      "question": "Why generate an fstab with UUIDs?",
      "options": [
        "Device names can change between boots",
        "UUIDs are faster",
        "Required by GRUB"
      ],
      "answer": 0,
      "explanation": "UUIDs identify filesystems reliably."
    },
    {
      "question": "What is the authoritative guide while installing?",
      "options": [
        "A video from years ago",
        "The current Arch Wiki Installation guide",
        "Memory"
      ],
      "answer": 1,
      "explanation": "Steps and commands evolve, so use the maintained document."
    },
    {
      "question": "What is archinstall?",
      "options": [
        "A virus scanner",
        "A kernel",
        "An official guided installer script"
      ],
      "answer": 2,
      "explanation": "archinstall automates many of the manual steps."
    },
    {
      "question": "Why install the CPU microcode package?",
      "options": [
        "To load processor fixes early at boot",
        "To speed up the disk",
        "To enable Wi-Fi"
      ],
      "answer": 0,
      "explanation": "Microcode updates address stability and security issues."
    },
    {
      "question": "Which command installs systemd-boot on a UEFI system?",
      "options": [
        "mkfs.ext4",
        "bootctl install",
        "ping"
      ],
      "answer": 1,
      "explanation": "bootctl installs and manages systemd-boot."
    }
  ]
}
---

## In plain words

Installing Arch is assembling flat-pack furniture with the manual open. Each step is simple, and the order matters because later steps rest on earlier ones.

## Learn

Always follow the current Installation guide on the Arch Wiki as you type. What follows is the *shape* of the installation so that each step has a purpose. Practise in a VM first.

1. **Boot the live ISO** and verify the boot mode. `cat /sys/firmware/efi/fw_platform_size` exists on UEFI systems.
2. **Get network.** Ethernet usually works automatically; for Wi-Fi use `iwctl`. Test with `ping`.
3. **Sync the clock** (`timedatectl`).
4. **Partition** the disk with `fdisk` or `cfdisk`. A common UEFI layout is an EFI system partition (FAT32, mounted at /boot or /boot/efi), swap (optional), and a root partition (ext4 or Btrfs).
5. **Format and mount** the partitions (`mkfs.fat`, `mkfs.ext4`, `mount`).
6. **Install the base system** with `pacstrap -K /mnt base linux linux-firmware` plus a text editor and network tooling you need.
7. **Generate fstab** with `genfstab -U /mnt >> /mnt/etc/fstab`.
8. **Enter the new system** with `arch-chroot /mnt`, then set timezone, locale (`/etc/locale.gen`, `locale-gen`), hostname, root password, and a normal user.
9. **Install a bootloader** (GRUB or systemd-boot) and enable networking services.
10. **Reboot** and remove the installation medium.

There is also an official guided installer, `archinstall`, which automates these choices. Using it first is fine; doing the manual install later is where you learn what it automated.

## Worked example

In a VM with a blank disk, complete the install to the point of a working bootloader. After the first reboot, run `lsblk`, `ip -br addr` and `systemctl --failed`. A clean result means each stage worked.

## Going deeper: a concrete UEFI layout and bootloader choice

A simple, sound layout for a UEFI machine is a **1 GiB EFI system partition** (FAT32) and the rest as a root partition (ext4 or Btrfs), with swap as a file or small partition if wanted. Install the CPU **microcode** package for your processor (`intel-ucode` or `amd-ucode`) so that security and stability fixes load early.

For the bootloader, **systemd-boot** is small and simple on UEFI (`bootctl install`, then entries in `/boot/loader/entries/`), while **GRUB** is more flexible (`grub-install --target=x86_64-efi --efi-directory=/boot --bootloader-id=GRUB` and `grub-mkconfig -o /boot/grub/grub.cfg`). Whichever you use, verify the entry points to the right root partition (use a UUID) and that the initramfs and kernel paths exist. After the first reboot, run `bootctl status` or `efibootmgr` to confirm the firmware has a boot entry. Practise the install in a VM until you can finish without the guide open, then do it once on hardware. Keep the installation guide beside you for the real run, and tick off each step as you go; skipping the bootloader or fstab steps is the usual cause of a machine that installs and then will not start.

## Practice

1. Write your own partition plan with sizes and mount points.
2. Explain what `genfstab` and `arch-chroot` each do.
3. Snapshot the VM after the first successful boot and label it.

## Common mistake

Formatting the wrong disk. Check `lsblk` and sizes before every `mkfs`. Practise in a VM where a mistake costs nothing.
