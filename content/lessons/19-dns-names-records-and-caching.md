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
    "S36",
    "S202",
    "S203",
    "S204",
    "S205",
    "S206",
    "S207",
    "S208",
    "S209",
    "S210",
    "S211",
    "S212",
    "S213",
    "S214",
    "S215",
    "S216"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Which TCP port does DNS over TLS use by default?",
      "answer": [
        "853"
      ],
      "explanation": "RFC 7858 assigns port 853 for DNS over TLS (reference S206)."
    },
    {
      "question": "Which transport does DNS over QUIC use on port 853?",
      "options": [
        "TCP",
        "UDP",
        "ICMP"
      ],
      "answer": 1,
      "explanation": "QUIC runs over UDP, so DNS over QUIC uses UDP port 853 (reference S208)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the DNS resource record type number of the HTTPS record?",
      "answer": [
        "65"
      ],
      "explanation": "RFC 9460 defines SVCB as type 64 and HTTPS as type 65 (reference S213)."
    },
    {
      "question": "Which rcode value means the name does not exist (NXDOMAIN)?",
      "options": [
        "0",
        "2",
        "3"
      ],
      "answer": 2,
      "explanation": "RFC 1035 defines rcode 3 as Name Error, shown as NXDOMAIN; 2 is Server failure and 0 is no error (reference S202)."
    },
    {
      "type": "multi",
      "question": "Which statements about a SERVFAIL answer are true?",
      "options": [
        "The resolver could not complete the lookup",
        "It proves the name does not exist",
        "It is a different rcode from NXDOMAIN"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "SERVFAIL (rcode 2) reports a failed lookup; only NXDOMAIN (rcode 3) says the name does not exist (reference S202)."
    },
    {
      "question": "On Android, private DNS is active and getPrivateDnsServerName() returns null. Which mode is the network in?",
      "options": [
        "Strict mode",
        "Private DNS is off",
        "Opportunistic mode"
      ],
      "answer": 2,
      "explanation": "The LinkProperties reference says a null server name with private DNS active means opportunistic mode (reference S215)."
    },
    {
      "type": "order",
      "question": "Order the servers a recursive resolver with an empty cache asks for www.example.com.",
      "items": [
        "A root server",
        "The .com top-level domain servers",
        "The example.com authoritative servers"
      ],
      "explanation": "Without cached data the resolver starts at the root, follows the referral to the top-level domain, then to the zone's authoritative servers (references S33, S211)."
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

## A full resolution walk

A stub resolver on the client sends one question to a recursive resolver and expects a final answer. The recursive resolver does the iterative work. It asks a root server, which refers it to the servers for the top-level domain. Those refer it to the servers for the zone, and an authoritative server for that zone answers. When a referral names servers that sit inside the zone being delegated, the parent also hands over their addresses. These are called glue, and they stop the resolver from going round in a circle. The resolver caches every answer and referral for its TTL, so the next lookup for a nearby name can skip steps. RFC 9499 defines these terms; it replaced RFC 8499 (references S211, S33).

## Reading a dig answer

`dig` prints a header line with a status, then flags, then the question, answer, authority and additional sections. The status is the response code (rcode). RFC 1035 defines 0 as no error, 2 as "Server failure" and 3 as "Name Error", which tools print as NOERROR, SERVFAIL and NXDOMAIN (reference S202). The flags come from the same header: `qr` marks a response, `aa` an authoritative answer, `tc` a truncated message, `rd` recursion desired and `ra` recursion available. A NOERROR reply with an empty answer section means the name exists but has no record of the type you asked for. RFC 2308 calls this NODATA and describes how resolvers cache it and NXDOMAIN (reference S203). In a capture, Wireshark keeps the code in the field `dns.flags.rcode`, so the display filter `dns.flags.rcode == 3` shows only NXDOMAIN answers (reference S214).

## More record types

An SOA record opens every zone and carries its serial number and timers (reference S202). The newer SVCB and HTTPS records, types 64 and 65, let a name advertise how to connect before the first connection is made, for example that a service supports HTTP/3 (reference S213). Lesson 20 shows how a client uses that.

## Negative answers and stale data

Resolvers cache "no such name" and "no such record" answers too, under the rules in RFC 2308 (reference S203). That is why a record you just created can stay invisible to a client for a while. RFC 8767 lets a resolver answer from expired cached data when it cannot reach the authoritative servers, so an outage can look like stale answers instead of failures (reference S210).

## DNS over TCP and EDNS

Plain DNS over UDP was limited to 512-byte messages (reference S202). EDNS(0) lets a client advertise that it can take a larger UDP reply (reference S204). If a reply still does not fit, the server sets the `tc` flag and the client asks again over TCP. TCP support is required of DNS implementations (reference S34), and RFC 9210 makes allowing DNS over TCP a best current practice for operators too (reference S205).

## Encrypted DNS

Three standards encrypt the conversation between a client and its resolver. DNS over TLS uses TCP port 853 (reference S206). DNS over QUIC uses UDP port 853 (reference S208). DNS over HTTPS sends queries as HTTPS requests (reference S207). All three hide your questions from observers on the path, but the resolver itself still sees every name you ask for. None of them proves that the answer is true. That is DNSSEC's job: it authenticates the data and encrypts nothing (reference S36).

## Privacy and special names

With QNAME minimisation a resolver tells each server only as much of the name as that server needs, so a root server never sees the full name (reference S209). Some names are reserved. `.local` belongs to multicast DNS (reference S35), and `.test` is reserved for testing (reference S212). That is why the course lab uses `course.test`: it can never collide with a real domain.

## Worked example

A service moved from address A to B. One client still receives A from a cache, another receives B and a third uses a locally configured hosts entry. All can appear to disagree without an authoritative server being random. Record which resolver was queried and compare authoritative data, cached data and the actual connection target.

## Practice

Use Lab 08's local DNS responder and query `course.test` directly on its specified port. Then compare a named HTTP request with one forced to the lab server's address using the correct host name. Keep DNS lookup, TLS identity and HTTP virtual hosting as separate checks. External lookups are optional and require a working resolver.

## Lab: four ways to be wrong

Run this on your own Linux VM from the lab kit folder. It uses only the kit's loopback DNS responder, which answers `course.test` with 10.20.0.10 over UDP port 1053 (references S33, S202).

```sh
python3 labs/dns_fixture.py &
sleep 1
dig +noedns @127.0.0.1 -p 1053 course.test A
dig +noedns @127.0.0.1 -p 1053 course.test AAAA
dig +noedns @127.0.0.1 -p 1053 missing.test A
dig +noedns @127.0.0.1 -p 1053 +tcp +tries=1 course.test A
kill %1
dig +noedns @127.0.0.1 -p 1053 +tries=1 +timeout=2 course.test A
getent hosts course.test
```

Write down the status and flags for each line. You should see an answer, an empty answer with NOERROR (NODATA), NXDOMAIN, a TCP failure (this teaching responder only speaks UDP), and an error once it is stopped. The `+noedns` option is needed because the teaching responder rejects the extra EDNS record that current `dig` versions add to every query; without it `dig` just times out. Then compare with `getent`, which asks the system resolver and never port 1053. If your system has systemd-resolved, `resolvectl query` and `resolvectl status` show which server and cache answered (reference S216). When this lab was run for the course (dig 9.20 on a Linux VM), the first query returned `course.test. 60 IN A 10.20.0.10` with status NOERROR and the `aa` flag, the AAAA query returned NOERROR with zero answers, `missing.test` returned NXDOMAIN, the `+tcp` query failed with "connection refused", and after the responder was stopped the last query failed at once with "connection refused" (on loopback the closed UDP port answers immediately instead of timing out). `getent hosts course.test` returned 198.18.128.51 there, an address from the build machine's own resolver, not the lab's 10.20.0.10: that difference is the point of the comparison. `resolvectl` was not run (systemd-resolved was not installed).

## On Android

Android exposes Private DNS (its encrypted DNS setting) through LinkProperties. `isPrivateDnsActive()` says whether private DNS is in use on a network. `getPrivateDnsServerName()` returns the server name in strict mode. If it returns null while private DNS is active, the device is in opportunistic mode, and apps doing their own lookups should encrypt them to the servers from `getDnsServers()` (reference S215).

## Common mistake

Changing to a public resolver can break intentionally private names or violate the network's design. Identify the intended source of truth before replacing it.

## Evidence to keep

A resolver flow and one interpreted positive, negative or timeout result. Reading: S33, S34, S35, S36. Further reading: S202, S203, S204, S205, S206, S207, S208, S209, S210, S211, S212, S213, S214, S215, S216.
