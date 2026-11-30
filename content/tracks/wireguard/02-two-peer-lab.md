---
{
  "id": 2,
  "title": "Build a two-peer Ubuntu split tunnel",
  "tier": "Intermediate",
  "references": [
    "S51",
    "S158",
    "S159"
  ],
  "quiz": [
    {
      "question": "Which section contains A's private key?",
      "options": [
        "Peer on B",
        "Interface on A",
        "Peer on A"
      ],
      "answer": 1,
      "explanation": "The private key is local interface identity."
    },
    {
      "question": "Which route should select wg-academy on A?",
      "options": [
        "B's existing LAN address by default",
        "The default IPv4 route in this example",
        "The remote overlay address 10.203.0.2"
      ],
      "answer": 2,
      "explanation": "A's host route should cover the peer's tunnel address."
    },
    {
      "question": "What UDP port does the example use?",
      "options": [
        "51820",
        "18080",
        "443"
      ],
      "answer": 0,
      "explanation": "The lab explicitly configures UDP port 51820."
    },
    {
      "question": "Why check the underlying network first?",
      "options": [
        "It registers the peer key automatically",
        "WireGuard needs an existing path for encrypted packets",
        "It enables all firewall traffic"
      ],
      "answer": 1,
      "explanation": "The overlay depends on a working transport path."
    },
    {
      "question": "What should you do if the configuration exists?",
      "options": [
        "Overwrite the existing tunnel",
        "Delete every configuration",
        "Use a new dedicated lab name"
      ],
      "answer": 2,
      "explanation": "A fresh name preserves other connections."
    },
    {
      "question": "Which command tears down the lab link after recording results?",
      "options": [
        "sudo wg-quick down wg-academy",
        "wg genkey",
        "wg pubkey"
      ],
      "answer": 0,
      "explanation": "The down command removes the lab interface and associated routes."
    },
    {
      "question": "How should you share proof of the configuration?",
      "options": [
        "Post both key files",
        "Redact private keys and preserve public peer and route evidence",
        "Record only the visual theme of the terminal"
      ],
      "answer": 1,
      "explanation": "Public and routing records can prove the setup without sharing secrets."
    }
  ]
}
---

## In plain words

Make two Ubuntu machines you own exchange a small amount of traffic over WireGuard. Give each peer one tunnel address and one permitted destination. Keep a local VM console available throughout setup.

## Learn

Begin on a host-only network with working reachability between the VMs. In the example A uses `192.168.56.11` and B uses `192.168.56.12`. Substitute your actual lab addresses if they differ. Ensure the overlay addresses `10.203.0.1` and `10.203.0.2` are unused and allow UDP 51820 between only the two lab hosts if the VM firewall requires it. Install WireGuard on each Ubuntu machine with `sudo apt install wireguard` when needed.

Create a private work directory in the shell on each VM and generate the two key files. Exchange the public key from each device with the other device's operator.

```sh
umask 077
wg_dir=$(mktemp -d) &&
wg genkey > "$wg_dir/private.key" &&
wg pubkey < "$wg_dir/private.key" > "$wg_dir/public.key" &&
cat "$wg_dir/public.key"
```

## Going deeper

Choose a fresh interface name, such as `wg-academy`. Use a private configuration directory. The command below protects a new file and uses noclobber to avoid overwriting an existing file. If the file already exists, choose another name and use that name consistently rather than editing the existing connection.

```sh
sudo install -d -m 0700 /etc/wireguard &&
sudo sh -c 'umask 077; set -C; : > /etc/wireguard/wg-academy.conf' &&
sudoedit /etc/wireguard/wg-academy.conf
```

Configure A as shown. Replace the key placeholders on the machine. On B, use its own private key and `Address = 10.203.0.2/32`. B's peer record uses A's public key, `AllowedIPs = 10.203.0.1/32`, and `Endpoint = 192.168.56.11:51820`. Keep the private key off shared displays and course notes.

```ini
[Interface]
Address = 10.203.0.1/32
ListenPort = 51820
PrivateKey = <A_PRIVATE_KEY>

[Peer]
PublicKey = <B_PUBLIC_KEY>
AllowedIPs = 10.203.0.2/32
Endpoint = 192.168.56.12:51820
```

Both VMs can listen on the same UDP port because their lab addresses belong to separate machines. Check that each endpoint names the remote address. Keep a copy of the two underlay and two overlay addresses in your worksheet so you can repeat the tests after setup.

## Worked example

A's route to the remote overlay should select the WireGuard interface. Its route to B's existing transport address should still select the underlay adapter. A test packet addressed to B's overlay triggers a handshake when needed. A response also depends on B's return route and any firewalls handling the test protocol.

## Practice

1. Bring up the test tunnel on A and B with `sudo wg-quick up wg-academy` and read any reported errors before attempting another start.
2. On A, run `ip route get 10.203.0.2` and `ping -c 3 10.203.0.2`. Then inspect `sudo wg show wg-academy` for a handshake and transfers.
3. Verify the route to `192.168.56.12` independently. Repeat the overlay checks from B using A's address.
4. Record the source, destination, expected device, and observed result. Keep only public identifiers and redact private lab configuration from shared notes.
5. When finished, run `sudo wg-quick down wg-academy` on both consoles. This disconnects the lab overlay and removes its routes.

## Common mistake

Reusing another device's private key. The value under `[Interface]` always represents the local device and the peer public key represents the remote device.

## References

- [WireGuard installation](https://www.wireguard.com/install/)
- [WireGuard quick start](https://www.wireguard.com/quickstart/)
