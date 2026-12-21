---
{
  "id": 7,
  "title": "IPv4 addresses and special ranges",
  "level": 2,
  "visual": null,
  "format": "cards",
  "hook": "Read an IPv4 address and prefix, and recognize private, loopback, link-local, shared and documentation ranges.",
  "evidence": "desk-checked",
  "references": [
    "S11",
    "S12",
    "S13",
    "S14"
  ],
  "quiz": [
    {
      "question": "Which address is in RFC 1918 space?",
      "options": [
        "172.20.1.5",
        "198.51.100.5",
        "172.40.1.5"
      ],
      "answer": 0,
      "explanation": "The private 172 block spans 172.16.0.0 through 172.31.255.255."
    },
    {
      "question": "What does a private address guarantee by itself?",
      "options": [
        "Authenticated device identity",
        "End-to-end confidentiality",
        "Its address scope, not encryption"
      ],
      "answer": 2,
      "explanation": "Private allocation does not establish cryptographic protection or authorization."
    },
    {
      "question": "What is 198.51.100.0/24 used for here?",
      "options": [
        "The loopback network",
        "Documentation",
        "A public scan target"
      ],
      "answer": 1,
      "explanation": "This block is reserved for examples and is not a real external practice service."
    },
    {
      "question": "A home gateway reports the WAN address 100.72.4.9. What does this most likely mean?",
      "options": [
        "The gateway has a normal public address",
        "The provider is translating addresses (carrier-grade NAT) before the internet",
        "The address is in the RFC 1918 private block"
      ],
      "answer": 1,
      "explanation": "100.64.0.0/10 is shared address space reserved for provider-side translation. It is neither public nor part of RFC 1918, and it is not reachable from outside."
    },
    {
      "question": "Which of these ranges is reserved for documentation examples?",
      "options": [
        "192.168.0.0/24",
        "172.16.0.0/16",
        "203.0.113.0/24"
      ],
      "answer": 2,
      "explanation": "192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24 are the documentation ranges. 192.168.0.0/24 and 172.16.0.0/16 are private ranges."
    },
    {
      "question": "A laptop on Wi-Fi shows 169.254.88.4. What is the most likely explanation?",
      "options": [
        "It could not obtain an address by DHCP and assigned itself a link-local address",
        "It received a public address from the provider",
        "It is using loopback"
      ],
      "answer": 0,
      "explanation": "The 169.254.0.0/16 block is for automatic link-local addressing. It appears when address assignment fails, so test for a DHCP server first."
    }
  ]
}
---

## Your laptop shows 169.254.37.12. What happened?

**You'll learn** to read an IPv4 address and its prefix, and to spot private, loopback, link-local, shared and documentation ranges.

## Try it: what does this address tell you?

::: {.vblock data-type="predict" data-id="l7-c2"}
**Predict:** A laptop joins the office Wi-Fi and shows 169.254.37.12/16. What is the most likely explanation?

- The provider gave it a public address
- It could not get an address by DHCP and gave itself a link-local address
- It is using loopback

```json
{"answer":1,"why":"The 169.254.0.0/16 block is IPv4 link-local addressing (RFC 3927). A host that asks for an address by DHCP and gets no answer may give itself one. The next test is whether any DHCP server is answering, not whether the internet is reachable."}
```
:::

It can still talk to other link-local hosts on the same wireless network, and nothing else, because there is no gateway.

## Anatomy of an IPv4 address

An IPv4 address has **32 bits**, written as four decimal **octets** from 0 to 255. An address belongs to an **interface** configuration, and one device can have several interfaces and addresses.

The **prefix length** counts how many leading bits name the network. In 192.168.50.77/26, the first 26 bits name the network and the remaining 6 identify the host.

Each octet uses place values 128, 64, 32, 16, 8, 4, 2 and 1. So 77 is 64 + 8 + 4 + 1 = 01001101.

::: {.vblock data-type="steps" data-id="l7-c3"}
1. Split 192.168.50.77 into four octets.
2. Write each octet in binary using the place values.
3. Join them: 11000000.10101000.00110010.01001101.
4. Count 26 bits from the left to find the network part of /26.

```json
{"steps":[{"title":"1. Split into octets","detail":"192 | 168 | 50 | 77. Each octet is 8 bits."},{"title":"2. Convert each octet","detail":"192 = 11000000, 168 = 10101000, 50 = 00110010, 77 = 01001101 (64 + 8 + 4 + 1)."},{"title":"3. Join the bits","detail":"192.168.50.77 = 11000000.10101000.00110010.01001101."},{"title":"4. Apply the prefix","detail":"In /26 the first 26 bits (three whole octets and the first two bits of the fourth) name the network; the last 6 bits identify the host."}]}
```
:::

**Takeaway:** Without a prefix or a route, an address alone does not tell you which destinations are local.

## The three private blocks

