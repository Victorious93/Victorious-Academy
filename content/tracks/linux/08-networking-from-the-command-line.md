---
{
  "id": 8,
  "title": "Networking from the command line",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Which command lists listening sockets with their owning processes?",
      "options": [
        "ip route",
        "ss -tulpn",
        "ping -c 1"
      ],
      "answer": 1,
      "explanation": "ss shows sockets. -p adds the process and usually needs root."
    },
    {
      "question": "Gateway ping works but dig example.com fails. What does that suggest?",
      "options": [
        "A broken cable",
        "The gateway is down",
        "A DNS problem"
      ],
      "answer": 2,
      "explanation": "Connectivity to the gateway works, so the failure is at name resolution or beyond."
    },
    {
      "question": "What does ip route get 1.1.1.1 show?",
      "options": [
        "The route and source address the kernel would use for that destination",
        "The domain name of 1.1.1.1",
        "Open ports on 1.1.1.1"
      ],
      "answer": 0,
      "explanation": "It asks the kernel to perform a route lookup without sending traffic."
    },
    {
      "question": "Which command replaced ifconfig for most uses?",
      "options": [
        "nmap",
        "ip",
        "tar"
      ],
      "answer": 1,
      "explanation": "ip from iproute2 is the modern tool for addresses, links and routes."
    },
    {
      "question": "Why is ip addr add alone not a permanent configuration?",
      "options": [
        "It requires a license",
        "It only works on Wi-Fi",
        "It is stored only in the running kernel and is lost at reboot"
      ],
      "answer": 2,
      "explanation": "Persistent configuration must live in the network manager or network service configuration."
    },
    {
      "question": "What is a sensible troubleshooting order?",
      "options": [
        "Link, address, gateway, DNS, then application",
        "Application first, then cables",
        "Always reinstall first"
      ],
      "answer": 0,
      "explanation": "Working bottom-up locates the first layer that fails and avoids chasing symptoms."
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

## Practice

1. Find your default gateway and prove you can reach it.
2. Use `ss -tulpn` to list what your machine is listening on. Can you explain every entry?
3. Run `ip route get 1.1.1.1` and identify the interface and source address chosen.

## Common mistake

Changing addresses with `ip addr add` and assuming it is permanent. It disappears at reboot. Make lasting changes in your distribution's network manager, netplan, systemd-networkd or NetworkManager.
