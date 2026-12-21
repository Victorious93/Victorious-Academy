---
{
  "id": 18,
  "title": "DHCP leases reservations and relays",
  "level": 3,
  "visual": "07-dhcp",
  "format": "cards",
  "hook": "Explain initial DHCPv4 allocation and renewal, and separate a reservation from a static host setting.",
  "evidence": "desk-checked",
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

## Your laptop got an address, but the IoT VLAN got nothing. Where do you look?

**You'll learn** to explain initial DHCPv4 allocation and renewal, separate a reservation from a static host setting, and recognize what a relay does.

## Try it: reboot or relay?

::: {.vblock data-type="predict" data-id="l18-c2"}
**Predict:** Users in VLAN 10 receive the intended 10.10.0.0/24 configuration. IoT clients in VLAN 20 receive nothing. Both VLANs use a central DHCP server. What should you inspect first?

- Every IoT client, by rebooting them
- VLAN 20's relay and server scope
- The DNS server

```json
{"answer":1,"why":"If both VLANs use a central DHCP server, inspect VLAN 20's relay and server scope. Rebooting every client is unlikely to fix a missing relay configuration. Initial broadcasts remain local unless a DHCP relay helps carry requests to a server on another subnet."}
```
:::

## Give clients consistent configuration

DHCP provides a lease, mask, router and DNS information. A common initial DHCPv4 exchange is **Discover, Offer, Request and Acknowledge**. Renewals need not repeat it.

A **reservation** ties a predictable allocation to a client identity on the server. A static address set on the device is different. Keep both out of the dynamic pool.

**Takeaway:** A reservation is server-managed; a static setting lives on the client.

## The lease timeline

RFC 2131 defaults: **T1**, when renewal starts, is half the lease; **T2**, when rebinding starts, is 0.875 of the lease. Servers can send other values in options 58 and 59.

For 86,400 seconds, T1 is 43,200 seconds and T2 is 75,600 seconds. At T1 the client sends a DHCPREQUEST to the leasing server. If unanswered by T2, it broadcasts its DHCPREQUEST. If the lease expires, the client must stop using the address.

::: {.vblock data-type="microcheck" data-id="l18-c4q"}
A lease lasts 28,800 seconds (8 hours). After how many seconds does the client first try to renew (T1, RFC 2131 default)?

```json
{"type":"typed","numeric":true,"answer":["14400"],"explanation":"T1 is half the lease: 0.5 × 28,800 = 14,400 seconds (4 hours). T2 is 25,200 seconds (7 hours), and the lease expires at 28,800 seconds."}
```
:::

## Read a lease: six frames

The course's synthetic capture shows the initial exchange, DHCPDISCOVER, DHCPOFFER, DHCPREQUEST and DHCPACK, from 0.000 s to 0.006 s (0.002 s and 0.004 s in between), from 0.0.0.0 to 255.255.255.255. At 43,200 seconds, frames 5 and 6 show a renewal at T1 with no Discover: a DHCPREQUEST from 192.0.2.100 unicast to server 192.0.2.1, then a DHCPACK at 43,200.002 s.

::: {.vdiagram data-kind="exchange"}
**Diagram: the same six frames as a timeline.**

1. Client → Server 192.0.2.1: DHCPDISCOVER at 0.000 s, 0.0.0.0 to 255.255.255.255. The client has no address yet and broadcasts
2. Server 192.0.2.1 → Client: DHCPOFFER at 0.002 s, 192.0.2.1 to 255.255.255.255. Offers 192.0.2.100: lease 86,400 s, T1 43,200 s, T2 75,600 s
3. Client → Server 192.0.2.1: DHCPREQUEST at 0.004 s, 0.0.0.0 to 255.255.255.255. Asks for 192.0.2.100 from server 192.0.2.1
4. Server 192.0.2.1 → Client: DHCPACK at 0.006 s, 192.0.2.1 to 255.255.255.255. The lease starts
5. Client → Server 192.0.2.1: DHCPREQUEST at 43,200 s, 192.0.2.100 to 192.0.2.1. Renewal at T1, unicast to the leasing server
6. Server 192.0.2.1 → Client: DHCPACK at 43,200.002 s, 192.0.2.1 to 192.0.2.100. The lease is extended
:::

## Options, relays, rogues and privacy

RFC 2132 options include the subnet mask (1), router (3) and DNS servers (6). Option 121 carries classless static routes. Option 114 names a captive portal's API and replaced code 160. Option 82 lets a relay report which port a request came from.

A relay lets one server serve many VLANs. A client should check its new address and send DHCPDECLINE if it is in use.

::: {.vblock data-type="fault-finder" data-id="l18-c6"}
Many clients suddenly receive a wrong gateway or DNS server.

- An unplanned second DHCP server, such as a misconfigured home router or a test VM bridged to the wrong network
- The lease reached T1
- The clients use randomized MAC addresses

```json
{"symptom":"Many clients suddenly receive a wrong gateway or DNS server.","faults":["An unplanned second DHCP server, such as a misconfigured home router or a test VM bridged to the wrong network","The lease reached T1","The clients use randomized MAC addresses"],"answer":0,"fix":"An unplanned second DHCP server can hand out a wrong gateway or DNS server to everyone who hears it first. Managed switches offer DHCP snooping to block server messages from ports that should not send them. In this course, only ever start a DHCP server inside an isolated namespace or VM."}
```
:::

DHCP options can identify a device after MAC randomization (RFC 7844). Key reservations on the address in the server's lease list.

## On Android

`NET_CAPABILITY_VALIDATED` means the system found working internet the last time it checked. A phone can hold a good DHCP lease and still not be validated: "connected but no internet".

## Common mistake → Quick fix

**Mistake:** Reserving an address inside the dynamic pool, or keying a reservation on an address the client no longer presents.

**Quick fix:** Keep reservations and static addresses outside the pool, and check the identity the server actually sees in its lease list.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l18-c9"}
- **Initial allocation:** Discover, Offer, Request, Acknowledge. Renewals skip Discover.
- **T1:** half the lease, unicast DHCPREQUEST to the leasing server. **T2:** 0.875, broadcast DHCPREQUEST.
- **Relay:** carries DHCP between a subnet and a server elsewhere.
- **Reservation:** server-side identity to address, outside the pool.
- **Option 114:** captive-portal URI. **Option 82:** relay agent information.
:::

## Level 3 gate

Explain where a broadcast travels, diagnose a missing VLAN on a trunk, justify a loop-control design and trace a client from wireless association to an address lease (the gates in lesson 16). Reading: S31, S32, S14, S183, S194, S195, S196, S197, S198, S199, S200, S201.
