---
{
  "id": 19,
  "title": "DNS names records and caching",
  "level": 4,
  "visual": "08-dns",
  "format": "cards",
  "hook": "Trace a name lookup, separate recursive resolvers from authoritative servers, and tell a DNS answer apart from successful application access.",
  "evidence": "desk-checked",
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

## A name you just changed still shows the old address. Why?

**You'll learn** to trace a lookup and read DNS answers.

## Try it: the name does not resolve

::: {.vblock data-type="predict" data-id="l19-c2"}
**Predict:** You query a name and get NXDOMAIN. A friend's lookup times out. What do you know?

- Both prove the name does not exist
- NXDOMAIN is an explicit "no such name"; a timeout is no timely answer
- Only the error's wording differs

```json
{"answer": 1, "why": "NXDOMAIN is an explicit negative answer. A timeout does not establish that the name is missing."}
```
:::

## Who answers a name lookup

- **Stub resolver:** on your device; asks once.
- **Recursive resolver:** uses cache or follows referrals.
- **Authoritative server:** answers for its zones.

With an empty cache: root, then top-level domain, then the zone's servers.

**Takeaway:** The client asks once; the recursive resolver walks the hierarchy.

::: {.vblock data-type="microcheck" data-id="l19-c3q"}
Order the servers a recursive resolver with an empty cache asks for www.example.com.

```json
{"type": "order", "items": ["A root server", "The .com top-level domain servers", "The example.com authoritative servers"], "explanation": "The resolver starts at the root, follows the referral to the top-level domain, then to the zone's authoritative servers."}
```
:::

## Record types at a glance

| Record | What it holds |
|---|---|
| A / AAAA | An IPv4 / IPv6 address |
| CNAME / MX | An alias / mail servers |
| NS / TXT | Name servers / text data |
| SVCB / HTTPS | Types 64 / 65: how to connect, such as HTTP/3 |

A **PTR** lookup uses the reverse namespace; an A record does not create one automatically.

## Caching and negative answers

A **TTL** limits how long data may be kept; clients need not switch the moment you edit a record. Resolvers also cache "no such name" answers (RFC 2308), so a new record can stay invisible. Resolvers may serve expired data during an outage (RFC 8767).

After a move, clients can disagree because of caches or a local hosts entry. Record which resolver answered.

**Takeaway:** Compare authoritative data, cached data and the actual connection target.

## Read a dig answer

| Status (rcode) | Meaning |
|---|---|
| NOERROR (0) | No error |
| SERVFAIL (2) | The lookup could not be completed |
| NXDOMAIN (3) | The name does not exist |

NOERROR with an empty answer is **NODATA**: the name exists but has no record of that type. Flags include `aa` (authoritative) and `tc` (truncated). In a capture, `dns.flags.rcode == 3` shows only NXDOMAIN answers.

::: {.vblock data-type="microcheck" data-id="l19-c5q"}
Which statements about a SERVFAIL answer are true?

- The resolver could not complete the lookup
- It proves the name does not exist
- It is a different rcode from NXDOMAIN

```json
{"type": "multi", "answer": [0, 2], "explanation": "SERVFAIL (rcode 2) reports a failed lookup; only NXDOMAIN (rcode 3) says the name does not exist."}
```
:::

## Transports, encryption and special names

DNS uses UDP and TCP, commonly port 53. Large UDP replies need **EDNS(0)**, or set `tc` and retry over TCP.

| Encrypted transport | Carried over |
|---|---|
| DNS over TLS | TCP port 853 |
| DNS over QUIC | UDP port 853 |
| DNS over HTTPS | HTTPS requests |

The resolver still sees every name. **DNSSEC** authenticates data and encrypts nothing. `.test` is reserved for testing, hence `course.test`.

**Takeaway:** Encrypted DNS hides the query; DNSSEC checks the answer.

## Lab: four ways to be wrong

The lab kit's loopback responder answers `course.test` with 10.20.0.10 on UDP port 1053:

```sh
dig +noedns @127.0.0.1 -p 1053 course.test A
dig +noedns @127.0.0.1 -p 1053 missing.test A
```

Recorded run: NOERROR with `aa`, NODATA for AAAA, NXDOMAIN for `missing.test`, and refusals over TCP and after stopping. `getent` uses the system resolver.

**On Android:** Private DNS active with `getPrivateDnsServerName()` null means opportunistic mode.

## Common mistake → Quick fix

**Mistake:** Switching to a public resolver to "fix DNS".

**Quick fix:** That can break private names. Find the intended source of truth first.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l19-c10"}
- **Path:** stub → recursive → root → top-level domain → authoritative.
- **A** IPv4, **AAAA** IPv6, **HTTPS** record type 65.
- **NXDOMAIN** rcode 3; **SERVFAIL** rcode 2; **NODATA** is NOERROR with no answers.
- **DoT:** TCP 853. **DoQ:** UDP 853. **DNSSEC:** authenticates, never encrypts.
:::
