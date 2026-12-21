---
{
  "id": 10,
  "title": "ARP and the local next hop",
  "level": 2,
  "visual": "05-routing-journey",
  "format": "cards",
  "hook": "Predict which neighbor entry a remote IPv4 destination needs, and recognize stale or missing neighbor information.",
  "evidence": "desk-checked",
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

## You ping a remote server. Whose MAC address does your computer ask for?

**You'll learn** to predict which neighbor a remote destination needs, and to spot missing neighbor information.

## Try it: local or gateway?

::: {.vblock data-type="predict" data-id="l10-c2"}
**Predict:** In the course lab, the client sends to 10.20.0.10 through 10.10.0.1. Which address does the client resolve with ARP?

- 10.20.0.10, the remote server
- 10.10.0.1, its gateway
- Both addresses at once

```json
{"answer":1,"why":"A host first makes its routing decision. The destination is remote and the route uses a gateway, so the client resolves the gateway instead. Its neighbor table should contain an entry for 10.10.0.1 on eth0, not necessarily one for the remote server."}
```
:::

## What ARP does

ARP maps an IPv4 next-hop address to a link-layer address on a local Ethernet broadcast domain. If the destination is directly connected, the host resolves it.

A request asks which device has an IPv4 address; a reply gives a MAC address. The system caches the answer in its neighbor table.

Routers do not forward ordinary ARP broadcasts. Different VLANs are different ARP domains when configured correctly; a bridge can extend one.

**Takeaway:** ARP only works inside one local link.

::: {.vdiagram data-kind="exchange"}
**Diagram: the client resolves its gateway, not the remote server.**

1. Client: the route to 10.20.0.10 goes through 10.10.0.1, so the client resolves 10.10.0.1
2. Client → Gateway 10.10.0.1: ARP request (operation 1) to the broadcast MAC address ff:ff:ff:ff:ff:ff, asking which device has 10.10.0.1
3. Gateway 10.10.0.1 → Client: ARP reply (operation 2) with its MAC address 02:00:00:00:01:01
4. Client: keeps the answer in its neighbor table, shown as 10.10.0.1 dev eth0 lladdr 02:00:00:00:01:01 REACHABLE
:::

## Inside an ARP message

For IPv4 on Ethernet, an ARP message is **28 bytes**: an 8-byte header plus sender and target MAC and IPv4 addresses.

- **Operation 1** is a request; **operation 2** is a reply.
- The Ethernet frame uses type **0x0806**.
- A request goes to the broadcast MAC **ff:ff:ff:ff:ff:ff**, with the target MAC left empty.
- The reply goes directly to the requester. Only the owner of the requested address answers.

**Takeaway:** Requests are broadcast; replies are unicast.

## Neighbor states

Linux `ip neigh` shows each entry with a state.

| State | Meaning |
|---|---|
| INCOMPLETE | Request sent, no answer yet |
| REACHABLE | Confirmed reachable recently |
| STALE | Kept, not confirmed lately; re-verified when needed |
| DELAY and PROBE | Checking whether a stale entry still works |
| FAILED | Resolution did not succeed |
| PERMANENT | Set by an administrator; does not expire |

```text
10.10.0.1 dev eth0 lladdr 02:00:00:00:01:01 REACHABLE
10.10.0.77 dev eth0  FAILED
```

A STALE entry is normal, not a fault.

::: {.vblock data-type="microcheck" data-id="l10-c5q"}
A neighbor entry shows STALE. What does that mean?

- The entry is broken and must be deleted
- The entry is kept but not confirmed lately; it is used when needed and re-verified
- The entry was configured by an administrator

```json
{"answer":1,"explanation":"STALE means the entry is kept, but its reachability has not been confirmed lately. It is used when needed and re-verified, so it is normal."}
```
:::

## Announcements, conflicts and proxies

A **gratuitous ARP** is an unasked ARP message about a host's own address, sent after an address change or failover so neighbors replace an old entry.

When two devices claim one IPv4 address, neighbors keep the reply that arrived last. Expect intermittent connectivity and a neighbor MAC that keeps changing.

A router doing **proxy ARP** answers for addresses not on the link, which can hide a wrong subnet mask.

ARP is not authentication; managed networks may add DHCP snooping and dynamic ARP inspection.

## Lab: read the symptoms

**Isolated lab only.** Run `ip neigh show` in the client namespace before and after one ping to the gateway. Then `ip neigh flush dev eth0` inside that namespace only, never on a machine you depend on.

::: {.vblock data-type="fault-finder" data-id="l10-c7"}
A destination on your own subnet does not answer, and its neighbor entry is FAILED.

- Nobody answered the ARP request: check the interface state, VLAN or wireless isolation, and whether the target holds that address
- The remote server's route is missing
- The entry is STALE, which is a fault

```json
{"symptom":"A local destination does not answer and its neighbor entry shows FAILED or INCOMPLETE.","faults":["Nobody answered the ARP request: check the interface state, VLAN or wireless isolation, and whether the target holds that address","The remote server's route is missing","The entry is STALE, which is a fault"],"answer":0,"fix":"FAILED or INCOMPLETE means resolution has not completed. Check the interface, VLAN or wireless isolation, and target ownership. If an entry exists but traffic still fails, the problem is beyond ARP."}
```
:::

Only the gateway, not the remote destination, belongs in your neighbor table. The router then resolves 10.20.0.10 on its own server-facing link.

## Common mistake → Quick fix

**Mistake:** Treating a router's destination MAC address as the final destination IP.

**Quick fix:** They identify different parts of delivery: the MAC is the next hop on this link, the IP is the end destination.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l10-c9"}
- **ARP:** maps an IPv4 next hop to a MAC on the local link only.
- **Remote destination:** resolve the gateway, not the server.
- **Request:** operation 1, broadcast ff:ff:ff:ff:ff:ff; **reply:** operation 2, unicast.
- **States:** INCOMPLETE, REACHABLE, STALE, DELAY, PROBE, FAILED, PERMANENT.
- **Duplicate address:** intermittent connectivity, neighbor MAC keeps changing.
:::
