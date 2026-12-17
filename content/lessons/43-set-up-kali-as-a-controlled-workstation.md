---
{
  "id": 43,
  "title": "Set up Kali as a controlled workstation",
  "level": 8,
  "visual": "13-kali-workflow",
  "references": [
    "S85",
    "S86",
    "S87",
    "S327",
    "S328",
    "S17"
  ],
  "quiz": [
    {
      "question": "Which VM choice can unintentionally expose the household LAN?",
      "options": [
        "A bridged assessment adapter",
        "A synthetic IQ generator",
        "An offline packet file"
      ],
      "answer": 0,
      "explanation": "A bridge can place the VM directly on the existing network."
    },
    {
      "question": "Should Kali use Ubuntu repositories to repair a package issue?",
      "options": [
        "Only for network tools",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Mixing distribution repositories can break package compatibility and support assumptions."
    },
    {
      "question": "What belongs in a Kali baseline?",
      "options": [
        "Only the administrator nickname",
        "Only a wallpaper",
        "OS, tool versions and adapter topology"
      ],
      "answer": 2,
      "explanation": "Version and network context make a workflow reproducible."
    },
    {
      "question": "What does a matching SHA-256 checksum prove on its own?",
      "options": [
        "That Kali published the image",
        "That the file matches the file the checksum was made from",
        "That the image contains no malware"
      ],
      "answer": 1,
      "explanation": "A checksum shows integrity against that list; the signature on the list shows who made it (reference S327)."
    },
    {
      "question": "In Kali's procedure, which step must succeed before you trust SHA256SUMS?",
      "options": [
        "gpg --verify SHA256SUMS.gpg SHA256SUMS",
        "sha256sum -c on the image",
        "Booting the image once"
      ],
      "answer": 0,
      "explanation": "The signature check comes first; only then is the list worth checking the image against."
    },
    {
      "question": "scope_check.py refused 10.20.0.10 while the extra /32 route existed. Why?",
      "options": [
        "The address was outside 10.20.0.0/24",
        "The name did not resolve",
        "The kernel would have sent it out of eth1, not the expected eth0"
      ],
      "answer": 2,
      "explanation": "A more specific route wins, so an in-scope address can still leave through the wrong interface."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What exit status did sha256sum -c return after the practice image was changed?",
      "answer": [
        "1"
      ],
      "explanation": "It printed FAILED and exited 1."
    },
    {
      "question": "Why does the scope check refuse printer.local instead of resolving it?",
      "options": [
        "Names are never allowed in a scope",
        "A name can resolve to an address you did not plan to test, so it should be resolved and recorded first",
        "Python cannot resolve .local names"
      ],
      "answer": 1,
      "explanation": "Record the address you will actually test."
    },
    {
      "type": "multi",
      "question": "Which belong on a scope sheet before the first probe?",
      "options": [
        "The target addresses",
        "The interface or path the traffic will use",
        "The time window",
        "Every tool Kali ships"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Planning comes first in NIST SP 800-115 (reference S328)."
    }
  ]
}
---

## Learn

Choose an isolated VM arrangement. Record versions and snapshots. Separate a tool distribution from a methodology.

## Give the tools a bounded environment

Kali Linux packages many security assessment tools, but installing it does not replace understanding the network. Use it as a separate practice workstation so package choices and experiments do not disrupt your daily system. Download an official image using the verification procedure documented by Kali; a checksum from an untrusted source does not establish provenance.

For this course, use a VM with an internal-only network shared with an owned practice target. Use a separate NAT adapter temporarily for updates if needed, then disconnect it during bounded exercises. Hypervisors use different names for internal, host-only, NAT and bridged modes. Verify the actual routing and reachability instead of relying solely on the label.

Create a snapshot after updating and before experiments. A snapshot is convenient rollback, but not a complete independent backup. Record the image, installed package versions and adapter configuration. Kali is rolling-release software, so a screenshot of a menu from an old guide is not a stable command reference.

Use a normal account and elevate privileges only when a particular operation requires it. TCP connect scans and offline packet-file analysis can work without raw-packet privileges. Wireless monitoring usually needs suitable physical radio access. The hypervisor's virtual Ethernet interface does not provide native 802.11 visibility.

## Worked procedure

In the Kali practice VM, update through official repositories and install only the course tools you need:

```bash
sudo apt update
sudo apt full-upgrade
sudo apt install nmap tcpdump tshark curl dnsutils python3-scapy
```

Review package-manager prompts before accepting them. A first update may require a reboot; check the distribution's current guidance. Do not add Ubuntu repositories to Kali to solve a missing package.

## Verify the image before you trust it

A checksum and a signature answer different questions. A SHA-256 checksum tells you that the file you have is the file the checksum was made from. It says nothing about who made the checksum. If an attacker can replace the image on a mirror, they can replace the checksum next to it. A signature answers the second question: it shows that the checksum list was signed by the holder of a particular private key.

Kali's download documentation joins the two (reference S327). You import Kali's public signing key, check its fingerprint, download the image together with the `SHA256SUMS` list and its signature `SHA256SUMS.gpg`, verify the signature, and only then check the image against the list:

```sh
wget -q -O - https://archive.kali.org/archive-key.asc | gpg --import
gpg --fingerprint
gpg --verify SHA256SUMS.gpg SHA256SUMS
grep kali-linux-2026.2-live-amd64.iso SHA256SUMS | shasum -a 256 -c
```

Compare the fingerprint that `gpg --fingerprint` prints with the one on Kali's own download page, read from that page and not from a copy. `gpg --verify` must report a good signature, and the last line must print `OK`. The image name changes with each release, so use the name of the file you downloaded. If either check fails, do not use the image.

## Write the scope down so a program can check it

A scope sheet names the targets you may test, the network path you will use and the time window. NIST SP 800-115 is a guide to planning and conducting technical security tests, analysing what they find and developing ways to fix it (reference S328), and planning comes first in it for a reason: every later step depends on knowing what is allowed.

Writing the scope as data lets the workstation refuse a mistake before a packet leaves. The check below does three things with Python's standard `ipaddress` module (reference S17). It refuses anything that is not an address, because a name can resolve somewhere you did not expect. It refuses an address outside the written networks. And it asks the kernel which interface the packet would really use, because an address can be in scope while the route to it goes out of the wrong adapter.

## Worked example

Save this as `scope_check.py` in the `labkit` directory:

```python
import ipaddress, subprocess, sys

# The written scope: only these targets, reached only through this interface.
SCOPE = [ipaddress.ip_network("10.20.0.0/24")]
EXPECTED_DEV = "eth0"

def check(target):
    try:
        addr = ipaddress.ip_address(target)
    except ValueError:
        return f"REFUSE {target}: not an IP address; resolve and record it first"
    if not any(addr in net for net in SCOPE):
        return f"REFUSE {target}: outside the written scope"
    route = subprocess.run(["ip", "route", "get", target], capture_output=True, text=True)
    if route.returncode != 0:
        return f"REFUSE {target}: no route ({route.stderr.strip()})"
    words = route.stdout.split()
    dev = words[words.index("dev") + 1]
    if dev != EXPECTED_DEV:
        return f"REFUSE {target}: would leave through {dev}, not {EXPECTED_DEV}"
    return f"OK {target}: in scope, leaves through {dev}"

for t in sys.argv[1:]:
    print(check(t))
```

Then run this as root in the disposable VM from the `labkit` directory. It checks four targets, adds a second interface with a more specific route to the target, checks again, removes it, and then shows what a checksum file can and cannot prove:

```sh
python3 labs/netlab.py up
ip netns exec vn-client python3 scope_check.py 10.20.0.10 10.20.1.5 192.168.1.1 printer.local
ip -n vn-client link add eth1 type veth peer name eth1-peer
ip -n vn-client link set eth1 up
ip -n vn-client link set eth1-peer up
ip -n vn-client route add 10.20.0.10/32 dev eth1
ip netns exec vn-client python3 scope_check.py 10.20.0.10
ip -n vn-client link del eth1
ip netns exec vn-client python3 scope_check.py 10.20.0.10
mkdir -p verify-demo
cd verify-demo
printf 'practice image\n' > practice.img
sha256sum practice.img > SHA256SUMS
sha256sum -c SHA256SUMS; echo "exit $?"
printf 'tampered\n' >> practice.img
sha256sum -c SHA256SUMS; echo "exit $?"
cd ..
rm -r verify-demo
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
OK 10.20.0.10: in scope, leaves through eth0
REFUSE 10.20.1.5: outside the written scope
REFUSE 192.168.1.1: outside the written scope
REFUSE printer.local: not an IP address; resolve and record it first
REFUSE 10.20.0.10: would leave through eth1, not eth0
OK 10.20.0.10: in scope, leaves through eth0
practice.img: OK
exit 0
practice.img: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
exit 1
```

The fifth line is the reason for the route check. The target address had not changed and was still inside 10.20.0.0/24, but a /32 route through `eth1` was more specific than the default route, so the kernel would have sent the packet out of the other interface. On a real workstation that other interface could be a bridged adapter on a household network. Once the route was removed, the same target passed again.

The last four lines show the limit of a checksum. `sha256sum -c` passed with exit status 0, then failed with exit status 1 after one line was appended to the file. That catches a damaged or changed file. It would not catch an image and checksum list that were both replaced, which is why the signature check comes first.

## Practice

Record `cat /etc/os-release`, `ip -br address`, `ip route` and `nmap --version`. Draw which VM interfaces can reach the internet and which can reach only the practice target. Demonstrate that your target address belongs to the intended environment before scanning it.

Then put your own target and interface into `scope_check.py`, and keep its output from before your first probe with your scope sheet. Note in your record whether the image's signature and checksum both passed.


## Common mistake

Using a bridged adapter unintentionally can place assessment traffic on a household or organizational LAN. Verify the network mode and target before the first active probe.

## Evidence to keep

A VM configuration record, snapshot checkpoint and scope sheet. Reading: S85, S86, S87. Further reading: S327, S328.
