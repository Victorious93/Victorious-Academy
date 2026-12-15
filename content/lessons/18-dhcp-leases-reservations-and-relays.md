---
{
  "id": 18,
  "title": "DHCP leases reservations and relays",
  "level": 3,
  "visual": "07-dhcp",
  "references": [
    "S31",
    "S32",
    "S14",
    "S183",
    "S194",
    "S195",
    "S196",
    "S197",
    "S198",
    "S199",
    "S200",
    "S201"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A lease lasts 86,400 seconds. With the RFC 2131 default, after how many seconds does the client first try to renew (T1)?",
      "answer": [
        "43200"
      ],
      "explanation": "T1 defaults to 0.5 times the lease: 0.5 × 86,400 = 43,200 seconds, or 12 hours (reference S31)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "For the same 86,400-second lease, after how many seconds does the client start rebinding (T2, the RFC 2131 default)?",
      "answer": [
        "75600"
      ],
      "explanation": "T2 defaults to 0.875 times the lease: 0.875 × 86,400 = 75,600 seconds, or 21 hours (reference S31)."
    },
    {
      "type": "order",
      "question": "Order the messages of an initial DHCPv4 allocation.",
      "items": [
        "DHCPDISCOVER",
        "DHCPOFFER",
        "DHCPREQUEST",
        "DHCPACK"
      ],
      "explanation": "The client discovers, the server offers, the client requests the offered address and the server acknowledges it (reference S31)."
    },
    {
      "question": "Which DHCPv4 option code carries the captive-portal URI?",
      "options": [
        "82",
        "121",
        "114"
      ],
      "answer": 2,
      "explanation": "RFC 8910 assigns code 114, replacing the earlier code 160. Option 82 is relay agent information and 121 is classless static routes (references S198, S194, S195)."
    },
    {
      "question": "At T1, how does a client try to renew its lease?",
      "options": [
        "It sends a DHCPREQUEST to the server that gave it the lease",
        "It broadcasts a DHCPDISCOVER",
        "It waits for the server to push a new lease"
      ],
      "answer": 0,
      "explanation": "At T1 the client sends a DHCPREQUEST to the leasing server; only at T2 does it broadcast a DHCPREQUEST to any server (reference S31)."
    },
    {
      "type": "multi",
      "question": "Which of these belong in a correct DHCP reservation?",
      "options": [
        "The client identity configured on the server",
        "An address outside the dynamic pool",
        "A static address typed into the client"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "A reservation is server-side: the server maps a client identity to an address kept out of the pool. A static setting on the client is a different mechanism."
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

Troubleshooting should compare the client's received configuration with the intended subnet. Check scope availability, VLAN membership, relay path and server logs. On systems that use IPv4 link-local configuration (reference S14), an address in 169.254.0.0/16 can be consistent with failed DHCP. Not every system falls back to one, so inspect actual lease evidence rather than treating the address, or its absence, as a complete diagnosis.

## The lease timeline

A lease has three times that matter. RFC 2131 sets the defaults (reference S31): T1, when the client starts renewing, is half the lease, and T2, when it starts rebinding, is 0.875 of the lease. Servers can send other values in options 58 and 59, and the RFC asks for some random variation so that clients do not all renew at once. For a 24-hour lease of 86,400 seconds, T1 is 43,200 seconds (12 hours) and T2 is 75,600 seconds (21 hours). At T1 the client sends a DHCPREQUEST to the server that gave it the lease. If that server has not answered by T2, the client broadcasts its DHCPREQUEST so that any server can extend the lease. If the lease expires with no answer, the client must stop using the address. This is why a renewal normally has no Discover in it.

## Options that matter

The lease options in RFC 2132 (reference S32) include the subnet mask (1), router (3), DNS servers (6), lease time (51), message type (53), server identifier (54), and T1 and T2 (58 and 59). A few later options matter on modern networks. Option 121 carries classless static routes: destinations with the router to use for each, beyond the single default router of option 3 (reference S195). Option 114 tells the client where a captive portal's API is; it replaced the earlier code 160 because of a conflict (reference S198). Option 82, the relay agent information option, lets a relay tell the server which circuit or port a request came from (reference S194).

## Relays, conflicts and IPv6

A relay picks up client broadcasts on its subnet and carries them to a server on another subnet, so one server can serve many VLANs; option 82 then helps the server choose the right scope. After a client receives an address it should check that nobody else is using it, for example with an ARP probe, and if the address is already in use it must send DHCPDECLINE to the server. RFC 5227 builds on that rule and ties back to lesson 10's gratuitous ARP (reference S196). For IPv6, lesson 12 covered Router Advertisements and their flags; the current DHCPv6 specification is RFC 9915, which obsoletes RFC 8415 (reference S199).

## Running a server, and rogue servers

ISC announced the end of maintenance for the ISC DHCP server at the end of 2022, and its Kea server replaces it in server implementations (reference S201). Do not build new setups on ISC DHCP. An unplanned second DHCP server, whether a misconfigured home router or a test VM bridged to the wrong network, can hand out a wrong gateway or DNS server to everyone who hears it first. Managed switches offer DHCP snooping to block server messages from ports that should not send them; check your switch's documentation. In this course, only ever start a DHCP server inside an isolated namespace or VM.

## Privacy

DHCP options can carry identifiers that let a network track a device even after it randomizes its MAC address. RFC 7844 defines anonymity profiles that tell clients how to minimize what they disclose (reference S197). Lesson 13 explained that an Android phone presents a per-network randomized MAC address by default (reference S183). A reservation keyed on a MAC address therefore only matches the address the phone actually uses on that network; take it from the server's lease list, not from the phone's box or factory label.

## Worked example

Users in VLAN 10 receive the intended 10.10.0.0/24 configuration. IoT clients in VLAN 20 receive nothing. If both VLANs use a central DHCP server, inspect VLAN 20's relay and server scope. Rebooting every client is unlikely to fix a missing relay configuration.

Now read a lease. The course's synthetic capture of one client contains six frames, built from documentation addresses (it was generated by a script and checked with a packet decoder, not recorded from a real network):

| Frame | Time | From, to | Message | What it shows |
|---|---|---|---|---|
| 1 | 0.000 s | 0.0.0.0 to 255.255.255.255 | DHCPDISCOVER | The client has no address yet and broadcasts |
| 2 | 0.002 s | 192.0.2.1 to 255.255.255.255 | DHCPOFFER | Offers 192.0.2.100: lease 86,400 s, T1 43,200 s, T2 75,600 s |
| 3 | 0.004 s | 0.0.0.0 to 255.255.255.255 | DHCPREQUEST | Asks for 192.0.2.100 from server 192.0.2.1 |
| 4 | 0.006 s | 192.0.2.1 to 255.255.255.255 | DHCPACK | The lease starts |
| 5 | 43,200 s | 192.0.2.100 to 192.0.2.1 | DHCPREQUEST | Renewal at T1, unicast to the leasing server |
| 6 | 43,200.002 s | 192.0.2.1 to 192.0.2.100 | DHCPACK | The lease is extended |

Frames 5 and 6 are a renewal with no Discover, exactly the case the lesson warned about.

::: {.vdiagram data-kind="exchange"}
**Diagram: the same six frames as a timeline.**

1. Client → Server 192.0.2.1: DHCPDISCOVER at 0.000 s, 0.0.0.0 to 255.255.255.255. The client has no address yet and broadcasts
2. Server 192.0.2.1 → Client: DHCPOFFER at 0.002 s, 192.0.2.1 to 255.255.255.255. Offers 192.0.2.100: lease 86,400 s, T1 43,200 s, T2 75,600 s
3. Client → Server 192.0.2.1: DHCPREQUEST at 0.004 s, 0.0.0.0 to 255.255.255.255. Asks for 192.0.2.100 from server 192.0.2.1
4. Server 192.0.2.1 → Client: DHCPACK at 0.006 s, 192.0.2.1 to 255.255.255.255. The lease starts
5. Client → Server 192.0.2.1: DHCPREQUEST at 43,200 s, 192.0.2.100 to 192.0.2.1. Renewal at T1, unicast to the leasing server
6. Server 192.0.2.1 → Client: DHCPACK at 43,200.002 s, 192.0.2.1 to 192.0.2.100. The lease is extended
:::

## Practice

Analyze the four-message exchange on paper, including which participant chooses and accepts the lease. On your practice VM, inspect how its network manager reports lease information. Do not start a DHCP server on your home LAN. Lab 07 uses a lease-planning exercise and an optional isolated server exercise.

Work out the timeline for an 8-hour lease of 28,800 seconds: T1 at 14,400 seconds (4 hours), T2 at 25,200 seconds (7 hours), expiry at 28,800 seconds. Then label the six frames above without looking: who sends each one, broadcast or unicast, and which ones would be missing if the client were only renewing. If you have a Linux VM, compare with what your network manager reports for its current lease.

## On Android

Android reports the result of joining a network through `NetworkCapabilities` (reference S200). `NET_CAPABILITY_VALIDATED` means the system found working internet connectivity the last time it checked, and `NET_CAPABILITY_CAPTIVE_PORTAL` means it found a captive portal the last time it probed. A phone can hold a perfectly good DHCP lease and still not be validated, which is what "connected but no internet" means. DHCP option 114 (reference S198) is one way a network can tell clients about its captive portal. Randomized MAC addresses also change what a DHCP server sees, as the Privacy section above explains (reference S183).

## Common mistake

Reserving an address inside the dynamic pool, or keying a reservation on an address the client no longer presents. Keep reservations and static addresses outside the pool, and check the identity the server actually sees in its lease list.

## Evidence to keep

A scope plan with pool, reservations and exclusions, a lease timeline with T1, T2 and expiry, and the six-frame table labelled in your own words.


## Level 3 gate

Explain where a broadcast travels, diagnose a missing VLAN on a trunk, justify a loop-control design and trace a client from wireless association to an address lease (the gates in lesson 16). Reading: S31, S32, S14, S183, S194, S195, S196, S197, S198, S199, S200, S201.
