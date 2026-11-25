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
        "Deletes the live ISO",
        "Enters the newly installed system so you can configure it"
      ],
      "answer": 2,
      "explanation": "It changes root into the mounted new system with the needed pseudo-filesystems available."
    },
    {
      "question": "What command installs the base system onto the mounted target?",
      "options": [
        "pacstrap",
        "apt install",
        "rsync"
      ],
      "answer": 0,
      "explanation": "pacstrap installs packages into a new root."
    },
    {
      "question": "Why generate an fstab with UUIDs?",
      "options": [
        "UUIDs are faster",
        "Device names can change between boots",
        "Required by GRUB"
      ],
      "answer": 1,
      "explanation": "UUIDs identify filesystems reliably."
    },
    {
      "question": "What is the authoritative guide while installing?",
      "options": [
        "A video from years ago",
        "Memory",
        "The current Arch Wiki Installation guide"
      ],
      "answer": 2,
      "explanation": "Steps and commands evolve, so use the maintained document."
    },
    {
      "question": "What is archinstall?",
      "options": [
        "An official guided installer script",
        "A virus scanner",
        "A kernel"
      ],
      "answer": 0,
      "explanation": "archinstall automates many of the manual steps."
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

## Practice

1. Write your own partition plan with sizes and mount points.
2. Explain what `genfstab` and `arch-chroot` each do.
3. Snapshot the VM after the first successful boot and label it.

## Common mistake

Formatting the wrong disk. Check `lsblk` and sizes before every `mkfs`. Practise in a VM where a mistake costs nothing.
