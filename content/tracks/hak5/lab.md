---
{
  "title": "Lab: a visible payload workflow and a defender control",
  "minutes": 120
}
---

## Goal

Practise the full professional cycle on equipment you own: write and review a harmless visible payload on paper or in a VM, then build and test the defender's control that limits such devices.

## Safety and scope

Use only a **disposable VM or spare computer that you own**. The payload must only type one visible line into a text editor. No device is required for the planning steps; if you have a keystroke device, use only your own test machine. Never plug a device into a computer you do not control.

## Steps

1. **Authorisation file.** Write what you own, what is in scope and what is not.
2. **Payload.** Write the marker payload from lesson 3 with a comment header (author, date, purpose, target, expected visible result). Read it aloud and predict the exact result.
3. **Review.** Use your checklist: what does it type, which keys does it press, what does it open, what could it change, how do I undo it?
4. **Test (optional).** With a device and a VM, run it against a text editor already open, record the result and restore the snapshot.
5. **Defence on Linux.** In a Linux VM install `usbguard`, generate an initial policy for current devices with `usbguard generate-policy`, review it, then attach a *new* virtual USB device and observe that it is not allowed until you permit it (`usbguard list-devices`).
6. **Defence on Windows (alternative).** Use a Windows VM with Group Policy device installation restrictions, and read the event recorded when a device is recognised.
7. **Detect.** Write down the log line or event that proves a new device appeared, and what alert you would create.
8. **Report.** Write three sentences: what the threat is, which control reduced it, and what remains.

## Check your result

- The payload is short, visible and harmless, and the review checklist is complete.
- The new device is blocked or flagged until you allow it.
- You can name one limitation of device allow-listing.

## Clean up

Restore the VM snapshot, remove test rules, and store the payload and notes in a version-controlled folder.
