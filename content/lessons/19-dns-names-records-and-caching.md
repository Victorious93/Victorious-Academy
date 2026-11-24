---
{
  "id": 19,
  "title": "DNS names records and caching",
  "level": 4,
  "visual": "08-dns",
  "references": [
    "S33",
    "S34",
    "S35",
    "S36"
  ],
  "quiz": [
    {
      "question": "Which DNS record commonly supplies an IPv6 address?",
      "options": [
        "A",
        "AAAA",
        "MX"
      ],
      "answer": 1,
      "explanation": "AAAA supplies IPv6 address data; A is for IPv4 and MX serves mail exchange information."
    },
    {
      "question": "Does DNSSEC encrypt the query?",
      "options": [
        "Only for cached records",
        "Yes",
        "No, it authenticates DNS data under its trust model"
      ],
      "answer": 2,
      "explanation": "DNSSEC and encrypted DNS transport address different properties."
    },
    {
      "question": "What differs between NXDOMAIN and a timeout?",
      "options": [
        "An explicit negative name answer versus no timely answer",
        "Only font size",
        "Nothing"
      ],
      "answer": 0,
      "explanation": "A timeout does not establish that the name does not exist."
    }
  ]
}
---

## Learn

Trace a name lookup. Separate recursive resolvers from authoritative servers. Interpret record types and distinguish a DNS answer from successful application access.

## Resolve the name before judging the path

DNS distributes information about names. A stub resolver on a client commonly asks a recursive resolver for an answer. The recursive resolver may use cached information or follow referrals through the hierarchy to authoritative servers. An authoritative server answers for zones it serves. A zone and a registered domain are related concepts, but their boundaries need not be identical.

An A record supplies an IPv4 address; AAAA supplies an IPv6 address. CNAME creates an alias under DNS rules. MX identifies mail exchange information. NS identifies name servers, and TXT carries textual data used by various applications. A PTR lookup uses the reverse namespace; it is not automatically created whenever an A record appears.

Caching reduces repeated queries. TTL limits how long particular data may be retained under the relevant rules; it does not promise that every client switches immediately when you edit a record. Negative answers can be cached too. A timeout differs from an explicit NXDOMAIN response. SERVFAIL describes a resolution failure rather than proving the requested name does not exist.

Traditional DNS uses both UDP and TCP, commonly port 53. Large responses and other behaviors make TCP important; "DNS is UDP only" is wrong. Encrypted transports protect the resolver conversation in different ways. DNSSEC provides authentication of DNS data through signatures and trust validation, not confidentiality of the query itself. mDNS serves local-link discovery and commonly uses `.local`; do not treat it as ordinary global DNS.

## Worked example

A service moved from address A to B. One client still receives A from a cache, another receives B and a third uses a locally configured hosts entry. All can appear to disagree without an authoritative server being random. Record which resolver was queried and compare authoritative data, cached data and the actual connection target.

## Practice

Use Lab 08's local DNS responder and query `course.test` directly on its specified port. Then compare a named HTTP request with one forced to the lab server's address using the correct host name. Keep DNS lookup, TLS identity and HTTP virtual hosting as separate checks. External lookups are optional and require a working resolver.

## Common mistake

Changing to a public resolver can break intentionally private names or violate the network's design. Identify the intended source of truth before replacing it.

## Evidence to keep

A resolver flow and one interpreted positive, negative or timeout result. Reading: S33, S34, S35, S36.