| Block | Range | Addresses |
|---|---|---|
| 10.0.0.0/8 | 10.0.0.0 to 10.255.255.255 | 16,777,216 |
| 172.16.0.0/12 | 172.16.0.0 to 172.31.255.255 | 1,048,576 |
| 192.168.0.0/16 | 192.168.0.0 to 192.168.255.255 | 65,536 |

Private blocks can be routed inside private networks, but they are not globally unique. Anyone may use them without asking a registry, so two private networks joined by a VPN can collide.

**Private does not mean** encrypted, authenticated or inaccessible.

**Takeaway:** Match prefixes, not the look of an address: the 172 block ends at 172.31.255.255.

::: {.vblock data-type="microcheck" data-id="l7-c4q"}
Which of these addresses is in RFC 1918 private space?

- 172.20.1.5
- 172.40.1.5
- 198.51.100.5

```json
{"answer":0,"explanation":"The private 172 block runs from 172.16.0.0 to 172.31.255.255, so 172.40.1.5 is outside it. 198.51.100.5 is in a documentation range."}
```
:::

## Special ranges at a glance

::: {.vblock data-type="compare" data-id="l7-c5"}
- **Loopback:** 127.0.0.0/8, for the host itself.
- **Link-local:** 169.254.0.0/16, automatic addressing on one link.
- **Shared address space:** 100.64.0.0/10, for provider translation.
- **Documentation:** 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24.
- **Multicast and reserved:** 224.0.0.0/4 and 240.0.0.0/4.

```json
{"items":[{"name":"Loopback","summary":"The whole 127.0.0.0/8 block; 127.0.0.1 is the familiar example.","specs":{"Typical sign":"A service bound only to loopback"},"bestFor":"Reaching a service in the host's own networking context"},{"name":"Link-local","summary":"169.254.0.0/16, used when automatic local addressing is used (RFC 3927).","specs":{"Typical sign":"DHCP got no answer","Beyond the link":"No gateway, so nothing beyond the link works"},"bestFor":"Spotting a failed address-assignment step"},{"name":"Shared address space","summary":"100.64.0.0/10 (100.64.0.0 to 100.127.255.255), set aside by RFC 6598 for providers.","specs":{"Used by":"Carrier-grade NAT","Not the same as":"RFC 1918 private space"},"bestFor":"Explaining a home WAN address that cannot be reached from outside"},{"name":"Documentation","summary":"192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24.","specs":{"Real test services":"No"},"bestFor":"Written internet examples"},{"name":"Other specials","summary":"0.0.0.0, 255.255.255.255, 224.0.0.0/4 and 240.0.0.0/4.","specs":{"0.0.0.0":"No address yet as a source; the default route in a table","255.255.255.255":"Limited broadcast, never forwarded by routers (RFC 1122)"},"bestFor":"Reading routing tables and captures"}]}
```
:::

## Shared address space and carrier-grade NAT

If your home gateway reports a WAN address in 100.64.0.0/10, your provider is translating addresses before your traffic reaches the internet. That is **carrier-grade NAT**.

That address is not reachable from outside, so port forwarding on your own router cannot make a service reachable from the internet. Providers often offer a public address or public IPv6 instead.

Use the documentation ranges for written internet examples. Never swap in a random public address for active testing.

::: {.vblock data-type="microcheck" data-id="l7-c6q"}
A home gateway reports the WAN address 100.72.4.9. What does this most likely mean?

- It has a normal public address
- The provider is translating addresses (carrier-grade NAT)
- It is an RFC 1918 private address

```json
{"answer":1,"explanation":"100.72.4.9 is inside 100.64.0.0/10, shared address space for provider-side translation. It is neither public nor RFC 1918."}
```
:::

## Lab: classify addresses

**No hardware needed.** Inspect `ip -br address` in your practice VM.

Classify 172.20.1.5, 172.40.1.5, 127.0.0.1, 169.254.10.2 and 198.51.100.7. Only the first is RFC 1918 space. Being outside private space does not prove an address is assigned or reachable.

**Practice check:** 10.200.3.129 in binary is 00001010.11001000.00000011.10000001. 100.80.14.2 is shared address space; 100.128.0.1 is not, because 100.64.0.0/10 ends at 100.127.255.255.

Keep an address inventory with prefix, scope, interface and purpose.

## Common mistake → Quick fix

**Mistake:** Calling all 172.x addresses private.

**Quick fix:** Check the range 172.16.0.0 to 172.31.255.255. 172.15.0.1 and 172.40.1.5 are not private.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l7-c9"}
- **IPv4:** 32 bits, four octets of 0–255; the prefix counts network bits from the left.
- **Private (RFC 1918):** 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
- **Loopback:** 127.0.0.0/8. **Link-local:** 169.254.0.0/16.
- **Shared address space:** 100.64.0.0/10 (carrier-grade NAT, RFC 6598).
- **Documentation:** 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24.
- **Limited broadcast:** 255.255.255.255, never forwarded by routers.
:::
