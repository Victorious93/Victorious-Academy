---
{
  "id": 10,
  "title": "ARP and the local next hop",
  "level": 2,
  "visual": "05-routing-journey",
  "references": [
    "S18",
    "S19"
  ],
  "quiz": [
    {
      "question": "Before sending to a remote subnet, which ARP entry does a client commonly need?",
      "options": [
        "The remote web certificate",
        "Every remote router's entry",
        "Its local gateway's entry"
      ],
      "answer": 2,
      "explanation": "ARP resolves an IPv4 next hop only on the local link."
    },
    {
      "question": "Does ARP authenticate the claimed owner of an address?",
      "options": [
        "Yes, through TLS",
        "No",
        "Yes, through the subnet mask"
      ],
      "answer": 1,
      "explanation": "ARP by itself does not provide cryptographic identity verification."
    },
    {
      "question": "What does an INCOMPLETE neighbor entry establish?",
      "options": [
        "The remote application is healthy",
        "The DNS zone was deleted",
        "Resolution has not completed at that point"
      ],
      "answer": 2,
      "explanation": "The entry is evidence about local neighbor resolution, not a complete diagnosis."
    },
    {
      "question": "To which destination MAC address is an ARP request sent on Ethernet?",
      "options": [
        "The MAC address of the default gateway",
        "ff:ff:ff:ff:ff:ff",
        "00:00:00:00:00:00"
      ],
      "answer": 1,
      "explanation": "A request is broadcast to the whole link because the sender does not yet know the owner of the address."
    },
    {
      "question": "How long is an ARP message for IPv4 over Ethernet, excluding the Ethernet header?",
      "options": [
        "64 bytes",
        "14 bytes",
        "28 bytes"
      ],
      "answer": 2,
      "explanation": "An 8-byte fixed part plus two 10-byte address pairs (6-byte MAC and 4-byte IPv4 address each) gives 28 bytes."
    },
    {
      "question": "An `ip neigh` entry for your gateway shows STALE. What does that mean?",
      "options": [
        "The entry is kept but its reachability has not been confirmed recently; it will be re-verified when used",
        "Resolution failed and the gateway does not exist",
        "An administrator configured the entry statically"
      ],
      "answer": 0,
      "explanation": "STALE is a normal state. FAILED means resolution did not succeed and PERMANENT means an administrator configured it."
    }
  ]
}
---

## Learn

Explain ARP's scope. Predict the neighbor entry needed for a remote IPv4 destination. Recognize stale or missing neighbor information.

## Resolve an address on a link

ARP maps an IPv4 next-hop address to a link-layer address on a local Ethernet broadcast domain. A host first makes its routing decision. If the destination is directly connected, it resolves that destination. If the route uses a gateway, it resolves the gateway instead. Routers do not forward ordinary ARP broadcasts across routed boundaries.

An ARP request asks which device has a particular IPv4 address. A reply provides a MAC address. The operating system retains neighbor information so it does not repeat the exchange for every packet. Entries have state and can expire or be refreshed. Linux displays the IPv4 and IPv6 neighbor tables with `ip neigh`.

ARP is not authentication. Address conflicts, accidental misconfiguration and malicious replies can misdirect traffic. Managed networks may use controls such as DHCP snooping and dynamic ARP inspection, but those depend on correct platform configuration. A static neighbor entry can help a bounded test; it is not a general replacement for address management and monitoring.

Different VLANs are different ARP domains when configured correctly. A bridge can extend the domain. Wireless isolation or switch policy can prevent two devices from communicating even when their configured prefixes look compatible. Keep the actual link topology separate from the host's addressing assumptions.

## What is inside an ARP message

