---
{
  "id": 15,
  "title": "Loops spanning tree and link aggregation",
  "level": 3,
  "visual": null,
  "references": [
    "S05",
    "S27",
    "S26",
    "S177",
    "S178",
    "S185"
  ],
  "quiz": [
    {
      "question": "Why can an Ethernet loop be severe?",
      "options": [
        "The switch deletes all MAC addresses permanently",
        "Every frame becomes encrypted",
        "Frames lack an IP-style hop limit in bridging"
      ],
      "answer": 2,
      "explanation": "Repeated flooding and unstable learning can consume the bridged domain."
    },
    {
      "question": "Does a two-member link bundle always double one flow's speed?",
      "options": [
        "Yes, universally",
        "No, hashing often keeps one flow on one member",
        "Only if the flow uses DNS"
      ],
      "answer": 1,
      "explanation": "Aggregate capacity and single-flow distribution are different properties."
    },
    {
      "question": "Which failure does a second cable alone not address?",
      "options": [
        "Failure of that cable",
        "A loose connector on that cable",
        "Loss of the only switch's power"
      ],
      "answer": 2,
      "explanation": "Redundancy must cover the actual shared failure domain."
    },
    {
      "question": "Which IEEE revision removed the original Spanning Tree Protocol and incorporated Rapid STP (802.1w)?",
      "options": [
        "802.1D-2004",
        "802.3ad",
        "802.11be-2024"
      ],
      "answer": 0,
      "explanation": "The 802.1D-2003 project, published as 802.1D-2004, incorporated 802.1w and removed the Spanning Tree Protocol of its Clause 8 (reference S185)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "On Linux, bonding mode=802.3ad is the same mode as mode=?",
      "answer": [
        "4"
      ],
      "explanation": "The kernel bonding documentation says mode=802.3ad and mode=4 set the same mode (reference S27)."
    },
    {
      "question": "Two 1 Gb/s links form one aggregated link. What is the best case for a single large transfer between two hosts?",
      "options": [
        "About 2 Gb/s",
        "About 1 Gb/s",
        "About 500 Mb/s"
      ],
      "answer": 1,
      "explanation": "The hash keeps one flow on one member link, so a single flow is limited by one member; about 2 Gb/s is only possible across several flows."
    },
    {
      "type": "multi",
      "question": "A design adds a second switch and connects every host and the uplink to both switches. Which failures does that cover?",
      "options": [
        "One switch dying",
        "An uplink cable failing on one switch",
        "A bug in the application"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Redundancy covers the failure domains it actually duplicates; a second switch does nothing for an application fault."
    },
    {
      "question": "Which command turns spanning tree on for the Linux bridge br0?",
      "options": [
        "bridge fdb del br0 stp",
        "ip route add stp dev br0",
        "ip link set br0 type bridge stp_state 1"
      ],
      "answer": 2,
      "explanation": "stp_state is a bridge option of ip link; spanning tree is off by default on a Linux bridge (references S05, S178)."
    }
  ]
}
---

## Learn

Recognize a layer-2 loop. Explain spanning tree's purpose. Separate redundant paths from increased single-flow speed.

## Redundancy requires control

Ethernet frames do not have an IP-style hop limit that makes a bridge loop harmless. Broadcast and unknown-unicast traffic can circulate, consume capacity and destabilize source learning. Connecting redundant switch links without a loop-control design can create a serious outage.

Spanning Tree Protocol and its variants establish an active loop-free forwarding topology. Bridges compare identifiers and path costs to select roles and forwarding states. Some redundant links remain non-forwarding until needed. Do not treat convergence as instantaneous; the version, port roles and event all matter. Edge-port features should be used only on ports whose topology justifies them.

The original Spanning Tree Protocol is no longer in the standard. The IEEE project that became 802.1D-2004 incorporated the Rapid Spanning Tree amendment (802.1w) and removed the original protocol's clause (reference S185), and bridging is now being merged into 802.1Q (reference S26). Do not assume every device behaves the same way, though: check which variant yours runs, as the Linux section below shows.

BPDU guard is a protective feature on supported platforms that can disable an edge port when bridge protocol traffic appears unexpectedly. Root guard and loop-related protections serve other purposes. Feature names and defaults vary, so read the device's exact documentation and test a small topology before rollout.

Link aggregation groups compatible links into one logical relationship. LACP can negotiate membership. Traffic distribution commonly hashes a flow onto one member link. Two 1 Gb/s members may offer about 2 Gb/s aggregate capacity across suitable multiple flows, while a single flow remains limited by one member and protocol overhead. A bundle is not an excuse to connect arbitrary ports without matched configuration.

## Ports, roles and states on a Linux bridge

A Linux bridge has spanning tree built in, off by default. `ip link set br0 type bridge stp_state 1` turns it on (references S05, S178). Its ports move through listening and learning before forwarding, and a port that would close a loop is held in blocking. The time spent in listening and again in learning is the forward delay, 15 seconds by default; hello messages go out every 2 seconds, and a neighbour is assumed dead after 20 seconds without one (reference S05). So a newly enabled port, or a blocked port that has to take over, needs about 30 seconds before it forwards. Each bridge also has a priority, 0 to 65535, that is used during root bridge election (reference S05). `bridge link show` prints each port's current state (reference S177).

## Link aggregation on Linux

Linux calls an aggregated link a bond. Its IEEE 802.3ad dynamic link aggregation mode, which uses LACP, can be written `mode=802.3ad` or `mode=4`; both set the same mode (reference S27). The transmit hash policy, `xmit_hash_policy`, chooses the member link for each packet from header fields, so one flow stays on one member. The kernel documentation also warns that not every hash policy is 802.3ad compliant, so match the policy to what the switch at the other end expects.

## Failure domains

| What fails | What covers it |
|---|---|
| One cable or one port | A second link, made safe by spanning tree or link aggregation |
| A whole switch | A second switch, with hosts or uplinks connected to both |
| A switch's power supply | A second supply, or a second switch powered separately |
| The upstream link | A second uplink |
| The application | Nothing on this list; that needs application redundancy |

Write down which row each part of your design covers. A design that only adds cables covers only the first row.

## Worked example

Two switches have two independent cables. With the right spanning-tree design, one path can be blocked to avoid a loop. With a correctly configured link aggregation group on both switches, the two links can operate as one logical bundle. With neither design, the same cabling can create a loop. The cables alone do not determine the intended behavior.

Now put numbers on a failure. Three Linux bridges form a triangle with default timers, and one port is blocking. When the active link on the far side fails, the blocked port must pass through listening and learning, 15 seconds each, before it forwards. Expect about 30 seconds without connectivity across that path, plus the time to detect the failure if the link stays electrically up. Other spanning tree variants and settings behave differently, so measure your own devices rather than assume.

## Practice

Use three drawn switches in a triangle. Choose a root, assign example equal costs and mark a loop-free tree. Then simulate a failed active edge and describe which link could become usable. Do not create a loop on a live home LAN to observe the result. An isolated emulator is sufficient for the learning goal.

## Lab: a triangle of bridges

Run this only as root in a disposable Linux VM. Each switch is a bridge inside its own namespace, and two hosts hang off switches 1 and 3. Never connect these bridges to a physical or Wi-Fi interface, and never try a version with spanning tree off.

```sh
for n in vn-s1 vn-s2 vn-s3 vn-h1 vn-h3; do ip netns add $n; done
for s in 1 2 3; do
  ip -n vn-s$s link add br0 type bridge stp_state 1
  ip -n vn-s$s link set br0 up
done
link() {  # link <port> <switch> <peer-port> <peer-switch>
  ip link add $1 type veth peer name $3
  ip link set $1 netns $2; ip link set $3 netns $4
  ip -n $2 link set $1 master br0 up; ip -n $4 link set $3 master br0 up
}
link s12 vn-s1 s21 vn-s2
link s23 vn-s2 s32 vn-s3
link s13 vn-s1 s31 vn-s3
ip link add h1 type veth peer name s1h
ip link set h1 netns vn-h1; ip link set s1h netns vn-s1
ip -n vn-s1 link set s1h master br0 up
ip link add h3 type veth peer name s3h
ip link set h3 netns vn-h3; ip link set s3h netns vn-s3
ip -n vn-s3 link set s3h master br0 up
ip -n vn-h1 addr add 10.9.1.1/24 dev h1; ip -n vn-h1 link set h1 up
ip -n vn-h3 addr add 10.9.1.3/24 dev h3; ip -n vn-h3 link set h3 up
```

Run `for s in 1 2 3; do bridge -n vn-s$s link show; done` straight away and again after 35 seconds. Find the one inter-switch port in `blocking` state. In a second terminal start `ip netns exec vn-h1 ping -D 10.9.1.3`, then take down the other inter-switch port on that same switch with `ip -n <switch> link set <port> down`, and watch the blocked port with `bridge -n <switch> link show`.

When this lab was run for the course, every port started in `listening`; after 35 seconds one port (s13 on switch 1) was `blocking` and the rest were `forwarding`. Taking down s12 moved s13 through `listening` and `learning` to `forwarding`, and the ping lost 28 replies in a row at one per second, matching two forward delays. Which switch ends up as root, and so which port blocks, depends on the bridge identifiers in your run. In a second run the blocked port was s21 on switch 2. Taking down s23 on that switch unblocked s21 in about 30 seconds, but the ping lost nothing, because the path from h1 to h3 (s1 to s3) never crossed switch 2. Taking down s13 on switch 1 instead did cut that path. Switch 2 only noticed through missing hellos, so s21 stayed `blocking` for about 20 seconds before it went through `listening` and `learning`, and the ping lost 48 replies (about 20 + 15 + 15 seconds). If your ping loses nothing, take down a forwarding link on the path between the two hosts. Clean up with Ctrl-C and `for n in vn-s1 vn-s2 vn-s3 vn-h1 vn-h3; do ip netns del $n; done`.


## Common mistake

Redundant links, device redundancy and application redundancy solve different failure modes. A second cable does not protect against a dead switch power supply.

## Evidence to keep

A loop-free topology, a failure prediction with explicit assumptions, and the port states before and after the failure with the measured outage. Reading: S05, S27, S26, S177, S178, S185.
