---
{
  "id": 3,
  "title": "Subnetting you can do on paper",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "How many usable hosts are in a /26 subnet?",
      "options": [
        "62",
        "64",
        "30"
      ],
      "answer": 0,
      "explanation": "2^6 = 64 addresses, minus network and broadcast = 62."
    },
    {
      "question": "What is the network address of 192.168.10.77/26?",
      "options": [
        "192.168.10.0",
        "192.168.10.64",
        "192.168.10.76"
      ],
      "answer": 1,
      "explanation": "The /26 block size is 64, so 77 lies in the block starting at 64."
    },
    {
      "question": "Which prefix is the smallest that fits 100 hosts?",
      "options": [
        "/26",
        "/24",
        "/25"
      ],
      "answer": 2,
      "explanation": "/25 provides 128 addresses (126 usable). /26 gives only 62."
    },
    {
      "question": "What is the broadcast address of 192.168.10.64/26?",
      "options": [
        "192.168.10.127",
        "192.168.10.128",
        "192.168.10.255"
      ],
      "answer": 0,
      "explanation": "The next subnet starts at 128, so the broadcast is 127."
    },
    {
      "question": "What is a typical IPv6 LAN prefix length?",
      "options": [
        "/24",
        "/64",
        "/32"
      ],
      "answer": 1,
      "explanation": "/64 is the standard subnet size for IPv6 LANs."
    },
    {
      "question": "How many usable hosts does a /30 have?",
      "options": [
        "4",
        "6",
        "2"
      ],
      "answer": 2,
      "explanation": "A /30 has 4 addresses; two are reserved, leaving 2."
    },
    {
      "question": "What is the correct summary of 192.168.0.0/24 through 192.168.3.0/24?",
      "options": [
        "192.168.0.0/22",
        "192.168.0.0/23",
        "192.168.0.0/16"
      ],
      "answer": 0,
      "explanation": "Four aligned contiguous /24 networks equal one /22."
    },
    {
      "question": "How many times may :: appear in an IPv6 address?",
      "options": [
        "Twice",
        "Once",
        "Any number"
      ],
      "answer": 1,
      "explanation": "Using it twice would make the address ambiguous."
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

## Going deeper: VLSM, summarisation and special addresses

**VLSM** gives each subnet the size it needs. Plan from the largest requirement down. From 192.168.1.0/24: a 100-host LAN needs a /25 (192.168.1.0/25, 126 usable); a 50-host LAN fits a /26 (192.168.1.128/26, 62 usable); a 20-host LAN needs a /27 (192.168.1.192/27, 30 usable); and a point-to-point link takes a /30 (192.168.1.224/30). Allocating largest first keeps blocks aligned and avoids overlap.

**Summarisation** advertises several contiguous networks as one route. 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24 and 192.168.3.0/24 summarise to **192.168.0.0/22**, because four /24 blocks equal one /22. The blocks must be contiguous and aligned to the summary's boundary.

Recognise special IPv4 ranges: **127.0.0.0/8** loopback, **169.254.0.0/16** link-local (APIPA), **224.0.0.0/4** multicast, and **100.64.0.0/10**, used by providers for carrier-grade NAT. For IPv6, drop leading zeros in each group and replace **one** run of all-zero groups with `::`, so 2001:0db8:0000:0000:0000:ff00:0042:8329 becomes **2001:db8::ff00:42:8329**. You may use `::` only once in an address, otherwise it would be ambiguous.

## Practice

1. Compute network, broadcast, first and last usable host for 172.16.5.200/27.
2. A department has 100 hosts. Which prefix is the smallest that fits?
3. State the usable host count for /24, /25, /26, /27, /28 and /30.

## Common mistake

Forgetting the minus 2. A /30 holds four addresses but only two usable hosts, which is why it is used for point-to-point links.