For IPv4 on Ethernet an ARP message is 28 bytes: an 8-byte header that names the hardware and protocol types, the address sizes and the operation, followed by the sender's MAC and IPv4 address and the target's MAC and IPv4 address. Operation 1 is a request and operation 2 is a reply. The Ethernet frame that carries it uses the type value 0x0806. A request is sent to the broadcast MAC address ff:ff:ff:ff:ff:ff so that every device on the link sees it, with the target MAC field left empty. The reply is sent directly to the requester. Only the device that owns the requested address answers.

## Announcements and conflicts

A host can send an ARP message about its own address without being asked. This is called a gratuitous ARP. Hosts use it after an address change or a failover so that neighbors replace an old entry, and some use it to check that nobody else already holds the address. When two devices claim the same IPv4 address, neighbors keep updating the entry to whichever reply arrived last. The symptom is intermittent connectivity that follows no pattern, with a neighbor entry whose MAC address keeps changing. A router that performs proxy ARP answers on behalf of addresses that are not on the link, which can hide a wrong subnet mask because everything seems to work.

## The states of a neighbor entry

The Linux `ip neigh` command (reference S19) shows each entry with a state.

| State | Meaning |
|---|---|
| INCOMPLETE | A request has been sent and no answer has arrived yet. |
| REACHABLE | The neighbor was confirmed reachable recently. |
| STALE | The entry is kept, but its reachability has not been confirmed lately. It is used when needed and re-verified. |
| DELAY and PROBE | The system is checking whether a stale entry still works. |
| FAILED | Resolution did not succeed. |
| PERMANENT | The entry was configured by an administrator and does not expire. |

Entries move between these states as time passes and traffic flows, so a STALE entry is normal and not a fault. A typical table looks like this, using a locally administered MAC address:

```text
10.10.0.1 dev eth0 lladdr 02:00:00:00:01:01 REACHABLE
10.10.0.77 dev eth0  FAILED
```

## Reading the symptoms

If a destination on your own subnet does not answer and its entry is FAILED or INCOMPLETE, nobody answered the request: check the interface state, the VLAN or wireless isolation, and whether the target really holds that address. If an entry exists but the traffic still fails, the problem is beyond ARP. If an entry contains an unexpected MAC address, suspect a duplicate address or a proxy. Remember also that a remote destination should not appear in your neighbor table at all, only its gateway should.

## Worked example

In the course lab, the client sends to 10.20.0.10 through 10.10.0.1. Its neighbor table should contain an entry for 10.10.0.1 on `eth0`, not necessarily an entry for the remote server. On the router's server-facing interface, the router resolves 10.20.0.10. This produces two separate local resolution events.

::: {.vdiagram data-kind="exchange"}
**Diagram: the client resolves its gateway, not the remote server.**

1. Client: the route to 10.20.0.10 goes through 10.10.0.1, so the client resolves 10.10.0.1
2. Client → Gateway 10.10.0.1: ARP request (operation 1) to the broadcast MAC address ff:ff:ff:ff:ff:ff, asking which device has 10.10.0.1
3. Gateway 10.10.0.1 → Client: ARP reply (operation 2) with its MAC address 02:00:00:00:01:01
4. Client: keeps the answer in its neighbor table, shown as 10.10.0.1 dev eth0 lladdr 02:00:00:00:01:01 REACHABLE
:::

## Practice

After creating the isolated lab, inspect the client neighbor table before and after pinging its gateway. Capture on that namespace's `eth0` using the provided instructions. Explain a `FAILED` or `INCOMPLETE` entry as evidence that resolution has not completed at that point, then investigate interface state, VLAN and target ownership. Do not publish real MAC inventories from other people's networks.

In the isolated lab, run `ip neigh show` in the client namespace before and after one ping to the gateway and write down what changed. Then use `ip neigh flush dev eth0` inside that namespace only, ping again and observe how the entry reappears. Do not run flush on a machine whose connectivity you depend on without a way back in.

## Common mistake

A router's destination MAC address is not the same thing as the final destination IP. They identify different parts of the delivery process.

## Evidence to keep

A two-link ARP explanation and a timestamped lab neighbor table. Reading: S18, S19.
