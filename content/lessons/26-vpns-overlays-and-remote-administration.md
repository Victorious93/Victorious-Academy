---
{
  "id": 26,
  "title": "VPNs overlays and remote administration",
  "level": 5,
  "visual": null,
  "references": [
    "S51",
    "S52",
    "S275",
    "S280",
    "S281",
    "S295",
    "S37",
    "S08",
    "S283",
    "S284",
    "S282",
    "S285",
    "S286"
  ],
  "quiz": [
    {
      "question": "Does a VPN handshake prove the application subnet is reachable?",
      "options": [
        "Only for TCP",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Routing, receiving policy and service health still need tests."
    },
    {
      "question": "What distinguishes a split tunnel?",
      "options": [
        "All application data is automatically anonymous",
        "Selected destinations use the tunnel",
        "No routes are involved"
      ],
      "answer": 1,
      "explanation": "The actual selected routes determine which traffic enters the protected path."
    },
    {
      "question": "What is necessary when retiring a VPN peer?",
      "options": [
        "Only rename its icon",
        "Revoke its identity and verify loss of intended access",
        "Only clear the browser history"
      ],
      "answer": 1,
      "explanation": "Key and policy lifecycle is part of the access design."
    },
    {
      "question": "A WireGuard packet arrives and decrypts correctly, but its inner source address is outside the sending peer's AllowedIPs. What happens?",
      "options": [
        "It is delivered and logged",
        "It is dropped",
        "It is forwarded to the default route"
      ],
      "answer": 1,
      "explanation": "Cryptokey routing checks the inner source against the sending peer's allowed ranges after decryption and drops a mismatch (reference S280)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A WireGuard data packet over IPv6 adds a 40-byte IPv6 header, 8 bytes of UDP, a 16-byte WireGuard header and a 16-byte tag. What is the largest inner packet, in bytes, on a 1,500-byte path?",
      "answer": [
        "1420"
      ],
      "explanation": "40 + 8 + 16 + 16 = 80 bytes of overhead, and 1,500 - 80 = 1,420, the MTU in the paper's example configuration (references S280, S37, S08)."
    },
    {
      "question": "What does PersistentKeepalive = 25 do?",
      "options": [
        "Rotates the private key every 25 seconds",
        "Sends an authenticated empty packet every 25 seconds to keep a NAT mapping open",
        "Limits the tunnel to 25 peers"
      ],
      "answer": 1,
      "explanation": "It keeps a NAT or stateful firewall entry alive; it is off by default and most users need it only behind NAT (reference S281)."
    },
    {
      "question": "In the IPsec architecture, which Security Policy Database action lets traffic cross the boundary without protection?",
      "options": [
        "PROTECT",
        "DISCARD",
        "BYPASS"
      ],
      "answer": 2,
      "explanation": "BYPASS passes traffic unprotected, DISCARD blocks it and PROTECT applies IPsec (reference S283)."
    },
    {
      "question": "Why did the forwarded SSH request succeed in the lab while the direct request was dropped?",
      "options": [
        "The SSH server on the router made the onward connection, which the forward chain does not see",
        "SSH disables nftables",
        "The forward chain accepts port 22"
      ],
      "answer": 0,
      "explanation": "Traffic the router itself originates passes the output hook, not forward, so port forwarding is a policy decision of its own (references S275, S285)."
    },
    {
      "type": "multi",
      "question": "Which are true of an Android VPN app's per-app lists?",
      "options": [
        "It can set an allowed list or a disallowed list, but not both",
        "It must set the list before the connection is established",
        "Apps on a disallowed list always lose network access"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Only one kind of list is allowed and it is set before connecting; disallowed apps use system networking as if no VPN were running (reference S286)."
    }
  ]
}
---

## Learn

Separate encryption, routing and access control. Explain split-tunnel and full-tunnel behavior. Plan key distribution and revocation.

## A protected path still needs a destination policy

A VPN creates a protected logical connection over another network. It can protect traffic in transit between its configured endpoints. It does not automatically authorize every peer to access every service, secure a compromised endpoint or anonymize all activity. Draw the tunnel endpoints and the traffic that enters it.

A split tunnel carries selected destinations through the VPN. A full tunnel normally directs broad or default traffic through it, subject to implementation and local exceptions. DNS behavior, IPv6 and overlapping routes can create differences between the intended and actual path. Verify both families and the selected resolver.

WireGuard associates peer public keys with allowed IP ranges. Those ranges take part in peer selection and source validation, but host routes still need to deliver traffic to the interface; helper tools may create routes. This distinction matters when configuring with raw `wg` and `ip` commands. Use unique keys, protect private material and remove a peer when it is retired.

An overlay coordinator can help peers find and authorize each other. A management service, relay and encrypted data path are different components. Self-hosting a coordination plane is an operational responsibility, not proof of stronger security by itself. Select it based on your trust and maintenance requirements.

## Cryptokey routing, in both directions

WireGuard identifies each peer only by a 32-byte public key and keeps a table that maps each key to a list of allowed IP ranges (reference S280). The same table is read in two directions. Going out, the packet's destination address picks the peer whose session encrypts it; if no peer's range matches, the packet is dropped. Coming in, after a packet is decrypted and authenticated, its inner source address must belong to the range of the peer that sent it, or it is dropped. The paper compares this to reverse-path filtering: replies to an address always go back to the peer that is allowed to send from it.

In a configuration file this table is the `AllowedIPs` line of each peer. Traffic from the peer is accepted from those addresses, and traffic to those addresses is sent to the peer; `0.0.0.0/0` and `::/0` match everything (reference S281). That one line is therefore both a routing choice and an access rule, which is why a full-tunnel peer and a single-host peer look so different on paper.

## Keys, endpoints and keepalives

`wg genkey` prints a new random private key in base64, and `wg pubkey` reads a private key and prints the matching public key (reference S281). A 32-byte key is 44 base64 characters. Only the public key ever leaves the machine. `Endpoint` is where to send encrypted packets and is updated to the source of the most recent authenticated packet from that peer, so a roaming phone keeps working. `PersistentKeepalive` sends an authenticated empty packet every N seconds to keep a NAT mapping or stateful firewall entry open; it is off by default, and the manual's example interval is 25 seconds (reference S281). Without it, WireGuard stays silent when there is nothing to send.

Sessions are short-lived by design. The initiator starts a new handshake once its session is 120 seconds old, and a session older than 180 seconds can no longer carry data (reference S280). Revoking a peer means removing its public key from every machine that lists it, because there is no central account to disable.

## Tunnel overhead and MTU

Every tunnelled packet carries extra headers. A WireGuard data message has a 16-byte header and a 16-byte authentication tag around the encrypted inner packet (reference S280), and it travels in UDP, which adds 8 bytes (reference S37). Over IPv4 the outer IP header is at least 20 bytes (reference S295), for 60 bytes in all; over IPv6 the fixed header is 40 bytes (reference S08), for 80. On a 1,500-byte path the largest inner packet is therefore 1,440 bytes over IPv4 and 1,420 over IPv6. The paper's example configuration sets the interface MTU to 1420, which fits both (reference S280).

## IPsec and SSH are different tools

IPsec is the standards-track alternative. Its architecture defines a Security Policy Database whose entries say, for each kind of traffic, PROTECT, BYPASS or DISCARD; transport mode protects the payload between two hosts and tunnel mode wraps a whole packet in a new outer header (reference S283). IKEv2 sets up the keys: the IKE_SA_INIT exchange negotiates algorithms and runs a Diffie-Hellman exchange, and IKE_AUTH authenticates both sides and creates the first child security association, over UDP 500 and 4500 for NAT traversal (references S284, S282).

SSH port forwarding is not a VPN, but it is often used like one. `ssh -L` forwards one local port to one host and port that the SSH server can reach, and `ProxyJump` reaches a host through one or more jump hosts (reference S285). The server opens the onward connection itself, so a forward chain on that server does not see it. Whether forwarding is allowed is a server setting, and it deserves the same review as a firewall rule.

## Worked example

A phone needs access to a Pi telemetry dashboard only. Route the service subnet through the overlay, restrict the Pi's firewall to the intended management or application flows and use application authentication. Test that an unapproved peer cannot reach it. A broad 0.0.0.0/0 route and an all-ports allow rule would grant more access than this requirement needs.

Written as a WireGuard peer entry on the phone, that requirement is one line: the Pi's peer gets `AllowedIPs` set to the service subnet only. On the Pi, the phone's peer gets its single tunnel address, so the phone cannot send from any other address. Both lines are routing and access control at once.


## Practice

Complete Lab 13's peer and route plan. Identify private-key storage, peer revocation, DNS path and a recovery method if the tunnel is down. Do not put example keys from a book into a real deployment. The lab generates fresh keys locally when WireGuard is available.

Then write the phone's and the Pi's peer entries in full, with placeholder keys, and calculate the inner MTU for your path. Mark which line you would remove to revoke the phone.


## Lab: what forwarding bypasses

This optional lab needs OpenSSH client and server installed in the disposable VM. Run it as root from the `labkit` directory. It drops all new forwarded traffic on `vn-router`, starts an SSH server inside `vn-router` that accepts only a fresh lab key and allows only local forwarding, then compares a direct request with one forwarded through SSH.

```sh
python3 labs/netlab.py up
mkdir -p /tmp/vn-ssh /run/sshd && cd /tmp/vn-ssh
ssh-keygen -q -t ed25519 -N '' -f hostkey
ssh-keygen -q -t ed25519 -N '' -f userkey
printf '%s\n' 'ListenAddress 10.10.0.1' "HostKey $PWD/hostkey" "AuthorizedKeysFile $PWD/userkey.pub" 'PasswordAuthentication no' 'AllowTcpForwarding local' "PidFile $PWD/sshd.pid" 'StrictModes no' > sshd_config
ip netns exec vn-router /usr/sbin/sshd -t -f sshd_config
ip netns exec vn-router /usr/sbin/sshd -f sshd_config
cd -
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 &
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8080/health; do sleep 1; done
ip netns exec vn-router nft 'add table inet vn_course; add chain inet vn_course forward { type filter hook forward priority 0; policy drop; ct state established,related accept; }'
ip netns exec vn-client curl -sS -m 3 http://10.20.0.10:8080/health
ip netns exec vn-client ssh -i /tmp/vn-ssh/userkey -o UserKnownHostsFile=/tmp/vn-ssh/known -o StrictHostKeyChecking=accept-new -N -L 127.0.0.1:18080:10.20.0.10:8080 root@10.10.0.1 &
sleep 2
ip netns exec vn-client curl -sS -m 3 http://127.0.0.1:18080/health
kill %1 %2; kill "$(cat /tmp/vn-ssh/sshd.pid)"
python3 labs/netlab.py down
```

The direct request times out, because the forward chain drops it. The forwarded request succeeds, because the router's own SSH server makes the onward connection, which leaves through the output hook instead. When this lab was run for the course, on an IPv4-only copy of the routed topology, the direct request timed out after 3 seconds, the forwarded one returned the `victorious-course-ok` status, and the service logged that request as coming from 10.20.0.1, the router's own address. In the same environment `wg genkey` and `wg pubkey` produced keys that decode to 32 bytes, but the kernel had no WireGuard module, so no tunnel was brought up. Lab 13 covers the tunnel itself where WireGuard is available.

## On Android

An Android VPN app is built on `VpnService`, and only one VPN service is active per user or profile; starting a new one stops the old one (reference S286). Always-on VPN, available from Android 7.0, starts the VPN at boot and keeps it running. The "Block connections without VPN" option makes the system drop any traffic that does not use the VPN. A VPN app can send only some apps through the tunnel with an allowed list, or leave some apps out with a disallowed list, but not both, and it must set the list before the connection is established (reference S286). These are the phone's own split-tunnel and kill-switch controls, and they are worth checking before you assume every app's traffic uses the tunnel.

## Common mistake

A successful tunnel handshake does not establish that the application subnet is routed correctly or that the receiving firewall accepts it.

## Evidence to keep

A tunnel trust diagram and a route-and-policy verification matrix. Reading: S51, S52. Further reading: S280, S281, S295, S37, S08, S283, S284, S282, S285, S286, S275.
