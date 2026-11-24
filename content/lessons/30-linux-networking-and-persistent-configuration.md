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
    "S59"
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

## Worked example

The VM uses NetworkManager for Wi-Fi. Manually rewriting a generated resolver file produces only a temporary effect. The maintainable fix is made through the manager that owns the connection, then verified after reconnection. The correct place to change configuration depends on the observed system, not a generic distribution label.

## Practice

Build a read-only baseline using `ip -br address`, `ip route`, `ip -6 route`, `ip neigh` and `ss -lnt`. Find which manager is active. Do persistent reconfiguration only on a disposable VM with console access. The core namespace labs deliberately avoid changing your host's persistent network files.

## Level 5 gate

Show one least-privilege policy, one measured performance test, a restore plan and a correct distinction between runtime and persistent state. Reading: S09, S20, S21, S58, S59.
