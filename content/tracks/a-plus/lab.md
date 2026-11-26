---
{
  "title": "Lab: identify, test and document a PC like a technician",
  "minutes": 90
}
---

## Goal

Inspect a computer, identify its components, run the standard diagnostic commands, and write a support ticket using the CompTIA troubleshooting method.

## Safety and scope

Use a **spare or your own PC** (or the virtual hardware view of a VM if you have no spare machine). Power it off and unplug it before opening a case, and ground yourself on bare metal. Do not open a power supply. Do not touch a PC that belongs to someone else without permission.

## Steps

1. **Inventory.** Record CPU, RAM amount and type, storage type and size, motherboard model, GPU, and PSU wattage. Use the label inside the case or system information (`msinfo32`, `Get-ComputerInfo`, `lscpu`, `free -h`, `lsblk`).
2. **Photograph** the inside before touching anything. Identify the 24-pin, CPU power and SATA connectors.
3. **Firmware.** Enter the UEFI setup and note boot mode, Secure Boot, TPM and virtualization settings.
4. **Network.** Run `ipconfig /all` (or `ip addr`), `ping` the gateway, `nslookup` a name, and `tracert` or `traceroute` to a public site. Say what each result proves.
5. **Health.** Check disk SMART status, temperatures and the system event log for errors.
6. **Fault drill.** Have a friend (or yourself, in a VM) introduce one harmless fault such as a disconnected network cable or a wrong boot order.
7. **Ticket.** Write it using the six steps: identify, theory, test, plan and implement, verify and prevent, document.

## Check your result

- Your inventory matches the machine and is complete.
- The ticket names the symptom, the evidence for your theory, the fix and the verification.
- You can state which connector powers the board and which the CPU.

## Clean up

Reassemble carefully, restore the original settings, and keep the ticket as a template.
