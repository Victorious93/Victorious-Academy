---
{
  "id": 31,
  "title": "OSPF link state and convergence",
  "level": 6,
  "visual": null,
  "references": [
    "S60",
    "S61",
    "S302",
    "S303"
  ],
  "quiz": [
    {
      "question": "What does OSPF primarily distribute?",
      "options": [
        "Link-state information",
        "User passwords",
        "Only public DNS records"
      ],
      "answer": 0,
      "explanation": "Routers build topology information and calculate paths from it."
    },
    {
      "question": "A-B costs 10, B-C 10 and A-C 30. Which A-to-C path is least cost?",
      "options": [
        "Via B at cost 20",
        "Direct at cost 30",
        "Both cost 10"
      ],
      "answer": 0,
      "explanation": "OSPF-style path arithmetic sums the link costs along the path."
    },
    {
      "question": "Does a healthy OSPF neighbor prove every desired prefix is installed?",
      "options": [
        "Yes",
        "No",
        "Only in area 0"
      ],
      "answer": 1,
      "explanation": "Advertisement, policy, path calculation and route installation still need inspection."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the worked example, what is R1's total cost to R5 with all links up?",
      "answer": [
        "35"
      ],
      "explanation": "R1 > R2 > R3 > R4 costs 10 + 10 + 10 = 30, and R4-R5 adds 5."
    },
    {
      "question": "An OSPF neighbor stays in ExStart. What is a classic cause?",
      "options": [
        "Too many advertised prefixes",
        "An interface MTU mismatch",
        "A missing default route"
      ],
      "answer": 1,
      "explanation": "The routers see each other's Hellos but cannot finish exchanging database descriptions."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "With FRR's default 100 Mbit/s reference bandwidth, what OSPF cost does a 10 Gb/s link get?",
      "answer": [
        "1"
      ],
      "explanation": "Any link of 100 Mbit/s or faster gets cost 1 by default (reference S61), which is why the reference is often raised."
    },
    {
      "question": "BFD runs with a detect multiplier of 3 and an agreed interval of 300 ms. How quickly is a failure detected?",
      "options": [
        "900 ms",
        "40 s",
        "3 s"
      ],
      "answer": 0,
      "explanation": "Detection time is the remote detect multiplier times the agreed transmit interval: 3 x 300 ms (reference S303)."
    },
    {
      "question": "In the lab, why did R1 keep sending to R2 after R2's link to R3 went down?",
      "options": [
        "Linux prefers the higher metric",
        "R2 still forwarded the packets",
        "A static route does not learn about a failure two hops away"
      ],
      "answer": 2,
      "explanation": "R2 answered with Destination Net Unreachable; only a routing protocol, or a person, would have removed R1's route."
    },
    {
      "type": "multi",
      "question": "Which are true of OSPFv3 as RFC 5340 describes it?",
      "options": [
        "It runs per link rather than per subnet",
        "It uses link-local addresses as next hops",
        "It needs an IPv4 address on every interface"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "OSPFv3 is the IPv6 version and works per link with link-local next hops (reference S302)."
    }
  ]
}
---

## Learn

Explain adjacency, link-state databases and shortest-path calculation. Compute a small least-cost path. Read a minimal lab configuration without confusing it with a production design.

## Share topology then calculate paths

OSPF is an interior gateway protocol. Routers exchange link-state information and calculate paths from their view of the topology. Link-state advertisements, the link-state database and the installed forwarding routes are different objects. A neighbor relationship that looks healthy is useful evidence, but it does not prove that every intended prefix is advertised or installed.

Routers need compatible parameters to form the expected adjacency. Area, timers, authentication, network type and MTU behavior can affect it. On broadcast networks, designated-router and backup-designated-router roles reduce adjacency overhead. A neighbor in a stable two-way state can be normal for some relationships; not every pair must be fully adjacent on a broadcast segment.

Path cost is accumulated. In a small graph, A-B costs 10, B-C costs 10 and A-C costs 30. A chooses the path through B with cost 20. If B-C fails and the control plane converges, the direct cost-30 path can become preferred. The application sees detection and convergence behavior, not just the final arithmetic.

Areas limit and organize link-state scope. Area 0 is the backbone in a conventional multi-area design. Summarization, redistribution and external routes add design choices and failure modes. Do not redistribute every route in both directions without a loop and policy analysis.

## From hello to Full

Each OSPF router sends Hello packets on its OSPF interfaces. A neighbor relationship moves through states: Init when a Hello has arrived that does not yet list this router, 2-Way when each router sees itself in the other's Hello, then ExStart, Exchange and Loading while the two describe and request database entries, and finally Full when their link-state databases agree (reference S60). On a broadcast segment, two routers that are neither the designated router (DR) nor the backup stay at 2-Way with each other by design, and go Full only with the DR and BDR.

A neighbor that stays in ExStart or Exchange is a classic sign of an interface MTU mismatch: the routers see each other's Hellos but cannot finish swapping database descriptions. Fix the MTU rather than reaching for an option that ignores it, because a real mismatch will also break large data packets.

## What the database holds

The link-state database is a collection of link-state advertisements (LSAs). In OSPFv2, router-LSAs (type 1) describe each router's own links, network-LSAs (type 2) describe a broadcast segment and are sent by its DR, summary-LSAs (types 3 and 4) carry routes between areas and the location of AS boundary routers, and AS-external-LSAs (type 5) carry routes redistributed from outside OSPF (reference S60). Every router in an area runs the same shortest-path calculation over the same database, so a database that differs between two routers shows up as inconsistent routing rather than as one obviously bad router.

OSPFv3 carries the same ideas for IPv6. It runs per link rather than per IP subnet, uses link-local addresses as next hops, and, as RFC 5340 was written, removed authentication from the protocol itself and relied on IPv6's Authentication Header or ESP instead (reference S302).

## Cost, timers and how long convergence takes

FRRouting computes a default interface cost from a reference bandwidth of 100 Mbit/s: any link of 100 Mbit/s or faster gets cost 1, and slower links get proportionally higher costs (reference S61). That default makes 100 Mb/s, 1 Gb/s and 10 Gb/s links look identical. Raising the reference to 100,000 Mbit/s (100 Gb/s) on every router gives a 1 Gb/s link cost 100 and a 10 Gb/s link cost 10, so the calculation can tell them apart. Set the same reference everywhere, or routers will disagree about which path is cheaper.

FRR's default hello interval is 10 seconds and its default dead interval is 40 seconds (reference S61). If a neighbor dies silently, without its link going down, a router can wait up to 40 seconds before it declares the neighbor lost. Only then does it flood new LSAs, rerun the shortest-path calculation and update the forwarding table. Bidirectional Forwarding Detection (BFD) shortens the first step. Its detection time is the remote system's detect multiplier times the agreed transmit interval (reference S303), so a multiplier of 3 at 300 ms detects a failure in 900 ms. A link that goes physically down is usually noticed faster still, because the interface itself reports it.

## Worked example

Five routers have these link costs: R1-R2 10, R1-R3 30, R2-R3 10, R2-R4 40, R3-R4 10 and R4-R5 5. From R1, the cheapest path to R4 is R1 > R2 > R3 > R4 at 10 + 10 + 10 = 30, which beats R1 > R2 > R4 at 10 + 40 = 50. R5 adds 5, for a total of 35. If R2-R3 fails, R3 is reached directly at 30, R4 through R3 at 30 + 10 = 40 rather than through R2 at 50, and R5 at 45. The lab below checks this table with a short program.


## Worked configuration

The bundled `frr/ospf-r1.conf` is a small FRRouting example for an isolated router whose lab interface is `eth0` and address is 10.255.0.1/30. Its neighbor uses .2. The relevant intent is:

```text
interface eth0
 ip ospf area 0.0.0.0
 ip ospf network point-to-point
!
router ospf
 ospf router-id 10.255.255.1
 passive-interface default
 no passive-interface eth0
```

This is configuration content for an FRR lab router, not a shell command. The full file includes the advertised loopback and corresponding neighbor file. FRR packaging and integrated configuration behavior vary by release; the lab README explains how to use disposable VMs and which checks to run. Inspect `show ip ospf neighbor`, the database and routing table.

## Lab: compute the paths, then see what static routes cannot do

Shortest-path-first is Dijkstra's algorithm. This standard-library Python program computes R1's table for the worked example, then again after R2-R3 fails:

```python
import heapq

LINKS = {("R1", "R2"): 10, ("R1", "R3"): 30, ("R2", "R3"): 10,
         ("R2", "R4"): 40, ("R3", "R4"): 10, ("R4", "R5"): 5}

def graph(links):
    g = {}
    for (a, b), cost in links.items():
        g.setdefault(a, {})[b] = cost
        g.setdefault(b, {})[a] = cost
    return g

def spf(g, root):
    dist, prev, queue = {root: 0}, {}, [(0, root)]
    while queue:
        d, node = heapq.heappop(queue)
        if d > dist[node]:
            continue
        for nbr, cost in sorted(g[node].items()):
            if d + cost < dist.get(nbr, float("inf")):
                dist[nbr], prev[nbr] = d + cost, node
                heapq.heappush(queue, (d + cost, nbr))
    return dist, prev

def path(prev, root, dest):
    hops = [dest]
    while hops[-1] != root:
        hops.append(prev[hops[-1]])
    return " > ".join(reversed(hops))

def report(links, title):
    dist, prev = spf(graph(links), "R1")
    print(title)
    for dest in sorted(dist):
        if dest != "R1":
            print(f"  {dest}: cost {dist[dest]:>2}  path {path(prev, 'R1', dest)}")

report(LINKS, "All links up")
down = {k: v for k, v in LINKS.items() if k != ("R2", "R3")}
report(down, "After R2-R3 fails")
```

Its output, as run for the course with Python 3.13:

```text
All links up
  R2: cost 10  path R1 > R2
  R3: cost 20  path R1 > R2 > R3
  R4: cost 30  path R1 > R2 > R3 > R4
  R5: cost 35  path R1 > R2 > R3 > R4 > R5
After R2-R3 fails
  R2: cost 10  path R1 > R2
  R3: cost 30  path R1 > R3
  R4: cost 40  path R1 > R3 > R4
  R5: cost 45  path R1 > R3 > R4 > R5
```

The second half shows why a routing protocol matters. Run this as root in a disposable VM. It builds a triangle of three network namespaces, gives R3 the loopback address 10.63.3.3/32, and gives R1 two static routes to it, through R2 with metric 20 and directly with metric 30, mirroring an OSPF result. Linux prefers the lower metric.

```sh
for n in vn-r1 vn-r2 vn-r3; do ip netns add $n; ip -n $n link set lo up; done
ip link add r1b netns vn-r1 type veth peer name r2a netns vn-r2
ip link add r2c netns vn-r2 type veth peer name r3b netns vn-r3
ip link add r1c netns vn-r1 type veth peer name r3a netns vn-r3
ip -n vn-r1 addr add 10.255.12.1/30 dev r1b; ip -n vn-r2 addr add 10.255.12.2/30 dev r2a
ip -n vn-r2 addr add 10.255.23.1/30 dev r2c; ip -n vn-r3 addr add 10.255.23.2/30 dev r3b
ip -n vn-r1 addr add 10.255.13.1/30 dev r1c; ip -n vn-r3 addr add 10.255.13.2/30 dev r3a
ip -n vn-r3 addr add 10.63.3.3/32 dev lo
for p in "vn-r1 r1b" "vn-r1 r1c" "vn-r2 r2a" "vn-r2 r2c" "vn-r3 r3a" "vn-r3 r3b"; do set -- $p; ip -n $1 link set $2 up; done
ip netns exec vn-r2 sysctl -qw net.ipv4.ip_forward=1
ip -n vn-r2 route add 10.63.3.3/32 via 10.255.23.2
ip -n vn-r3 route add 10.255.12.0/30 via 10.255.23.1
ip -n vn-r1 route add 10.63.3.3/32 via 10.255.12.2 metric 20
ip -n vn-r1 route add 10.63.3.3/32 via 10.255.13.2 metric 30
ip -n vn-r1 route show 10.63.3.3
ip -n vn-r1 route get 10.63.3.3
ip netns exec vn-r1 ping -c 2 -W 1 10.63.3.3
ip -n vn-r2 link set r2c down
ip -n vn-r1 route get 10.63.3.3
ip netns exec vn-r1 ping -c 2 -W 1 10.63.3.3
ip -n vn-r1 route del 10.63.3.3/32 via 10.255.12.2 metric 20
ip -n vn-r1 route get 10.63.3.3
ip netns exec vn-r1 ping -c 2 -W 1 10.63.3.3
for n in vn-r1 vn-r2 vn-r3; do ip netns del $n; done
```

When this lab was run for the course, `ip route get` chose R2 and the pings got replies with TTL 63, one router hop away. After R2's link to R3 went down, R1 still chose R2, because nothing told R1 about a failure two hops away, and the pings came back as "Destination Net Unreachable" from 10.255.12.2. Only after the metric-20 route was deleted by hand did R1 use the direct path, with replies at TTL 64. OSPF automates exactly that step: R2 would flood a new router-LSA, R1 would rerun the calculation and replace the route. FRR itself was not run for the course, so the worked configuration above has not been tested here.

## Practice

Complete Lab 16's three-router paper topology, then optionally deploy the two-router FRR example in an isolated VM pair. Predict advertised prefixes and capture the neighbor state. Break only the lab interface and time recovery. Explain why a valid neighbor relationship can coexist with a missing desired route.

Then change the R1-R3 cost in the program to 15, predict R1's new table before you run it, and check your prediction. On paper, recompute the costs of a 1 Gb/s and a 10 Gb/s link with FRR's default reference bandwidth and with a 100,000 Mbit/s reference.


## Common mistake

OSPF cost and a platform's preference between different routing sources are not the same setting. Keep protocol calculation separate from which candidate route the routing manager installs.

## Evidence to keep

A cost calculation, adjacency evidence and a convergence observation. Reading: S60, S61. Further reading: S302, S303.
