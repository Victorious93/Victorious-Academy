---
{
  "id": 30,
  "title": "Linux networking and persistent configuration",
  "level": 5,
  "visual": null,
  "references": [
    "S09",
    "S20",
    "S21",
    "S58",
    "S59",
    "S299",
    "S300",
    "S301"
  ],
  "quiz": [
    {
      "question": "Does ip address add necessarily survive reboot?",
      "options": [
        "No",
        "Yes",
        "Only on Wi-Fi"
      ],
      "answer": 0,
      "explanation": "Runtime kernel changes and persistent manager configuration are separate."
    },
    {
      "question": "What should you identify before editing persistent networking?",
      "options": [
        "Only the browser version",
        "Only the machine's nickname",
        "The manager that owns the interface"
      ],
      "answer": 2,
      "explanation": "Competing configuration managers can overwrite each other's state."
    },
    {
      "question": "Does netplan try eliminate the need to verify rollback?",
      "options": [
        "Only if the timeout is short",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Its documentation includes caveats; verify actual state and retain recovery access."
    },
    {
      "question": "Two systemd-networkd files both match eth0: 10-eth0.network and 50-lan.network. Which is applied?",
      "options": [
        "Only 10-eth0.network",
        "Both, merged",
        "Only 50-lan.network"
      ],
      "answer": 0,
      "explanation": "Files are sorted by name and only the first that matches an interface is applied (reference S299)."
    },
    {
      "question": "Two files in /etc/sysctl.d/ set the same key. Which value is used?",
      "options": [
        "The one in the file whose name sorts first",
        "Neither; the kernel default is kept",
        "The one in the file whose name sorts last"
      ],
      "answer": 2,
      "explanation": "Files are applied in name order, so the last one to set a key wins (reference S300)."
    },
    {
      "question": "In Netplan YAML, how should a default gateway be written today?",
      "options": [
        "gateway4: 10.20.0.1",
        "A routes entry with to: default and via: 10.20.0.1",
        "A nameservers entry"
      ],
      "answer": 1,
      "explanation": "gateway4 and gateway6 are deprecated in favour of a default route under routes (reference S301)."
    },
    {
      "question": "Why did the first ping in the lab fail after the address was flushed?",
      "options": [
        "The firewall dropped it",
        "The route that depended on the address was removed with it",
        "The client lost its address"
      ],
      "answer": 1,
      "explanation": "Removing an address also removes routes that use it, so the batch file restores the address and the default route together."
    },
    {
      "type": "multi",
      "question": "Which of these changes are lost at the next reboot unless they are also written to configuration?",
      "options": [
        "ip address add 10.20.0.10/24 dev eth0",
        "sysctl -w net.ipv4.ip_forward=1",
        "A line in /etc/sysctl.d/99-router.conf"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "ip and sysctl -w change only the running kernel; files in /etc/sysctl.d/ are applied at boot by systemd-sysctl (reference S300)."
    },
    {
      "type": "order",
      "question": "Order a safe persistent change on a remotely managed machine.",
      "items": [
        "Find which manager owns the interface",
        "Back up its current configuration",
        "Validate the new configuration",
        "Apply it with a recovery path",
        "Verify the result after a reconnect or reboot"
      ],
      "explanation": "Inspect first, keep a way back and test the persistent result, not just the runtime state (references S58, S299)."
    }
  ]
}
---

## Learn

Use Linux observation commands. Separate temporary kernel state from persistent configuration. Avoid competing configuration managers.

## Know who owns the interface

`ip` observes and changes runtime link, address, neighbor and route state. `ss` inspects sockets. `resolvectl` can inspect systemd-resolved where it is in use. `nmcli` manages NetworkManager where installed and responsible for the interface. A command's existence does not prove that its service owns your configuration.

Ubuntu can use Netplan to describe configuration rendered to a backend such as systemd-networkd or NetworkManager. Other distributions and images choose different management paths. Editing several managers at once can cause one to overwrite another. Inspect the system before changing it, especially on a remotely accessed machine.

An `ip address add` operation changes current kernel state; it does not necessarily survive reboot or a network-manager refresh. Persistent changes belong in the appropriate manager's configuration. Keep a backup and validate syntax before applying. Netplan's `try` can apply a change with a confirmation timeout, but its documentation notes rollback caveats; verify the actual resulting state and retain a console recovery path.

Service binding is part of networking too. A process bound to 127.0.0.1 differs from one bound to a specific LAN address or all addresses. IPv6 wildcard behavior can vary with socket settings. Inspect the actual listener instead of assuming that a framework's default is appropriate.

## Three ways to write the same address

The same static address can be persistent in three common formats, depending on which manager owns the interface. Each is read at boot or when its service starts, unlike `ip address add`, which changes only the running kernel.

systemd-networkd reads `.network` files from `/usr/lib/systemd/network`, `/usr/local/lib/systemd/network`, `/run/systemd/network` and `/etc/systemd/network`, and files in `/etc` have the highest priority. A `[Match]` section with `Name=` picks the interface by name or shell-style pattern, and the `[Network]` section takes `Address=`, `Gateway=` and `DNS=`. All files are sorted together by name and the first one that matches an interface is the only one applied, which is why the manual suggests names such as `10-eth0.network` (reference S299).

Netplan describes the same thing in YAML and renders it for a backend: `renderer: networkd`, the default, or `renderer: NetworkManager`. An `ethernets` entry lists `addresses` in CIDR form, `routes` with `to: default` and `via:` for the gateway, and `nameservers`; the older `gateway4` and `gateway6` keys are deprecated in favour of `routes` (reference S301). NetworkManager keeps its own connection profiles, edited with `nmcli` (reference S59). Pick the format of the manager that is actually running, and only that one.

## Kernel settings that survive a reboot

`sysctl -w` changes a kernel parameter until the next boot. To keep it, put `key = value` lines in a `.conf` file under `/etc/sysctl.d/`; `/etc` takes precedence over `/run`, `/usr/local/lib` and `/usr/lib`, files are applied in name order, and when two files set the same key, the one whose name sorts last wins. `systemd-sysctl.service` applies them early in boot, and per-interface keys such as `net.ipv4.conf.*` are applied again as each interface appears. Either dots or slashes may separate the parts of a key (reference S300). A router that forwards only because someone ran `sysctl -w net.ipv4.ip_forward=1` will stop forwarding after its next reboot.

## Worked example

The VM uses NetworkManager for Wi-Fi. Manually rewriting a generated resolver file produces only a temporary effect. The maintainable fix is made through the manager that owns the connection, then verified after reconnection. The correct place to change configuration depends on the observed system, not a generic distribution label.

The check that it worked is the same command run before and after a reconnect: `ip -br address`, `ip route` and `resolvectl status` should show the same values once the manager has reapplied its own configuration.


## Practice

Build a read-only baseline using `ip -br address`, `ip route`, `ip -6 route`, `ip neigh` and `ss -lnt`. Find which manager is active. Do persistent reconfiguration only on a disposable VM with console access. The core namespace labs deliberately avoid changing your host's persistent network files.

Then write the server's address from the course topology, 10.20.0.10/24 with gateway 10.20.0.1, once as a systemd-networkd `.network` file and once as Netplan YAML, and add a sysctl file that turns on IPv4 forwarding for the router. Do not install them on your host; compare them side by side.


## Lab: lose the runtime state, then replay it

Run this as root in the disposable VM from the `labkit` directory. It writes the server's address and route as an `ip -batch` file and the router's forwarding setting as a sysctl file, removes each from the running kernel and puts it back from the file.

```sh
python3 labs/netlab.py up
printf '%s\n' 'address add 10.20.0.10/24 dev eth0' 'link set eth0 up' 'route add default via 10.20.0.1' > /tmp/vn-server.ip
printf '%s\n' 'net.ipv4.ip_forward = 1' > /tmp/99-vn-router.conf
ip -n vn-server -4 address flush dev eth0
ip netns exec vn-client ping -c 1 -W 1 10.20.0.10
ip -n vn-server -batch /tmp/vn-server.ip
ip netns exec vn-client ping -c 1 -W 1 10.20.0.10
ip netns exec vn-router sysctl -w net.ipv4.ip_forward=0
ip netns exec vn-client ping -c 1 -W 1 10.20.0.10
ip netns exec vn-router sysctl -p /tmp/99-vn-router.conf
ip netns exec vn-client ping -c 1 -W 1 10.20.0.10
python3 labs/netlab.py down
```

The first ping fails because flushing the address also removed the default route that depended on it. Replaying the batch file restores both, and the second ping succeeds. Turning forwarding off breaks the path again, and `sysctl -p` with the saved file restores it. When this lab was run for the course, on an IPv4-only copy of the routed topology, the four pings gave 0, 1, 0 and 1 replies in that order. The files here live in `/tmp` and are applied by hand; on a real host the equivalent lines belong in the owning manager's configuration and in `/etc/sysctl.d/`, so that a reboot applies them for you.

## Common mistake

Testing only the runtime result. A change made with `ip` or `sysctl -w` works immediately and disappears at the next reboot or manager refresh, so the system passes today's test and fails tomorrow. After a persistent change, restart the owning service or reboot the disposable VM and test again.

## Level 5 gate

Show one least-privilege policy, one measured performance test, a restore plan and a correct distinction between runtime and persistent state. Reading: S09, S20, S21, S58, S59. Further reading: S299, S300, S301.
