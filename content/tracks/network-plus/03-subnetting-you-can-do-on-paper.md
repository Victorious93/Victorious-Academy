---
{
  "id": 3,
  "title": "Subnetting you can do on paper",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "How many usable hosts are in a /26 subnet?",
      "options": [
        "64",
        "30",
        "62"
      ],
      "answer": 2,
      "explanation": "2^6 = 64 addresses, minus network and broadcast = 62."
    },
    {
      "question": "What is the network address of 192.168.10.77/26?",
      "options": [
        "192.168.10.64",
        "192.168.10.0",
        "192.168.10.76"
      ],
      "answer": 0,
      "explanation": "The /26 block size is 64, so 77 lies in the block starting at 64."
    },
    {
      "question": "Which prefix is the smallest that fits 100 hosts?",
      "options": [
        "/26",
        "/25",
        "/24"
      ],
      "answer": 1,
      "explanation": "/25 provides 128 addresses (126 usable). /26 gives only 62."
    },
    {
      "question": "What is the broadcast address of 192.168.10.64/26?",
      "options": [
        "192.168.10.128",
        "192.168.10.255",
        "192.168.10.127"
      ],
      "answer": 2,
      "explanation": "The next subnet starts at 128, so the broadcast is 127."
    },
    {
      "question": "What is a typical IPv6 LAN prefix length?",
      "options": [
        "/64",
        "/24",
        "/32"
      ],
      "answer": 0,
      "explanation": "/64 is the standard subnet size for IPv6 LANs."
    },
    {
      "question": "How many usable hosts does a /30 have?",
      "options": [
        "4",
        "2",
        "6"
      ],
      "answer": 1,
      "explanation": "A /30 has 4 addresses; two are reserved, leaving 2."
    }
  ]
}
---

## In plain words

Subnetting is cutting a cake into portions of equal size. The prefix tells you how many slices, and the arithmetic is only counting how many seats each portion holds.

## Learn

Subnetting is the most computational part of Network+, and it is learnable in a week. Read [CIDR and subnet calculations](#lesson/8) and [VLSM](#lesson/9) for depth, and practise with this app's subnet drills until the steps are automatic.

The key facts. An IPv4 address is 32 bits. A prefix such as **/26** says the first 26 bits are the network and the remaining 6 are hosts. Number of addresses in a block is **2^(host bits)**. Usable hosts are that number **minus 2** (network and broadcast addresses) for normal subnets. The **block size** in the interesting octet is 256 minus the mask value in that octet.

A reliable method for `192.168.10.77/26`:

1. /26 means the mask is 255.255.255.192. Host bits = 6, so each subnet has 64 addresses (62 usable).
2. Interesting octet is the fourth. Block size = 256 − 192 = 64. Subnets begin at 0, 64, 128, 192.
3. 77 falls in the block that starts at 64. **Network = 192.168.10.64**, **broadcast = 192.168.10.127** (next network minus 1), **usable range = .65 to .126**.

For planning, ask "how many hosts must this subnet hold?" and pick the smallest prefix that fits: 30 hosts need 32 addresses, so a /27 (32 addresses, 30 usable). 50 hosts need 64 addresses, a /26.

For **IPv6**, know that addresses are 128 bits written in hex, that a typical LAN uses a **/64**, that `fe80::/10` is link-local, `::1` is loopback, and `2000::/3` is global unicast. The standard unique local range is `fc00::/7`.

## Worked example

Split 10.0.0.0/24 into four equal subnets. Four subnets need two extra bits, so the new prefix is /26. Blocks: 10.0.0.0/26, 10.0.0.64/26, 10.0.0.128/26 and 10.0.0.192/26, each with 62 usable hosts.

## Practice

1. Compute network, broadcast, first and last usable host for 172.16.5.200/27.
2. A department has 100 hosts. Which prefix is the smallest that fits?
3. State the usable host count for /24, /25, /26, /27, /28 and /30.

## Common mistake

Forgetting the minus 2. A /30 holds four addresses but only two usable hosts, which is why it is used for point-to-point links.
