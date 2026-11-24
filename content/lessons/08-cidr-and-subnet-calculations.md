---
{
  "id": 8,
  "title": "CIDR and subnet calculations",
  "level": 2,
  "visual": "03-subnetting",
  "references": [
    "S15",
    "S16"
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

## Worked example

For 192.168.50.77/26, the network is 192.168.50.64, broadcast is 192.168.50.127 and conventional usable range is .65 through .126. The gateway can be any appropriate usable address; it is not required to be .1 or the first usable address. Document your convention and ensure the chosen address is configured on the actual router.

## Practice

Calculate 10.4.8.200/27. Answer: network 10.4.8.192, broadcast .223, usable .193 through .222, 32 total and 30 conventional usable. Next calculate 192.0.2.8/31 and explain why a point-to-point use can address .8 and .9. State the interface support assumption.

## Common mistake

A subnet mask does not create physical separation or enforce security. Two groups with different addressing can still share the same broadcast domain and cabling.

## Evidence to keep

Five calculations showing your method. Complete Lab 02. Reading: S15, S16.
