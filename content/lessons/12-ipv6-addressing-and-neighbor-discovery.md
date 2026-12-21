---
{
  "id": 12,
  "title": "IPv6 addressing and neighbor discovery",
  "level": 2,
  "visual": null,
  "format": "cards",
  "hook": "Expand and compress IPv6 addresses, and explain link-local addresses, router advertisements and neighbor discovery.",
  "evidence": "desk-checked",
  "references": [
    "S08",
    "S22",
    "S23",
    "S24",
    "S154",
    "S155",
    "S156"
  ],
  "quiz": [
    {
      "question": "How many bits are in an IPv6 address?",
      "options": [
        "64",
        "128",
        "32"
      ],
      "answer": 1,
      "explanation": "IPv6 addresses contain 128 bits; /64 commonly describes a subnet prefix."
    },
    {
      "question": "Where does an IPv6 host ordinarily learn its default router?",
      "options": [
        "An A record",
        "A DHCPv4 lease",
        "Router Advertisements"
      ],
      "answer": 2,
      "explanation": "IPv6 default-router discovery ordinarily uses Router Advertisements."
    },
    {
      "question": "Do IPv6 routers fragment forwarded packets?",
      "options": [
        "No",
        "Only if DNS fails",
        "Yes, at every hop"
      ],
      "answer": 0,
      "explanation": "IPv6 forwarding relies on suitable packet sizing and Packet Too Big feedback instead."
    },
    {
      "question": "Which of these is NOT a valid IPv6 address?",
      "options": [
        "2001:db8::1::2",
        "fe80::1",
        "2001:db8::1"
      ],
      "answer": 0,
      "explanation": "The `::` shorthand may appear only once, because two of them would make the number of zero groups ambiguous."
    },
    {
      "question": "What is the solicited-node multicast address for 2001:db8:10::10?",
      "options": [
        "ff02::1",
        "ff02::1:ff00:10",
        "ff02::2"
      ],
      "answer": 1,
      "explanation": "It is ff02::1:ff00:0/104 combined with the last 24 bits of the address, which here are 00:0010."
    },
    {
      "question": "Which prefix is reserved for IPv6 documentation examples?",
      "options": [
        "fe80::/10",
        "fc00::/7",
        "2001:db8::/32"
      ],
      "answer": 2,
      "explanation": "2001:db8::/32 is reserved for documentation. fe80::/10 is link-local and fc00::/7 is unique local space."
    }
  ]
}
---

## IPv6 has no broadcast. So how does a host find its neighbors?

**You'll learn** to expand and compress IPv6 addresses, explain link-local addresses, router advertisements and neighbor discovery, and avoid carrying IPv4 broadcast habits into IPv6.

## Try it: compress an address

::: {.vblock data-type="predict" data-id="l12-c2"}
**Predict:** What is the compressed form of 2001:0db8:0000:0000:0000:0000:0000:0020?

- 2001:db8::20
- 2001:db8:0:0::0:20
- 2001:db8::2::20

```json
{"answer":0,"why":"Drop leading zeros in each group and replace the one run of all-zero groups with ::. An address can use :: only once, so 2001:db8::2::20 is not valid."}
```
:::

## Writing IPv6 addresses

IPv6 addresses have **128 bits**, written as hexadecimal groups separated by colons. 2001:db8:10::10 is an example from the reserved documentation prefix 2001:db8::/32.

2001:db8:0:1::ab expands to 2001:0db8:0000:0001:0000:0000:0000:00ab.

A /64 is the normal subnet size for many SLAAC-enabled LANs, which is 18,446,744,073,709,551,616 addresses. The large subnet makes automatic addressing simple. Do not derive an IPv6 host-count rule from IPv4's network-and-broadcast subtraction.

**Takeaway:** Use `::` only once in an address.

::: {.vblock data-type="microcheck" data-id="l12-c3q"}
Type the compressed form of 2001:0db8:0000:0000:0000:0000:0000:0001.

```json
{"type":"typed","answer":["2001:db8::1"],"explanation":"Dropping leading zeros and replacing the run of zero groups with :: turns 2001:0db8:0000:0000:0000:0000:0000:0001 into 2001:db8::1."}
```
:::

## Address types you will meet

::: {.vblock data-type="compare" data-id="l12-c4"}
- **Loopback:** ::1/128.
- **Link-local:** fe80::/10, valid on one link.
- **Global unicast:** 2000::/3.
- **Unique local:** fc00::/7, in practice fd00::/8.
- **Multicast:** ff00::/8.
- **Documentation:** 2001:db8::/32.

