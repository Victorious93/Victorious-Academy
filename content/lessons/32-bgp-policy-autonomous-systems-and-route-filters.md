---
{
  "id": 32,
  "title": "BGP policy autonomous systems and route filters",
  "level": 6,
  "visual": null,
  "references": [
    "S62",
    "S63",
    "S64",
    "S65",
    "S66"
  ],
  "quiz": [
    {
      "question": "What is a central reason BGP may prefer a longer AS path?",
      "options": [
        "A shorter hostname",
        "Policy such as higher local preference",
        "More Ethernet broadcasts"
      ],
      "answer": 1,
      "explanation": "BGP selection considers policy attributes and is not a geographic shortest-path promise."
    },
    {
      "question": "What should a private lab's import/export policy do?",
      "options": [
        "Advertise every route automatically",
        "Trust every received default",
        "Explicitly permit intended prefixes and reject others"
      ],
      "answer": 2,
      "explanation": "Bounded filters help prevent accidental route leaks and make outcomes testable."
    },
    {
      "question": "Does an established BGP session imply accepted prefixes?",
      "options": [
        "Yes",
        "Only if TCP 179 is open",
        "No"
      ],
      "answer": 2,
      "explanation": "The session and route-policy outcome are different states."
    }
  ]
}
---

## Learn

Explain why BGP chooses policy rather than geographic distance. Read a small eBGP configuration. Design explicit import and export filters.

## Exchange reachability with policy

BGP exchanges reachable prefixes between peers. An autonomous system represents an administrative routing domain. eBGP connects different ASes, while iBGP distributes BGP information within one AS. BGP runs over TCP, commonly port 179. A TCP session is a prerequisite, not proof that the intended routes were accepted or advertised.

BGP paths carry attributes such as AS_PATH, NEXT_HOP and LOCAL_PREF. Selection is a multi-step, implementation-sensitive process. Higher local preference commonly expresses a stronger internal policy preference. A shorter AS path can matter later, but it is not a promise of lower latency or fewer physical routers. Avoid memorizing a vendor's entire selection list as a universal ordering.

Control which prefixes you accept and advertise. Explicit filters and maximum-prefix protections help limit accidental route leaks. Check next-hop reachability and whether a route is present in the relevant table. RPKI-based origin validation can evaluate authorized origin information, but it does not validate every policy choice or the complete AS path.

Use private ASNs for private labs; this edition uses 65001 and 65002. Four-octet ASNs extend the original space. Do not originate random public prefixes or connect a learning BGP session to an internet provider without an actual routing agreement and safeguards.

## Worked configuration

The example R1 has an existing loopback route 10.61.1.1/32 and a directly connected peer at 10.255.0.2. The following FRR fragment belongs in its integrated lab configuration:

```text
ip prefix-list VN-OUT seq 10 permit 10.61.1.1/32
ip prefix-list VN-IN seq 10 permit 10.62.2.2/32
router bgp 65001
 bgp router-id 10.61.1.1
 neighbor 10.255.0.2 remote-as 65002
 address-family ipv4 unicast
  network 10.61.1.1/32
  neighbor 10.255.0.2 prefix-list VN-IN in
  neighbor 10.255.0.2 prefix-list VN-OUT out
 exit-address-family
```

The companion file reverses the peer and prefix roles. The `network` statement depends on the route existing under the relevant FRR behavior. Verify both the BGP table and the kernel route. A policy that permits nothing can produce an established session with zero usable prefixes, which is a useful controlled exercise.

## Practice

Complete Lab 17. Explain a route with high local preference and longer AS_PATH beating another route. Then explain a received prefix being rejected by policy. Include expected denied prefixes in the test plan.

## Common mistake

BGP is not simply "the shortest path protocol for the internet." Its decisions reflect policy, attributes and reachability constraints.

## Evidence to keep

An import/export policy and a received-versus-installed route comparison. Reading: S62, S63, S64, S65, S66.
