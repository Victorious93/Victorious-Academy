---
{
  "id": 49,
  "title": "Raspberry Pi as a network endpoint",
  "level": 9,
  "visual": "14-embedded",
  "references": [
    "S97",
    "S98",
    "S99",
    "S337",
    "S338"
  ],
  "quiz": [
    {
      "question": "What should precede imaging a Pi's storage?",
      "options": [
        "Changing all GPIO pins",
        "Assuming every attached drive is empty",
        "Confirming the exact target and preserving needed data"
      ],
      "answer": 2,
      "explanation": "Writing an OS image replaces contents on the selected destination."
    },
    {
      "question": "Can unstable Pi power resemble network instability?",
      "options": [
        "No",
        "Only without Wi-Fi",
        "Yes"
      ],
      "answer": 2,
      "explanation": "Power and thermal faults can interrupt a networked service."
    },
    {
      "question": "Does a .local name prove device identity?",
      "options": [
        "No",
        "Yes",
        "Only for Raspberry Pi"
      ],
      "answer": 0,
      "explanation": "mDNS convenience does not replace authenticated identity."
    },
    {
      "question": "Raspberry Pi OS has just been written to a card with Imager's default settings. Is the SSH server running?",
      "options": [
        "Yes, always",
        "No, it is disabled by default until you enable it",
        "Only on a Pi 5"
      ],
      "answer": 1,
      "explanation": "Raspberry Pi OS disables the SSH server by default; Imager's Remote Access tab or raspi-config turns it on (reference S98)."
    },
    {
      "question": "What does a host key fingerprint identify?",
      "options": [
        "The SSH server",
        "Your user account",
        "The Wi-Fi network"
      ],
      "answer": 0,
      "explanation": "The host key identifies the server; your own key identifies you."
    },
    {
      "question": "Why is a fingerprint from ssh-keyscan alone not proof of identity?",
      "options": [
        "It uses MD5",
        "It only works on a LAN",
        "It cannot verify the keys it fetches, so an interceptor could substitute one"
      ],
      "answer": 2,
      "explanation": "The manual warns that ssh-keyscan cannot check authenticity; compare it with a fingerprint read locally (reference S337)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the lab, what exit status did ssh return after the server's host key changed?",
      "answer": [
        "255"
      ],
      "explanation": "It printed REMOTE HOST IDENTIFICATION HAS CHANGED and refused to log in, exiting 255."
    },
    {
      "question": "You know the Pi was reimaged and you have checked its new fingerprint on its console. What do you do with the old known_hosts entry?",
      "options": [
        "Turn off StrictHostKeyChecking for good",
        "Remove it with ssh-keygen -R and connect again",
        "Leave it; ssh will update it"
      ],
      "answer": 1,
      "explanation": "Remove only the stale entry after checking the new key; keep host-key checking on."
    },
    {
      "type": "multi",
      "question": "Which belong in the Pi's inventory record?",
      "options": [
        "Model, hostname, address and MAC",
        "The host key fingerprint read on the console",
        "The account password",
        "OS version and purpose"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "Record what identifies the device; never record passwords."
    }
  ]
}
---

## Learn

Identify a Pi model and its interfaces. Prepare a headless service host. Verify power, storage and network state before blaming software.

## A small computer with real operating responsibilities

A Raspberry Pi running Linux is a general-purpose network endpoint. Model capabilities differ: Ethernet, wireless bands, USB controllers, RAM and power requirements are not identical across the family. A Pi Zero 2 W can serve a small endpoint; a Pi 5 can support more demanding workloads, subject to memory, cooling and storage. Choose based on the actual task rather than a universal Pi recipe.

Use Raspberry Pi Imager and the official OS documentation to prepare storage. Confirm the selected destination before imaging because writing an OS image replaces existing contents. Configure a unique account and, for headless use, the intended hostname, wireless credentials and SSH access through the supported workflow. Do not assume old default credentials remain current.

Start with stable power, compatible storage and a known-good network connection. Undervoltage, overheating or storage faults can look like networking instability. Identify the model and OS, inspect interface state and verify the default route and resolver. A local console is valuable when initial remote access fails.

Use a DHCP reservation or an explicitly managed address rather than hoping a lease never changes. mDNS may make a hostname convenient on a local link, but it is not guaranteed across routed networks and is not authentication. Keep an inventory record containing model, hostname, address, MAC, OS version and purpose.

## Worked procedure

After installing and booting the Pi with the official setup workflow, use its console:

```bash
cat /etc/os-release
ip -br address
ip route
hostname
```

Verify its address before connecting from the admin computer. Use `ssh YOUR_USER@PI_ADDRESS` with your real configured user and observed address; those uppercase words are replacement fields, not defaults. Verify the SSH host key through a trusted local view before accepting a changed identity.

## Turn SSH on, then check who answered

Raspberry Pi OS ships with its SSH server switched off (reference S98). You turn it on before first boot in Raspberry Pi Imager, under **Customisation > Remote Access > Enable SSH**, or later on the Pi itself with `sudo raspi-config` and then **Interfacing Options > SSH**. On the Pi, `hostname -I` prints its addresses, and on a network where mDNS works the default name `raspberrypi.local` also reaches it.

The first time you connect, `ssh` shows a security warning and asks whether to continue, and you see it only once (reference S98). That one question is the whole of SSH's protection against a machine that pretends to be your Pi. A **host key** is the key pair that identifies the SSH server itself, not you. Its **fingerprint** is a short hash of the public half, and `ssh-keygen -l` prints it, using SHA-256 unless you ask for another hash (reference S338). If you type `yes` without comparing that fingerprint with one you read on the Pi's own screen, you have trusted whatever answered on that address.

`ssh-keyscan` collects host keys over the network, which is handy for filling a `known_hosts` file, but its manual warns that it cannot check the keys it fetches: an attacker who can intercept the traffic could hand it their own key (reference S337). So a scan is only as good as the comparison you make afterwards with a fingerprint read locally. On a Pi with a monitor and keyboard attached, the local reading is:

```sh
ssh-keygen -l -f /etc/ssh/ssh_host_ed25519_key.pub
```

## Worked example

No Raspberry Pi was available when this lesson was revised, so the lab below uses the course's network namespaces instead. `vn-server` plays the Pi and runs a real OpenSSH server, `vn-client` plays your admin computer, and the router between them is the network you do not fully control. The lab uses the root account because the namespaces are disposable. On a real Pi, sign in as your own account with a key.

Run this as root in the disposable VM from the `labkit` directory. It makes a host key for the server, compares the fingerprint read on the server with the one offered over the network, collects a baseline over the checked connection, and then replaces the server's host key, as reimaging a Pi does:

```sh
python3 labs/netlab.py up
W=$(mktemp -d /root/vn-ssh.XXXX)
ssh-keygen -q -t ed25519 -N '' -f $W/host_ed25519 -C vn-server-host
ssh-keygen -q -t ed25519 -N '' -f $W/client_key -C lab-client
cp $W/client_key.pub $W/authorized_keys
cat > $W/sshd_config <<CFG
ListenAddress 10.20.0.10
HostKey $W/host_ed25519
PidFile $W/sshd.pid
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
AuthorizedKeysFile $W/authorized_keys
CFG
ip netns exec vn-server /usr/sbin/sshd -t -f $W/sshd_config && echo "sshd -t: configuration OK"
ip netns exec vn-server /usr/sbin/sshd -f $W/sshd_config; sleep 1
echo "--- 1. fingerprint read on the server itself"
ssh-keygen -l -f $W/host_ed25519.pub
echo "--- 2. fingerprint offered over the network"
ip netns exec vn-client ssh-keyscan -t ed25519 10.20.0.10 2>/dev/null > $W/known_hosts
ssh-keygen -l -f $W/known_hosts
S="ip netns exec vn-client ssh -i $W/client_key -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$W/known_hosts root@10.20.0.10"
echo "--- 3. baseline collected over the verified connection"
$S 'ip -br address show eth0; ip route'
echo "--- 4. the server is reimaged and gets a new host key"
kill $(cat $W/sshd.pid); sleep 1
rm $W/host_ed25519 $W/host_ed25519.pub
ssh-keygen -q -t ed25519 -N '' -f $W/host_ed25519 -C vn-server-host
ip netns exec vn-server /usr/sbin/sshd -f $W/sshd_config; sleep 1
$S true 2>&1 | grep -E 'IDENTIFICATION|verification failed'
$S true >/dev/null 2>&1 || echo "ssh refused to log in, exit status $?"
kill $(cat $W/sshd.pid); rm -rf $W
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
sshd -t: configuration OK
--- 1. fingerprint read on the server itself
256 SHA256:GGsQcEvsMSqKI1kEI09/H95dW6hUS+bR7OAT4KKfsHA vn-server-host (ED25519)
--- 2. fingerprint offered over the network
256 SHA256:GGsQcEvsMSqKI1kEI09/H95dW6hUS+bR7OAT4KKfsHA 10.20.0.10 (ED25519)
--- 3. baseline collected over the verified connection
eth0@if12        UP             10.20.0.10/24 
default via 10.20.0.1 dev eth0 
10.20.0.0/24 dev eth0 proto kernel scope link src 10.20.0.10 
--- 4. the server is reimaged and gets a new host key
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
Host key verification failed.
ssh refused to log in, exit status 255
```

Lines 1 and 2 show the comparison you should make on first contact: the same SHA-256 fingerprint, once read from the key file on the server and once from what the network offered. Only after that match does the scanned key become a `known_hosts` entry you can rely on. The baseline in part 3 is then the Pi's own view of its address and routes, collected over a connection whose other end you have checked. The fingerprints change on every run, because the lab makes new keys each time.

Part 4 is what reimaging looks like from the admin computer. The address is the same, but the key is new, so `ssh` refused to log in and exited with status 255. That refusal is correct, because a changed key is also exactly what an impostor on that address would produce. If you know the Pi was reimaged, check the new fingerprint on its console, remove the old entry with `ssh-keygen -R PI_ADDRESS`, and connect again. Do not switch off host-key checking to make the message go away.

## Practice

Complete the Pi portion of Lab 23. Test a local request first and a remote request second. Record power supply and storage details with the network baseline. If you have only one Pi running another project, use a spare storage card or a VM for service exercises so your existing setup remains recoverable.

When you first connect to your Pi, compare the fingerprint `ssh` shows with the one `ssh-keygen -l` prints on the Pi's console, and write both into your inventory record. Keep the record next to the model, address and MAC so a later mismatch can be checked against it.


## Common mistake

A Pi that disconnects under load may have a power or thermal problem. Correlate system evidence and physical conditions instead of repeatedly changing Wi-Fi settings.

## Evidence to keep

A hardware inventory, boot record and verified local/remote path. Reading: S97, S98, S99. Further reading: S337, S338.
