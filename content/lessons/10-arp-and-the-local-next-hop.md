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

## Worked example

In the course lab, the client sends to 10.20.0.10 through 10.10.0.1. Its neighbor table should contain an entry for 10.10.0.1 on `eth0`, not necessarily an entry for the remote server. On the router's server-facing interface, the router resolves 10.20.0.10. This produces two separate local resolution events.

## Practice

After creating the isolated lab, inspect the client neighbor table before and after pinging its gateway. Capture on that namespace's `eth0` using the provided instructions. Explain a `FAILED` or `INCOMPLETE` entry as evidence that resolution has not completed at that point, then investigate interface state, VLAN and target ownership. Do not publish real MAC inventories from other people's networks.

## Common mistake

A router's destination MAC address is not the same thing as the final destination IP. They identify different parts of the delivery process.

## Evidence to keep

A two-link ARP explanation and a timestamped lab neighbor table. Reading: S18, S19.
