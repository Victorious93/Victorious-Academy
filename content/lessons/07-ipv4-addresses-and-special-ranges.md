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

## Worked example

10.10.0.10/24 has 24 network bits and 8 remaining bits. Its network is 10.10.0.0/24. 10.10.0.20 is in that subnet; 10.20.0.10 is not. A host commonly sends the latter toward a router. The decision comes from its routing configuration, not from whether both addresses start with 10.

## Practice

Classify 172.20.1.5, 172.40.1.5, 127.0.0.1, 169.254.10.2 and 198.51.100.7. Only the first lies in RFC 1918 space. The second is outside the private 172.16/12 block, but that alone is not proof that it is assigned or reachable. Explain the other three special purposes. Inspect `ip -br address` in your practice VM.

## Common mistake

Calling all 172.x addresses private expands the private allocation far beyond its actual boundary. Match prefixes, not the appearance of an address.

## Evidence to keep

An address inventory with prefix, scope, interface and purpose. Reading: S11, S12, S13, S14.
