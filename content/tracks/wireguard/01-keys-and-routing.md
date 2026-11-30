---
{
  "id": 1,
  "title": "Understand WireGuard keys, endpoints, and routes",
  "tier": "Beginner",
  "references": [
    "S51",
    "S158"
  ],
  "quiz": [
    {
      "question": "Which key can be shared with your authorized peer?",
      "options": [
        "The public key",
        "The private key",
        "A copy of both keys"
      ],
      "answer": 0,
      "explanation": "Peers exchange public keys and protect their own private keys."
    },
    {
      "question": "What identifies the remote UDP transport destination?",
      "options": [
        "Address",
        "Endpoint",
        "PrivateKey"
      ],
      "answer": 1,
      "explanation": "Endpoint describes where to send encrypted packets."
    },
    {
      "question": "Which AllowedIPs entry on A matches only B at 10.203.0.2?",
      "options": [
        "0.0.0.0/0",
        "192.168.56.0/24",
        "10.203.0.2/32"
      ],
      "answer": 2,
      "explanation": "A /32 represents a single IPv4 address."
    },
    {
      "question": "What does WireGuard compare on incoming decrypted packets?",
      "options": [
        "The inner source address and the peer's allowed prefixes",
        "The date of the last local update",
        "The machine's advertised user name"
      ],
      "answer": 0,
      "explanation": "The inbound rule constrains source addresses for each peer."
    },
    {
      "question": "What does the OS route determine?",
      "options": [
        "Which private key is shared",
        "Whether the outgoing packet enters the WireGuard interface",
        "The age of a peer's log records"
      ],
      "answer": 1,
      "explanation": "The operating system chooses the outgoing interface."
    },
    {
      "question": "Why give each device its own key?",
      "options": [
        "One key must be used across all devices",
        "Device names become automatically trusted",
        "One peer can be revoked independently"
      ],
      "answer": 2,
      "explanation": "Distinct public keys represent distinct access identities."
    },
    {
      "question": "What does a split tunnel send through WireGuard in this lab?",
      "options": [
        "Traffic for the explicit remote tunnel address",
        "Every Internet destination",
        "Traffic directed to every local UDP socket"
      ],
      "answer": 0,
      "explanation": "The narrow host route selects the allowed remote address."
    }
  ]
}
---

## In plain words

A WireGuard connection uses your existing network to send encrypted packets. Each endpoint keeps a private key and learns the public key of the device it should trust. Tunnel addresses give the two peers a way to identify traffic inside the encrypted connection.

## Learn

Create a unique key pair on each device. The private key belongs on its own device and in any approved protected backup for that device. Exchange public keys over a channel where you can confirm which person or system supplied each one. Maintain an owner record with a public key, assigned tunnel addresses, the purpose of the device, and a review date. When a device is lost, the record helps you find and remove that one identity.

Use separate addresses for the transport network and the tunnel. In an owned lab, two Ubuntu VMs might use `192.168.56.11` and `192.168.56.12` on their existing host-only adapter. Their WireGuard interfaces could use `10.203.0.1` and `10.203.0.2`. Verify that the chosen overlay addresses do not collide with addresses or routes already present on the machines. Record which interface uses each address.

## Going deeper

WireGuard uses `AllowedIPs` when choosing a peer for an outgoing inner destination and when checking the inner source address of an incoming decrypted packet. The operating system also needs a route to bring outgoing packets to the WireGuard interface. Linux's `wg-quick` typically creates routes from the peer prefixes. Check both layers during setup. If the system routes the packet to Wi-Fi through its normal gateway, a peer record alone won't steer it into the tunnel.

A split tunnel sends a chosen set of routes through WireGuard. In a two-peer example, one remote host address per side is enough. Peer A allows `10.203.0.2/32` for B. Peer B allows `10.203.0.1/32` for A. Each `Endpoint` points to a reachable underlay address and UDP port. A broader design such as full-tunnel Internet access also needs verified forwarding, firewall, DNS, and IPv6 behavior. The lessons here use narrow host routes you can inspect separately from the default route.

## Worked example

A sends something to `10.203.0.2`. Its operating system selects the WireGuard interface. Inside WireGuard, the destination matches B's allowed prefix, so A encrypts the packet for B's public key and sends it to the recorded endpoint. B uses its peer settings to identify A and validates the claimed inner source address. B separately needs a route and peer policy for sending a response.

## Practice

1. Draw your underlay and overlay addressing on separate rows.
2. Write a peer record for A and one for B. Label the local address, remote public key identifier, reachable endpoint, and remote allowed prefix.
3. Predict the path of an ordinary request to an address outside both host routes. State which route you would inspect to verify it.
4. Write a third peer entry for a separately owned device with its own key and unused address. Explain how this record would allow you to retire just that device.

## Common mistake

Using the transport IP address when the intention is to route to the remote tunnel address. Identify which layer needs each address before editing the config.

## References

- [WireGuard quick start](https://www.wireguard.com/quickstart/)
- [wg-quick manual](https://git.zx2c4.com/wireguard-tools/about/src/man/wg-quick.8)
