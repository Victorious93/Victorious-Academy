---
{
  "id": 8,
  "title": "CIDR and subnet calculations",
  "level": 2,
  "visual": "03-subnetting",
  "references": [
    "S15",
    "S16",
    "S17"
  ],
  "quiz": [
    {
      "question": "What is the network of 192.168.50.77/26?",
      "options": [
        "192.168.50.64/26",
        "192.168.50.0/26",
        "192.168.50.77/26"
      ],
      "answer": 0,
      "explanation": "A /26 has blocks of 64; 77 lies in the 64 through 127 block."
    },
    {
      "question": "How many conventional usable addresses are in an IPv4 /27?",
      "options": [
        "30",
        "27",
        "32"
      ],
      "answer": 0,
      "explanation": "A /27 contains 32 addresses; conventional multi-access use reserves two."
    },
    {
      "question": "Which statement about /31 is correct?",
      "options": [
        "Both addresses can be used on supported point-to-point links",
        "It is identical to a /32",
        "It always has negative usable hosts"
      ],
      "answer": 0,
      "explanation": "The point-to-point exception avoids the usual network and broadcast reservation."
    },
    {
      "question": "What is the broadcast address of 172.16.45.200/21?",
      "options": [
        "172.16.45.255",
        "172.16.48.255",
        "172.16.47.255"
      ],
      "answer": 2,
      "explanation": "The block size in the third octet is 8, so the network is 172.16.40.0 and the block ends at 172.16.47.255."
    },
    {
      "question": "Which dotted mask corresponds to /21?",
      "options": [
        "255.255.248.0",
        "255.255.240.0",
        "255.255.252.0"
      ],
      "answer": 0,
      "explanation": "21 ones leave 3 host bits in the third octet, so that octet is 256 minus 8, which is 248."
    },
    {
      "question": "A host is configured as 10.1.5.200/22. How does it treat the destination 10.1.8.3?",
      "options": [
        "As local: it resolves 10.1.8.3 by ARP",
        "As off-link: it sends the packet to its default gateway",
        "As invalid, because it is in a different first octet"
      ],
      "answer": 1,
      "explanation": "The host's subnet is 10.1.4.0/22, which ends at 10.1.7.255, so 10.1.8.3 is outside it and goes to the gateway."
    }
  ]
}
---

## Learn

Convert a prefix into a subnet size. Find a network, broadcast and usable range. Explain the /31 and /32 exceptions.

## Count the variable bits

CIDR writes a network as address/prefix-length. For IPv4, a prefix /p leaves 32 minus p host bits, so a block contains 2^(32-p) addresses. Conventional multi-access subnets reserve the first address as the subnet identifier and the last as the directed broadcast address. Their usual usable count is total minus two. Do not apply that subtraction to every prefix.

A /31 can use both addresses on a supported point-to-point link, where the usual network and broadcast distinction is not needed. A /32 represents a single address, often a host route or loopback. Historic classful labels such as "Class C" are poor substitutes for an actual prefix. Modern routing uses explicit prefix lengths.

For a /26, 6 bits vary: 64 total addresses, typically 62 usable. The dotted mask is 255.255.255.192. Boundaries in the final octet are 0, 64, 128 and 192. Any final-octet value from 64 through 127 belongs to the second /26 when the earlier octets match.

To calculate without memorized tables, convert the address to an integer and clear its host bits. The included Python calculator uses the standard `ipaddress` module for this operation. Practice manually first so the calculator becomes a verification aid rather than an unexplained answer machine.

## Masks and block sizes

A mask writes the prefix as four octets: the network bits are ones and the host bits are zeros. Only the octet where the boundary falls is neither 255 nor 0, and that octet decides the block size. Block size equals 256 minus the mask value in that octet.

| Prefix | Mask | Block size (final octet) | Total | Conventional usable |
|---|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |

For prefixes shorter than /24 the same idea applies one octet to the left. A /21 mask is 255.255.248.0, so the interesting octet is the third and the block size is 256 - 248 = 8 in that octet.

## Three steps without a calculator

First, find the interesting octet, which is the first one whose mask value is not 255. Second, compute the block size, which is 256 minus that mask value. Third, find the largest multiple of the block size that does not exceed the address's value in that octet. That multiple is the network's value in that octet, every later octet of the network address is 0, and the broadcast address is the network plus the block size minus one in that octet, with every later octet 255.

For 172.16.45.200/21 the interesting octet is the third, the block size is 8 and the multiples of 8 near 45 are 40 and 48. So the network is 172.16.40.0/21, the mask is 255.255.248.0, the broadcast address is 172.16.47.255 and the usable range is 172.16.40.1 through 172.16.47.254, which is 2,046 conventional usable addresses.

## Same subnet or not?

To decide whether two addresses share a subnet, compute the network of one and test the other. With the prefix /22 on 10.1.5.200 the third octet block size is 4, so the network is 10.1.4.0/22 and it spans 10.1.4.0 to 10.1.7.255. The address 10.1.7.3 lies inside that range, so a host configured as 10.1.5.200/22 treats 10.1.7.3 as local and resolves it by ARP. The address 10.1.8.3 lies outside, so the same host sends it to its default gateway. Two hosts that disagree about the prefix length can therefore disagree about what is local, which is a classic cause of one-way connectivity.

## Choosing a prefix for a number of hosts

Find the smallest h for which 2^h - 2 is at least the number of addresses you need, and use the prefix 32 - h. For 500 hosts h is 9 (510 usable), so the prefix is /23. For 1,000 hosts h is 10 (1,022 usable), so the prefix is /22. Count the gateway, printers, infrastructure and growth, not only people.

## Check your work with code

The Python standard library does this arithmetic, and it is documented in reference S17:

```python
import ipaddress
net = ipaddress.ip_interface("192.168.50.77/26").network
print(net, net.netmask, net.broadcast_address, net.num_addresses)
```

This prints 192.168.50.64/26 255.255.255.192 192.168.50.127 64. In current Python, `hosts()` returns both addresses for a /31 and the single address for a /32, which matches the point-to-point convention in RFC 3021. Do the arithmetic by hand first and use the code to confirm it. The app's subnet drills generate endless practice questions of exactly this kind, and its calculator gives the same answers.

## Worked example

For 192.168.50.77/26, the network is 192.168.50.64, broadcast is 192.168.50.127 and conventional usable range is .65 through .126. The gateway can be any appropriate usable address; it is not required to be .1 or the first usable address. Document your convention and ensure the chosen address is configured on the actual router.

## Practice

Calculate 10.4.8.200/27. Answer: network 10.4.8.192, broadcast .223, usable .193 through .222, 32 total and 30 conventional usable. Next calculate 192.0.2.8/31 and explain why a point-to-point use can address .8 and .9. State the interface support assumption.

Work these by hand, then check them: 172.31.200.9/20, 10.0.99.130/25, 192.168.7.5/30 and 100.64.255.1/18. Open the subnet drills in the app and complete twenty questions in the "network address" and "broadcast address" types. Aim for a rhythm in which you find the interesting octet before reading the rest of the question.

## Common mistake

A subnet mask does not create physical separation or enforce security. Two groups with different addressing can still share the same broadcast domain and cabling.

## Evidence to keep

Five calculations showing your method. Complete Lab 02. Reading: S15, S16, S17.
