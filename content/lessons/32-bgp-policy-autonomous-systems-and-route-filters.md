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
    "S66",
    "S304",
    "S305",
    "S306"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many iBGP sessions does a full mesh of 10 routers need?",
      "answer": [
        "45"
      ],
      "explanation": "n x (n - 1) / 2 = 10 x 9 / 2 = 45 (reference S304)."
    },
    {
      "question": "In the worked example, why does ISP-B's route beat ISP-A's?",
      "options": [
        "Its AS path is shorter",
        "Its local preference is higher, and that is checked first",
        "Its router ID is lower"
      ],
      "answer": 1,
      "explanation": "Local preference 200 beats 100 before AS path length is consulted."
    },
    {
      "question": "What does RFC 8212 require of routes from an eBGP peer with no import policy?",
      "options": [
        "Accept them all",
        "Accept only a default route",
        "Do not consider them in the decision process"
      ],
      "answer": 2,
      "explanation": "Without explicit policy, nothing is accepted or advertised on eBGP (reference S306)."
    },
    {
      "question": "A forged announcement prepends the legitimate origin AS. What does route origin validation report?",
      "options": [
        "Valid, because it checks only the origin",
        "Invalid",
        "NotFound"
      ],
      "answer": 0,
      "explanation": "RFC 6811 does not validate the AS path, so a matching origin passes (reference S305)."
    },
    {
      "type": "multi",
      "question": "Which AS numbers are reserved for private use?",
      "options": [
        "65001",
        "64511",
        "4200000001",
        "65535"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Private use is 64512 to 65534 and 4200000000 to 4294967294 (reference S66)."
    },
    {
      "question": "A prefix list permits 10.62.2.2/32 with no ge or le. Is 10.62.0.0/16 accepted?",
      "options": [
        "Yes, because it contains the /32",
        "Only if the session is iBGP",
        "No, only that exact /32 matches"
      ],
      "answer": 2,
      "explanation": "Without ge or le an entry matches one prefix and length exactly, as the lab's filter shows."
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

## How one path wins

FRRouting documents its best-path selection as an ordered list: weight, local preference, locally originated routes, AIGP, AS path length, origin, MED, external over internal, IGP cost to the next hop, and then multipath, router ID, cluster-list length and peer address as the last tie-breakers (reference S63). RFC 4271 describes the standard part of the same process, where the degree of preference comes first and "the higher degree of preference MUST be preferred" (reference S62). Weight is a local FRR setting that never leaves the router. A step is consulted only when every earlier step tied.

MED is compared only between routes from the same neighboring AS, and it is that neighbor's hint about which entry point it prefers. Local preference, by contrast, is your own policy and is shared with every iBGP peer in your AS. That is why setting local preference on import is the normal way to choose an exit, and asking a neighbor to honor your MED is a request rather than a control.

## Timers, sessions and scale

A BGP Hold Time must be zero or at least three seconds, and a reasonable maximum gap between KEEPALIVE messages is one third of the Hold Time (reference S62). A peer that dies silently is declared down only when the Hold Time expires; BFD can shorten that, as in [lesson 31](#lesson/31).

Inside one AS, iBGP speakers must normally be fully meshed, which needs n × (n − 1) / 2 sessions: 45 for 10 routers and 4,950 for 100 (reference S304). A route reflector relaxes this. It reflects routes from non-clients to its clients and from clients to everyone, and it reflects only its best path. The ORIGINATOR_ID and CLUSTER_LIST attributes let routers recognize and discard routes that loop back to them (reference S304).

## Safe defaults and origin validation

RFC 8212 says that a route from an eBGP peer with no explicit import policy shall not be considered in the decision process, and that nothing may be advertised to an eBGP peer without an explicit export policy (reference S306). FRR implements this as `bgp ebgp-requires-policy`, enabled by default in its traditional configuration (reference S63). A new eBGP session with no filters therefore exchanges nothing, which is the safe way to fail.

RFC 7454 recommends a limit on the number of routes accepted from a peer, notes that IPv4 prefixes longer than /24 and IPv6 prefixes longer than /48 are generally neither announced nor accepted on the internet, and recommends TTL security on directly connected peerings (reference S64). Private-use AS numbers are 64512 to 65534 for two-byte numbers and 4200000000 to 4294967294 for four-byte numbers (reference S66), which is why this course uses 65001 and 65002.

Route origin validation compares a route with validated ROA payloads. A route is Valid when at least one covers and matches it, Invalid when at least one covers it but none matches, and NotFound when none covers it. The RFC is explicit that this does not validate the AS path (reference S305): an announcement that prepends the legitimate origin AS to a forged path still passes.

## Worked example

Three candidate routes for 203.0.113.0/24 reach an edge router. ISP-A offers AS path 64500 64510 with local preference 100. ISP-B offers the four-AS path 64501 64520 64530 64510, but an import policy set its local preference to 200. R7 relays the same ISP-B route over iBGP with local preference 200 and an IGP cost of 20 to its next hop. Local preference is checked before AS path length, so ISP-B beats ISP-A despite the longer path. ISP-B and R7 tie on local preference, AS path, origin and MED, so the eBGP route from ISP-B beats R7's iBGP copy.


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

## Lab: rank routes and test a filter

This program applies a simplified version of the order above to the three routes from the worked example. It leaves out weight, locally originated routes, AIGP, multipath and the last tie-breakers.

```python
ORIGIN_RANK = {"igp": 0, "egp": 1, "incomplete": 2}

CANDIDATES = [
    {"via": "ISP-A", "local_pref": 100, "as_path": [64500, 64510], "origin": "igp",
     "med": 0, "ebgp": True, "igp_cost": 0, "router_id": "192.0.2.1"},
    {"via": "ISP-B", "local_pref": 200, "as_path": [64501, 64520, 64530, 64510], "origin": "igp",
     "med": 50, "ebgp": True, "igp_cost": 0, "router_id": "192.0.2.2"},
    {"via": "R7 (iBGP)", "local_pref": 200, "as_path": [64501, 64520, 64530, 64510], "origin": "igp",
     "med": 50, "ebgp": False, "igp_cost": 20, "router_id": "10.0.0.7"},
]

def ip_key(addr):
    return tuple(int(part) for part in addr.split("."))

def better(a, b):
    """Return (winner, reason) using a simplified, documented order of tie-breakers."""
    steps = [
        ("higher LOCAL_PREF", lambda r: -r["local_pref"]),
        ("shorter AS_PATH", lambda r: len(r["as_path"])),
        ("lower ORIGIN", lambda r: ORIGIN_RANK[r["origin"]]),
    ]
    for reason, key in steps:
        if key(a) != key(b):
            return (a, reason) if key(a) < key(b) else (b, reason)
    if a["as_path"][:1] == b["as_path"][:1] and a["med"] != b["med"]:
        return (a, "lower MED") if a["med"] < b["med"] else (b, "lower MED")
    for reason, key in [("eBGP over iBGP", lambda r: not r["ebgp"]),
                        ("lower IGP cost to next hop", lambda r: r["igp_cost"]),
                        ("lower router ID", lambda r: ip_key(r["router_id"]))]:
        if key(a) != key(b):
            return (a, reason) if key(a) < key(b) else (b, reason)
    return a, "identical"

best = CANDIDATES[0]
for other in CANDIDATES[1:]:
    winner, reason = better(best, other)
    loser = other if winner is best else best
    print(f"{winner['via']} beats {loser['via']}: {reason}")
    best = winner
print("Best path for 203.0.113.0/24 via", best["via"])
```

As run for the course with Python 3.13:

```text
ISP-B beats ISP-A: higher LOCAL_PREF
ISP-B beats R7 (iBGP): eBGP over iBGP
Best path for 203.0.113.0/24 via ISP-B
```

A second program tests an exact-match import filter like `VN-IN` against four received prefixes:

```python
import ipaddress

ALLOWED_IN = [ipaddress.ip_network("10.62.2.2/32")]
RECEIVED = ["10.62.2.2/32", "10.62.0.0/16", "0.0.0.0/0", "198.51.100.0/25"]

def accept(prefix):
    net = ipaddress.ip_network(prefix)
    return any(net == allowed for allowed in ALLOWED_IN)

for prefix in RECEIVED:
    print(f"{prefix:<18} {'accept' if accept(prefix) else 'deny (no exact match)'}")
```

```text
10.62.2.2/32       accept
10.62.0.0/16       deny (no exact match)
0.0.0.0/0          deny (no exact match)
198.51.100.0/25    deny (no exact match)
```

The /16 that contains 10.62.2.2 is still denied, because a prefix-list entry without `ge` or `le` matches one prefix length exactly. These programs model the policy; they do not run BGP. FRR was not run for the course, so the worked configuration above has not been tested on a live session here.

## Practice

Complete Lab 17. Explain a route with high local preference and longer AS_PATH beating another route. Then explain a received prefix being rejected by policy. Include expected denied prefixes in the test plan.

In the ranking program, raise ISP-A's local preference to 300 and predict the winner and the reason before you run it. Then set it back and give R7 the lower router ID: explain why that changes nothing.


## Common mistake

BGP is not simply "the shortest path protocol for the internet." Its decisions reflect policy, attributes and reachability constraints.

## Evidence to keep

An import/export policy and a received-versus-installed route comparison. Reading: S62, S63, S64, S65, S66. Further reading: S304, S305, S306.
