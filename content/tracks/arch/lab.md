---
{
  "title": "Lab: install Arch in a VM and write your rebuild notes",
  "minutes": 150
}
---

## Goal

Install Arch Linux in a virtual machine following the current official Installation guide, then prove you can rebuild and maintain it. The notes you produce are the real result.

## Safety and scope

Use a **virtual machine with a blank virtual disk**. Never practise partitioning commands on a disk that holds data. Open the current Arch Wiki Installation guide beside this lab and follow it for exact commands.

## Steps

1. **Plan.** Write your partition plan (EFI 1 GiB, root) and the packages you intend to install.
2. **Install** the base system, microcode, a network manager, a bootloader and a text editor. Record every command you actually ran.
3. **First boot checks.** Run `systemctl --failed`, `lsblk -f`, `ip -br addr`, `timedatectl`. All should look healthy.
4. **User and sudo.** Create a normal user in `wheel`, enable sudo with `visudo`, and lock root's password.
5. **Update properly.** Run `pacman -Syu`. Read the output. Check for `.pacnew` files with `pacdiff`.
6. **Record state.** `pacman -Qqe > packages.txt`. Copy `packages.txt` and your command list to your host.
7. **Break and repair.** Snapshot the VM. Delete `/boot/vmlinuz-linux`, reboot (it will fail), boot the live ISO, `arch-chroot` in, reinstall the kernel with pacman, and boot again.
8. **Rebuild test.** Delete the VM and rebuild a second one using only your notes. Time it.

## Check your result

- The second build reaches a working boot from notes alone.
- You can explain why partial upgrades are unsupported and show the command you use instead.
- Your repair log lists the symptom, evidence, fix and verification.

## Clean up

Keep the notes and package list in a Git repository. Delete spare VMs and ISO files you no longer need.
