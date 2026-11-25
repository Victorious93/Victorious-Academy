---
{
  "id": 8,
  "title": "Networking from the command line",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Which command lists listening sockets with their owning processes?",
      "options": [
        "ss -tulpn",
        "ip route",
        "ping -c 1"
      ],
      "answer": 0,
      "explanation": "ss shows sockets. -p adds the process and usually needs root."
    },
    {
      "question": "Gateway ping works but dig example.com fails. What does that suggest?",
      "options": [
        "A broken cable",
        "A DNS problem",
        "The gateway is down"
      ],
      "answer": 1,
      "explanation": "Connectivity to the gateway works, so the failure is at name resolution or beyond."
    },
    {
      "question": "What does ip route get 1.1.1.1 show?",
      "options": [
        "The domain name of 1.1.1.1",
        "Open ports on 1.1.1.1",
        "The route and source address the kernel would use for that destination"
      ],
      "answer": 2,
      "explanation": "It asks the kernel to perform a route lookup without sending traffic."
    },
    {
      "question": "Which command replaced ifconfig for most uses?",
      "options": [
        "ip",
        "nmap",
        "tar"
      ],
      "answer": 0,
      "explanation": "ip from iproute2 is the modern tool for addresses, links and routes."
    },
    {
      "question": "Why is ip addr add alone not a permanent configuration?",
      "options": [
        "It requires a license",
        "It is stored only in the running kernel and is lost at reboot",
        "It only works on Wi-Fi"
      ],
      "answer": 1,
      "explanation": "Persistent configuration must live in the network manager or network service configuration."
    },
    {
      "question": "What is a sensible troubleshooting order?",
      "options": [
        "Application first, then cables",
        "Always reinstall first",
        "Link, address, gateway, DNS, then application"
      ],
      "answer": 2,
      "explanation": "Working bottom-up locates the first layer that fails and avoids chasing symptoms."
    },
    {
      "question": "What does ssh -L 8080:localhost:80 labbox do?",
      "options": [
        "Forwards local port 8080 to port 80 on the remote side",
        "Opens port 80 to the internet",
        "Copies a file"
      ],
      "answer": 0,
      "explanation": "It creates a tunnel from a local port to a service reachable from the remote host."
    },
    {
      "question": "Which key type command is a modern choice for SSH keys?",
      "options": [
        "ssh-keygen -t md5",
        "ssh-keygen -t ed25519",
        "ssh-keygen --plain"
      ],
      "answer": 1,
      "explanation": "Ed25519 is a widely recommended modern key type."
    }
  ]
}
---

## In plain words

Troubleshooting a network from the terminal is like checking a water supply: is the pipe connected, is there pressure, does it reach the tap, and does the tap have a name on it. Check in that order and stop at the first dry point.

## Learn

Every graphical network tool is a front end for a handful of kernel facts, and the modern command is **ip** (from iproute2), which replaced the older `ifconfig` and `route`. The questions to ask, in order, mirror the layers you learned in the networking course.

- **Link and address:** `ip -br addr` shows each interface, its state and addresses. `ip link` shows layer 2 state.
- **Routing:** `ip route` shows the routing table; the `default via` line is your gateway. `ip route get 8.8.8.8` asks the kernel which route and source address it would use for a destination.
- **Neighbours (ARP/NDP):** `ip neigh` shows the local-link cache of IP-to-MAC mappings.
- **Sockets:** `ss -tulpn` lists listening TCP and UDP sockets and, with privilege, the owning process. This replaces `netstat`.
- **Names:** `dig example.com` or `resolvectl query example.com` tests DNS separately from connectivity.
- **Reachability:** `ping`, `traceroute` (or `tracepath`), and `curl -v https://example.com` test layers 3 and 7.

The professional habit is to test from the bottom up and stop at the first failure: link up, address present, gateway reachable, DNS resolving, then application. See [persistent Linux network configuration](#lesson/30) for how settings survive a reboot; commands like `ip addr add` are temporary.

## Worked example

```bash
ip -br addr
ip route
ping -c 2 "$(ip route | awk '/default/ {print $3; exit}')"   # your gateway
dig +short example.com
ss -tulpn
```

If the gateway ping works but `dig` fails, the problem is DNS, not connectivity. That single comparison saves hours.

## Going deeper: configuration, names and SSH

Where network settings live depends on the distribution: **NetworkManager** (`nmcli device status`, `nmcli connection show`), **netplan** on Ubuntu servers (YAML in `/etc/netplan/`, applied with `netplan apply`), or **systemd-networkd**. Name resolution reads `/etc/hosts` first for local overrides, then DNS servers recorded in `/etc/resolv.conf`; on many systems that file points at a local stub (127.0.0.53) maintained by `systemd-resolved`, so inspect it with `resolvectl status` rather than editing it by hand.

A basic firewall: `sudo ufw default deny incoming`, `sudo ufw allow 22/tcp`, `sudo ufw enable`, then `sudo ufw status verbose`. Test from another machine, and keep a console open when changing SSH rules.

SSH deserves fluency. Create a key with `ssh-keygen -t ed25519`, install the public key with `ssh-copy-id user@host`, and keep the private key private (permissions 600). A `~/.ssh/config` file with `Host`, `HostName`, `User` and `IdentityFile` lines turns long commands into `ssh labbox`. **Port forwarding** reaches services that are not exposed: `ssh -L 8080:localhost:80 labbox` makes the remote web server appear at `localhost:8080`. Always verify the host key fingerprint the first time you connect.

## Practice

1. Find your default gateway and prove you can reach it.
2. Use `ss -tulpn` to list what your machine is listening on. Can you explain every entry?
3. Run `ip route get 1.1.1.1` and identify the interface and source address chosen.

## Common mistake

Changing addresses with `ip addr add` and assuming it is permanent. It disappears at reboot. Make lasting changes in your distribution's network manager, netplan, systemd-networkd or NetworkManager.
