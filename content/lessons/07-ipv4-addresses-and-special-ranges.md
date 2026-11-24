---
{
  "id": 7,
  "title": "IPv4 addresses and special ranges",
  "level": 2,
  "visual": null,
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

## Learn

Read an IPv4 address. Distinguish an address, prefix, interface and host. Recognize private, loopback, link-local and documentation ranges.

## Name a network attachment

IPv4 addresses have 32 bits, commonly written as four decimal octets. Each octet ranges from 0 to 255. An address belongs to an interface configuration, and one device can have several interfaces and several addresses. The prefix length tells you how many leading bits describe a network prefix. Without that prefix or a route, an address alone does not tell you which destinations are local.

The RFC 1918 private blocks are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. They can be routed within private networks, but are not globally unique internet destination assignments. Private does not mean encrypted, authenticated or inaccessible. A poorly configured service on a private address can be reachable by every device on its LAN or VPN.

The entire 127.0.0.0/8 block is reserved for loopback; 127.0.0.1 is the familiar local example. A service bound only to loopback is normally available through the host's own networking context. IPv4 link-local 169.254.0.0/16 can appear when automatic local addressing is used. The shared address block 100.64.0.0/10 serves provider shared-address use and is different from RFC 1918 space.

Use reserved documentation ranges in written internet examples: 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24. They are not real public test services. The namespace lab uses private space because its subnets are actual isolated network configurations. Never replace an example address with a random public address for active testing.

## The binary view

Each octet is eight bits with place values 128, 64, 32, 16, 8, 4, 2 and 1. The octet 77 is 64 + 8 + 4 + 1, which is 01001101. The whole address 192.168.50.77 is therefore 11000000.10101000.00110010.01001101. A prefix length simply counts bits from the left. In 192.168.50.77/26 the first 26 bits (three whole octets and the first two bits of the fourth) name the network, and the remaining 6 bits identify the host within it. The next lesson uses this view to find subnet boundaries without a calculator.

## The private blocks in numbers

| Block | Range | Addresses |
|---|---|---|
| 10.0.0.0/8 | 10.0.0.0 to 10.255.255.255 | 16,777,216 |
| 172.16.0.0/12 | 172.16.0.0 to 172.31.255.255 | 1,048,576 |
| 192.168.0.0/16 | 192.168.0.0 to 192.168.255.255 | 65,536 |

The middle block ends at 172.31.255.255, which is why 172.15.0.1 and 172.40.1.5 are not private. RFC 1918 lets any organization use these blocks without asking a registry, which is exactly why they are not unique: two private networks joined by a VPN or a company merger can collide. Pick ranges for a lab or a home network that are unlikely to clash with an office or a provider, and write them down.

## Shared address space and carrier-grade NAT

The block 100.64.0.0/10 (100.64.0.0 to 100.127.255.255, 4,194,304 addresses) is set aside by RFC 6598 for service providers. It exists so that a provider can translate many customers behind a shared pool, an arrangement called carrier-grade NAT. If your home gateway reports a WAN address in this range, your provider is translating addresses before your traffic reaches the internet. That address is not reachable from outside, so port forwarding on your own router cannot make a service reachable from the internet. Providers often offer a public address or public IPv6 as an alternative; ask them.

## Addresses that appear on their own

A host that asks for an address by DHCP and receives no answer may give itself an address in 169.254.0.0/16 after checking that nobody else uses it. This is IPv4 link-local addressing, defined in RFC 3927. Hosts on the same link can still reach each other this way, but there is no gateway, so nothing beyond the link works. Seeing a 169.254 address usually means that the address-assignment step failed, not that the whole network is broken. The unspecified address 0.0.0.0 means "this host, no address yet" as a source, and as a destination in a routing table it names the default route. The limited broadcast address 255.255.255.255 reaches every host on the local link and is never forwarded by routers (RFC 1122). The block 224.0.0.0/4 is multicast and 240.0.0.0/4 is reserved.

## Worked example

10.10.0.10/24 has 24 network bits and 8 remaining bits. Its network is 10.10.0.0/24. 10.10.0.20 is in that subnet; 10.20.0.10 is not. A host commonly sends the latter toward a router. The decision comes from its routing configuration, not from whether both addresses start with 10.

A laptop joins the office Wi-Fi and shows 169.254.37.12/16. Three things follow. It did not receive an address from DHCP. It can still talk to other link-local hosts on the same wireless network, and nothing else. The next test is therefore whether any DHCP server is answering on that network, not whether the internet is reachable. Compare this with a laptop at 192.168.1.50/24 that cannot load a page: that one has a valid address and a different fault.

## Practice

Classify 172.20.1.5, 172.40.1.5, 127.0.0.1, 169.254.10.2 and 198.51.100.7. Only the first lies in RFC 1918 space. The second is outside the private 172.16/12 block, but that alone is not proof that it is assigned or reachable. Explain the other three special purposes. Inspect `ip -br address` in your practice VM.

Convert 10.200.3.129 to binary. Answer: 00001010.11001000.00000011.10000001. Then take 100.80.14.2 and write down what the first octet and the second octet tell you. The block 100.64.0.0/10 runs from 100.64.0.0 to 100.127.255.255, so 100.80.14.2 is shared address space and 100.128.0.1 is not. If you have access to a home gateway, find its WAN address and decide whether it is public, private or shared. Do not post it online.

## Common mistake

Calling all 172.x addresses private expands the private allocation far beyond its actual boundary. Match prefixes, not the appearance of an address.

## Evidence to keep

An address inventory with prefix, scope, interface and purpose. Reading: S11, S12, S13, S14, S01.