```json
{"items":[{"name":"Loopback","summary":"::1/128, the IPv6 equivalent of 127.0.0.1.","specs":{"Also":"::/128 is the unspecified address, used before an interface has an address"},"bestFor":"Reaching the host itself"},{"name":"Link-local","summary":"fe80::/10, valid only on one link.","specs":{"Scope":"Needs a scope or interface when ambiguous, as in ping -6 fe80::1%eth0"},"bestFor":"The first address a host forms, and the default route's next hop"},{"name":"Global unicast","summary":"2000::/3, the space from which public addresses are currently allocated.","specs":{"Formed by":"SLAAC from an advertised /64 prefix, or other configuration"},"bestFor":"Reaching beyond the local link"},{"name":"Unique local","summary":"fc00::/7 (in practice fd00::/8), the IPv6 counterpart of private space.","specs":{"Public":"No"},"bestFor":"Private IPv6 addressing"},{"name":"Multicast and documentation","summary":"ff00::/8 is multicast; 2001:db8::/32 is for documentation examples.","specs":{"ff02::1":"All nodes on the link","ff02::2":"All routers on the link"},"bestFor":"Neighbor Discovery groups and written examples"}]}
```
:::

An interface can carry link-local and other IPv6 addresses at the same time.

## How a host gets configured

::: {.vblock data-type="steps" data-id="l12-c5"}
1. Form a link-local address and check it with Duplicate Address Detection.
2. Send a Router Solicitation to ff02::2.
3. Receive a Router Advertisement with the prefix.
4. Form a global address and check it for duplicates.
5. Add a default route via the router's link-local address.

```json
{"steps":[{"title":"1. Link-local first","detail":"The host forms a link-local address in fe80::/10 and checks it with Duplicate Address Detection by sending a Neighbor Solicitation for it."},{"title":"2. Ask for a router","detail":"It sends a Router Solicitation to ff02::2 so it need not wait for the next periodic advertisement."},{"title":"3. Router Advertisement","detail":"A router answers with a Router Advertisement carrying the prefix, for example 2001:db8:10::/64."},{"title":"4. Global address","detail":"With SLAAC the host combines the /64 prefix with a 64-bit interface identifier it generates itself, often stable random or temporary, then checks for duplicates."},{"title":"5. Default route","detail":"The next hop is the router's link-local address, taken from the advertisement's source. That is why ip -6 route often shows default via fe80::..."}]}
```
:::

Router Advertisements carry two flags: one says use DHCPv6 for addresses, the other says use DHCPv6 only for other settings such as resolver addresses. Default-router discovery ordinarily comes from Router Advertisements, not DHCPv6.

## Neighbor Discovery without broadcast

IPv6 has no broadcast. Neighbor Discovery uses ICMPv6 and multicast, with five message types: Router Solicitation (133), Router Advertisement (134), Neighbor Solicitation (135), Neighbor Advertisement (136) and Redirect (137).

Instead of broadcasting, IPv6 sends a Neighbor Solicitation to a **solicited-node multicast** address formed from the last 24 bits of the target. For 2001:db8:10::10 that is ff02::1:ff00:10.

IPv6 routers do not fragment forwarded packets, so Packet Too Big messages matter. The smallest MTU an IPv6 link must support is 1,280 bytes.

::: {.vblock data-type="microcheck" data-id="l12-c6q"}
What is the solicited-node multicast address for 2001:db8:10::20?

```json
{"type":"typed","answer":["ff02::1:ff00:20"],"explanation":"The solicited-node address is formed from the last 24 bits of the target, so 2001:db8:10::20 gives ff02::1:ff00:20."}
```
:::

## Lab: test both families

A dual-stack host has two independent paths.

Test them separately: `ping -4` and `ping -6`, `curl -4` and `curl -6`, `ip route get` and `ip -6 route get`. Inspect `ip -6 address`, `ip -6 route` and `ip -6 neigh` in the namespace lab. Do not publish real global addresses.

In the isolated lab, the client has 2001:db8:10::10/64 and gateway 2001:db8:10::1; the server is on 2001:db8:20::/64. A working IPv4 ping tells you nothing conclusive about this separate path.

## Common mistake → Quick fix

**Mistake:** Treating IPv6 as IPv4 with longer addresses, such as blocking all ICMPv6 or shrinking a LAN prefix.

**Quick fix:** Neighbor Discovery, Router Advertisements and Packet Too Big are ICMPv6, so allow what they need. Most LANs should simply use a /64.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l12-c9"}
- **128 bits**, hex groups; `::` compresses one run of zero groups, only once.
- **Link-local:** fe80::/10. **Loopback:** ::1/128. **Documentation:** 2001:db8::/32.
- **No broadcast:** Neighbor Discovery uses ICMPv6 multicast (types 133–137).
- **Solicited-node:** ff02::1:ff00: + last 24 bits of the target.
- **Default route next hop:** the router's link-local address.
- **Minimum IPv6 MTU:** 1,280 bytes.
:::

## Level 2 gate

Produce a correct VLSM plan, solve a longest-prefix lookup and explain an IPv6 next-hop decision. Complete Labs 02 through 05. Reading: S08, S22, S23, S24, S154, S155, S156.
