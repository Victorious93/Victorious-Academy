---
{
  "id": 8,
  "title": "CIDR and subnet calculations",
  "level": 2,
  "visual": "03-subnetting",
  "format": "cards",
  "hook": "Turn a prefix into a subnet size, find the network, broadcast and usable range, and explain the /31 and /32 exceptions.",
  "evidence": "desk-checked",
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

## Which subnet does 192.168.50.77/26 belong to?

**You'll learn** to turn a prefix into a subnet size, find the network, broadcast and usable range, and explain the /31 and /32 exceptions.

## Try it: find the block

::: {.vblock data-type="predict" data-id="l8-c2"}
**Predict:** 192.168.50.77/26. What is the network address?

- 192.168.50.0
- 192.168.50.64
- 192.168.50.77

```json
{"answer":1,"why":"A /26 has a block size of 64 in the final octet, and the boundaries are 0, 64, 128 and 192. Values 64 through 127 belong to the second /26, so the network is 192.168.50.64/26."}
```
:::

## Count the variable bits

CIDR writes a network as address/prefix-length. A prefix /p leaves **32 − p** host bits, so a block holds **2^(32−p)** addresses.

On conventional multi-access subnets, the first address is the subnet identifier and the last is the directed broadcast, so usable is usually **total minus two**.

- A **/31** can use both addresses on a supported point-to-point link (RFC 3021).
- A **/32** is a single address, often a host route or loopback.

**Takeaway:** Do not subtract two from every prefix.

## Masks and block sizes

In a mask, the octet that is neither 255 nor 0 decides the block size: **256 minus its mask value**.

| Prefix | Mask | Block | Usable |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /30 | 255.255.255.252 | 4 | 2 |

For prefixes shorter than /24, look one octet left: a /21 mask is 255.255.248.0, so the block size is 256 − 248 = **8**.

## Three steps without a calculator

::: {.vblock data-type="steps" data-id="l8-c4"}
1. Find the interesting octet: the first whose mask value is not 255.
2. Compute the block size: 256 minus that mask value.
3. Find the largest multiple of the block size that does not exceed the address's value there.

```json
{"steps":[{"title":"1. Interesting octet","detail":"For 172.16.45.200/21 the mask is 255.255.248.0, so the interesting octet is the third, which holds 45."},{"title":"2. Block size","detail":"256 − 248 = 8 in that octet."},{"title":"3. Network multiple","detail":"The multiples of 8 near 45 are 40 and 48, so the network is 172.16.40.0/21. Later octets of the network are 0."},{"title":"Result","detail":"Broadcast 172.16.47.255; usable range 172.16.40.1 through 172.16.47.254, which is 2,046 conventional usable addresses."}]}
```
:::

**Takeaway:** Network = largest multiple of the block size at or below the address.

::: {.vblock data-type="microcheck" data-id="l8-c4q"}
What is the network address of 10.4.8.200/27?

```json
{"type":"typed","answer":["10.4.8.192"],"explanation":"A /27 has block size 32. The multiples near 200 are 192 and 224, so the network is 10.4.8.192, the broadcast is .223 and the usable range is .193 through .222."}
```
:::

## Same subnet or not?

Compute the network of one address and test the other. With 10.1.5.200/22 the third-octet block size is 4, so the network is 10.1.4.0/22, spanning 10.1.4.0 to 10.1.7.255.

- 10.1.7.3 is inside, so the host treats it as local and resolves it by ARP.
- 10.1.8.3 is outside, so the host sends it to its default gateway.

**Takeaway:** Two hosts that disagree about the prefix length can disagree about what is local, a classic cause of one-way connectivity.

## Choosing a prefix and checking with code

Find the smallest h where 2^h − 2 is at least the addresses you need; the prefix is 32 − h.

For 500 hosts h is 9 (510 usable), so /23. For 1,000 hosts h is 10 (1,022 usable), so /22. Count the gateway, printers, infrastructure and growth.

```python
import ipaddress
net = ipaddress.ip_interface("192.168.50.77/26").network
print(net, net.netmask, net.broadcast_address, net.num_addresses)
```

Output: 192.168.50.64/26 255.255.255.192 192.168.50.127 64. Calculate by hand first, then confirm.

The gateway can be any usable address; it need not be the first one. Document your convention.

## Lab: spot the fault

::: {.vblock data-type="fault-finder" data-id="l8-c7"}
Two groups, each on its own subnet, can still hear each other's broadcasts. Does splitting the addressing separate them?

- Yes, different subnets are always physically separate
- No, a subnet mask does not create physical separation or enforce security
- Yes, the mask blocks broadcasts between groups

```json
{"symptom":"Two groups with different addressing still share the same broadcast domain and cabling.","faults":["Yes, different subnets are always physically separate","No, a subnet mask does not create physical separation or enforce security","Yes, the mask blocks broadcasts between groups"],"answer":1,"fix":"Addressing alone does not separate traffic. Separation needs the actual topology, such as separate VLANs or links, and policy."}
```
:::

::: {.vblock data-type="reveal" data-id="l8-c7a"}
**Practice check:** 192.0.2.8/31 can use both .8 and .9 on a supported point-to-point link, where the usual network and broadcast distinction is not needed. Keep five hand calculations showing your method, and complete Lab 02.
```json
{"label":"Show practice note","hideLabel":"Hide practice note"}
```
:::

## Common mistake → Quick fix

**Mistake:** Treating a subnet mask as physical separation or security.

**Quick fix:** Check the cabling, VLANs and policy; the mask only decides which addresses a host treats as local.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l8-c9"}
- **Block size** = 2^(32−p) = 256 − mask value in the interesting octet.
- **Network** = largest multiple of the block size ≤ the address's value.
- **Broadcast** = network + block size − 1; usable is usually total − 2.
- **/31:** both addresses on a supported point-to-point link. **/32:** one address.
- **Hosts needed:** smallest h with 2^h − 2 ≥ need; prefix = 32 − h.
:::
