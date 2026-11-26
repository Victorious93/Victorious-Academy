---
{
  "id": 10,
  "title": "Disks, mounts, LVM and logs",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why does /etc/fstab usually reference UUIDs?",
      "options": [
        "Device names such as /dev/sdb can change between boots",
        "UUIDs are shorter",
        "Only UUIDs are valid"
      ],
      "answer": 0,
      "explanation": "UUIDs identify a filesystem reliably regardless of discovery order."
    },
    {
      "question": "Which command shows free space per mounted filesystem?",
      "options": [
        "ls -l",
        "df -h",
        "ps aux"
      ],
      "answer": 1,
      "explanation": "df reports usage per filesystem. du reports usage of directories."
    },
    {
      "question": "Why is RAID not a backup?",
      "options": [
        "It is too slow",
        "It cannot use SSDs",
        "It replicates deletion and corruption across disks"
      ],
      "answer": 2,
      "explanation": "Redundancy protects against drive failure, not against mistakes, malware or software bugs."
    },
    {
      "question": "What is a sensible check after editing /etc/fstab?",
      "options": [
        "sudo mount -a before rebooting",
        "Reboot immediately",
        "Delete the file"
      ],
      "answer": 0,
      "explanation": "mount -a tests the entries and shows errors while you can still fix them."
    },
    {
      "question": "What does journalctl -p err -b show?",
      "options": [
        "Only kernel panics from last year",
        "Error-level messages since the current boot",
        "The package list"
      ],
      "answer": 1,
      "explanation": "-p filters by priority and -b limits to the current boot."
    },
    {
      "question": "What does the noexec mount option do?",
      "options": [
        "Makes it read-only",
        "Encrypts it",
        "Prevents running programs from that filesystem"
      ],
      "answer": 2,
      "explanation": "It is a simple hardening option for temporary or removable storage."
    },
    {
      "question": "What does lvextend -r do?",
      "options": [
        "Also resizes the filesystem after extending the volume",
        "Removes the volume",
        "Repairs the disk"
      ],
      "answer": 0,
      "explanation": "The -r option resizes the filesystem along with the logical volume."
    }
  ]
}
---

## In plain words

A disk is a warehouse: partitions are the rooms, the filesystem is the shelving plan, and mounting attaches a room to the building. Logs are the security camera footage you review when something goes missing.

## Learn

Storage on Linux moves through layers. A physical drive appears as a **block device** such as `/dev/sda` or `/dev/nvme0n1`. It is divided into **partitions** (`/dev/sda1`), each formatted with a **filesystem** (ext4, XFS, Btrfs, FAT32, NTFS) and then **mounted** onto a directory. `lsblk` shows the devices and their mount points, `df -h` shows free space per filesystem, `du -sh dir` shows how much a directory uses, and `findmnt` shows the mount tree.

The file `/etc/fstab` lists filesystems to mount at boot. Identify devices there by **UUID** (`blkid` shows them) rather than `/dev/sdX` names, which can change between boots. A bad fstab entry can stop a machine booting normally, so test with `sudo mount -a` after editing, before you reboot.

**LVM** adds a flexible layer: physical volumes are pooled into a volume group, and logical volumes carved from it can later be resized. It trades a little complexity for the ability to grow storage without repartitioning. **RAID** (for example via mdadm) combines disks for redundancy or speed; remember that RAID is not a backup, because it faithfully replicates deletions and corruption.

Logs close the loop. Classic text logs live in `/var/log`, and systemd's journal is queried with `journalctl`: `journalctl -p err -b` shows errors since the current boot, and `journalctl -f` follows live.

## Worked example

```bash
lsblk -f                 # devices, filesystems, UUIDs, mount points
df -h                    # space per mounted filesystem
sudo du -xh /var --max-depth=1 | sort -h | tail
journalctl -p err -b --no-pager | tail
```

## Going deeper: filesystems, SMART and LVM in practice

**Choosing a filesystem:** ext4 is the dependable default; XFS excels with large files and big servers; Btrfs and ZFS add snapshots, checksums and built-in volume management. Never run `fsck` on a mounted filesystem. Mount options shape behaviour: `noexec` stops programs running from a volume, `nosuid` ignores setuid bits, `ro` mounts read-only; these are cheap hardening for `/tmp` or removable media.

**Drive health:** `sudo smartctl -a /dev/nvme0` (from `smartmontools`) reports wear, reallocated sectors and error counts. A rising count of reallocated sectors on an HDD is a reason to replace the drive and restore from backup, not to wait.

**LVM, step by step.** Create a physical volume (`pvcreate /dev/sdb`), a volume group (`vgcreate data /dev/sdb`), then a logical volume (`lvcreate -L 20G -n projects data`), and format it. To grow it later: `lvextend -r -L +10G /dev/data/projects`, where `-r` also resizes the filesystem. Check with `pvs`, `vgs` and `lvs`. Swap is simply space the kernel can use when RAM is short; `swapon --show` lists it, and `free -h` shows whether you are actually using it. Heavy swapping is a symptom, so look for the memory hog instead of just adding swap.

## Practice

1. Find the three largest directories under `/var` on your system.
2. Create a 100 MB file image, put a filesystem on it and mount it on a loop device in a VM: `truncate -s 100M disk.img; mkfs.ext4 disk.img; sudo mount -o loop disk.img /mnt`. Unmount it when done.
3. State why a mirrored RAID does not replace your backup plan.

## Common mistake

Running `mkfs` or `dd` on the wrong device. Always confirm the device with `lsblk` and the size, and read the command back to yourself before pressing Enter. These commands erase data without asking.
