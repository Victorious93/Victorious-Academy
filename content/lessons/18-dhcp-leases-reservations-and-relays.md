---
{
  "id": 18,
  "title": "DHCP leases reservations and relays",
  "level": 3,
  "visual": "07-dhcp",
  "references": [
    "S31",
    "S32"
  ],
  "quiz": [
    {
      "question": "Which is a common initial DHCPv4 sequence?",
      "options": [
        "Discover Offer Request Acknowledge",
        "SYN ACK FIN CLOSE",
        "Query Sign Encrypt Route"
      ],
      "answer": 0,
      "explanation": "The four-message pattern describes common initial allocation, not every renewal."
    },
    {
      "question": "What is the purpose of a DHCP relay?",
      "options": [
        "Carry appropriate DHCP exchanges between subnets and a server",
        "Encrypt every lease",
        "Forward every broadcast everywhere"
      ],
      "answer": 0,
      "explanation": "A relay supports DHCP's specific cross-subnet workflow."
    },
    {
      "question": "Is a DHCP reservation the same as a static setting on the client?",
      "options": [
        "Yes, always",
        "Only in IPv6",
        "No"
      ],
      "answer": 2,
      "explanation": "A reservation is server-managed allocation; manual client configuration is another mechanism."
    }
  ]
}
---

## Learn

Explain initial DHCPv4 allocation and renewal. Separate a reservation from a static host setting. Recognize the role of a relay.

## Give clients consistent configuration

DHCP provides configuration such as an address lease, subnet mask, router and DNS information. A common initial DHCPv4 exchange is Discover, Offer, Request and Acknowledge. Real clients can renew an existing lease without repeating that exact four-message pattern. Do not label every missing Discover packet as a fault.

A lease has a lifetime. The client attempts renewal and later rebinding according to its state and received timing parameters. Reservations associate a predictable allocation with a client identity in the server's configuration. A manually configured static address on a device is a different mechanism. Keep reserved and static addresses out of any conflicting dynamic pool.

Initial broadcasts remain local unless a DHCP relay helps carry requests to a server on another subnet. The server uses relay information and configuration to choose the appropriate allocation. A relay is not a generic command to forward every broadcast. Multiple unplanned servers can supply conflicting gateways, DNS settings or leases.

Troubleshooting should compare the client's received configuration with the intended subnet. Check scope availability, VLAN membership, relay path and server logs. A link-local address can be consistent with failed DHCP, but inspect actual lease evidence rather than treating the address alone as a complete diagnosis.

## Worked example

Users in VLAN 10 receive the intended 10.10.0.0/24 configuration. IoT clients in VLAN 20 receive nothing. If both VLANs use a central DHCP server, inspect VLAN 20's relay and server scope. Rebooting every client is unlikely to fix a missing relay configuration.

## Practice

Analyze the four-message exchange on paper, including which participant chooses and accepts the lease. On your practice VM, inspect how its network manager reports lease information. Do not start a DHCP server on your home LAN. Lab 07 uses a lease-planning exercise and an optional isolated server exercise.

## Level 3 gate

Explain where a broadcast travels, diagnose a missing VLAN on a trunk, justify a loop-control design and trace a client from wireless association to an address lease. Reading: S31, S32.
