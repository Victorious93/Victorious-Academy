---
{
  "id": 22,
  "title": "NAT port forwarding and CGNAT",
  "level": 4,
  "visual": null,
  "format": "cards",
  "hook": "Explain source and destination translation, and why inbound access may fail behind provider NAT.",
  "evidence": "desk-checked",
  "references": [
    "S13",
    "S43",
    "S44",
    "S244",
    "S245",
    "S246",
    "S247",
    "S248",
    "S249",
    "S250",
    "S251",
    "S252",
    "S253",
    "S254",
    "S255",
    "S215",
    "S48",
    "S49",
    "S11"
  ],
  "quiz": [
    {
      "question": "What does source NAT change?",
      "options": [
        "Only the DNS zone",
        "The Ethernet cable category",
        "Source address information and possibly port"
      ],
      "answer": 2,
      "explanation": "Translation changes packet addressing; it is distinct from routing and filtering."
    },
    {
      "question": "Why might a home port forward fail behind CGNAT?",
      "options": [
        "An upstream translation layer is not under home-router control",
        "TCP has no source ports",
        "Private IPv4 cannot route anywhere"
      ],
      "answer": 0,
      "explanation": "A customer rule cannot automatically configure the provider's inbound translation behavior."
    },
    {
      "question": "Is NAT alone a complete security policy?",
      "options": [
        "No",
        "Yes",
        "Only when the outside address is static"
      ],
      "answer": 0,
      "explanation": "Permission, identity and service security need separate consideration."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "RFC 5382 says a NAT's established-TCP idle timeout, if it has one, must not be less than 2 hours and 4 minutes. How many seconds is that?",
      "answer": [
        "7440"
      ],
      "explanation": "2 hours and 4 minutes is 2 × 3,600 + 4 × 60 = 7,440 seconds (reference S245)."
    },
    {
      "question": "In the general case, a UDP NAT mapping must not expire in less than how long?",
      "options": [
        "30 seconds",
        "Two minutes",
        "Two hours"
      ],
      "answer": 1,
      "explanation": "RFC 4787 requires that a UDP mapping timer not expire in less than two minutes, apart from narrow exceptions (reference S44)."
    },
    {
      "question": "Which Android LinkProperties method returns the NAT64 prefix in use on a link?",
      "options": [
        "getNat64Prefix()",
        "getDnsServers()",
        "isPrivateDnsActive()"
      ],
      "answer": 0,
      "explanation": "getNat64Prefix() returns the NAT64 prefix in use on the link, if any (reference S215)."
    },
    {
      "question": "What does 464XLAT let an IPv4-only app do on an IPv6-only network?",
      "options": [
        "Reach IPv4 destinations through a client translator (CLAT) and the provider's NAT64",
        "Get a public IPv4 address from the provider",
        "Turn off IPv6 on the device"
      ],
      "answer": 0,
      "explanation": "464XLAT translates IPv4 to IPv6 on the client and back to IPv4 at the provider's NAT64 (references S250, S251)."
    },
    {
      "type": "multi",
      "question": "Which of these does NAT on its own provide?",
      "options": [
        "Sharing one outside address among many inside hosts",
        "Authentication of inbound users",
        "A complete security policy"
      ],
      "answer": [
        0
      ],
      "explanation": "NAT shares addresses; authentication and a deliberate filtering policy are separate controls (references S43, S244)."
    },
    {
      "question": "Which document holds the NAT behaviour requirements for TCP?",
      "options": [
        "RFC 3022",
        "RFC 5382",
        "RFC 6598"
      ],
      "answer": 1,
      "explanation": "RFC 5382 holds the TCP requirements; RFC 3022 describes traditional NAT and RFC 6598 reserves shared address space (references S245, S43, S13)."
    }
  ]
}
---

## Your port forward is set, but nobody outside can connect. Why?

**You'll learn** to explain source and destination translation, tell translation from firewall policy, and see why inbound access fails behind provider NAT.

## Try it: the forward that never arrives

::: {.vblock data-type="predict" data-id="l22-c2"}
**Predict:** Your home port forward never receives internet connections. Your router shows WAN address 100.70.1.5, but an outside service sees a different public address. Why?

- An upstream translation layer is not under home-router control
- TCP has no source ports
- Private IPv4 cannot route anywhere

```json
{"answer": 0, "why": "With carrier-grade NAT the provider translates your traffic again. A customer rule cannot configure the provider's inbound translation."}
```
:::

## What NAT rewrites

**NAT** changes address information as traffic crosses a translator. Port translation lets many conversations share one external address.

- **Source NAT** changes the source address, and possibly the port.
- **Destination NAT** changes the destination.
- **Port forwarding** usually combines destination translation with permission to reach an internal service.

Translation and permission are distinct. NAT alone is not a complete security policy.

**Takeaway:** NAT rewrites addresses; it does not decide who is allowed.

::: {.vblock data-type="microcheck" data-id="l22-c3q"}
Which of these does NAT on its own provide?

- Sharing one outside address among many inside hosts
- Authentication of inbound users
- A complete security policy

```json
{"type": "multi", "answer": [0], "explanation": "NAT shares addresses; authentication and a deliberate filtering policy are separate controls."}
```
:::

## Mapping, filtering and timeouts

**Mapping** picks the outside address and port. RFC 4787 requires endpoint-independent mapping: the same outside mapping whatever the destination. **Filtering** decides which inbound packets may use an existing mapping.

| State | Timer |
|---|---|
| UDP mapping (RFC 4787) | Not less than two minutes |
| Established TCP, if timed out (RFC 5382) | Not less than 7,440 seconds |
| Linux conntrack established TCP default | 432,000 seconds (five days) |

RFC 2663 defines NAT vocabulary and RFC 3022 describes traditional NAT. Behaviour requirements are RFC 4787 (UDP), RFC 5382 (TCP) and RFC 5508 (ICMP), updated by RFC 7857.

## Carrier-grade NAT and beyond

With **CGNAT** the provider translates again (RFC 6888), using 100.64.0.0/10 between the layers. If the router's WAN address differs from the public address outsiders see, a home port forward cannot open a path through the provider.

Protocols that write addresses inside their messages can break across NAT (RFC 3027). STUN, ICE and the Port Control Protocol are helpers such apps use.

**NAT64** lets IPv6-only networks reach IPv4. **464XLAT** adds a client translator, the CLAT, for IPv4-only apps. **Hairpin** access reaches an internal service through its external address.

**Takeaway:** A home port forward cannot configure the provider's translator.

::: {.vblock data-type="microcheck" data-id="l22-c5q"}
What does 464XLAT let an IPv4-only app do on an IPv6-only network?

- Reach IPv4 destinations through a client translator (CLAT) and the provider's NAT64
- Get a public IPv4 address from the provider
- Turn off IPv6 on the device

```json
{"answer": 0, "explanation": "464XLAT translates IPv4 to IPv6 on the client and back to IPv4 at the provider's NAT64."}
```
:::

## Lab: NAT you can watch

In the recorded `nat` run, both clients used source port 45539. 10.30.0.11:45539 left as 198.51.100.1:45539, but 10.30.0.12:45539 left as 198.51.100.1:35877, because two conversations cannot share one outside address and port. After the forward rules, 198.51.100.1:8080 returned 200.

::: {.vnatlab}
**Interactive diagram: the lab's NAT, step by step.** Drag each device to its place, or use the menus under the diagram, then send a connection and watch the router rewrite it. The addresses are the kit's `nat` scenario and the ports are the ones from the run described above.

| Device | Namespace | Address |
|---|---|---|
| Client 1 | vn-c1 | 10.30.0.11/24 |
| Client 2 | vn-c2 | 10.30.0.12/24 |
| Router | vn-nat | inside 10.30.0.1/24 on br-lan, outside 198.51.100.1/24 on wan0 |
| Outside host | vn-out | 198.51.100.20/24, web server on port 8080 |

| Connection | Before the router | After the router |
|---|---|---|
| Client 1 to the web server | 10.30.0.11:45539 → 198.51.100.20:8080 | 198.51.100.1:45539 → 198.51.100.20:8080 |
| Client 2 to the web server | 10.30.0.12:45539 → 198.51.100.20:8080 | 198.51.100.1:35877 → 198.51.100.20:8080 |
| Reply to Client 1 | 198.51.100.20:8080 → 198.51.100.1:45539 | 198.51.100.20:8080 → 10.30.0.11:45539 |
| Reply to Client 2 | 198.51.100.20:8080 → 198.51.100.1:35877 | 198.51.100.20:8080 → 10.30.0.12:45539 |
| Unsolicited, from the outside host | 198.51.100.20 → 198.51.100.1:8080 | Refused by the router itself: no mapping, no port forward and no service on port 8080 |
:::

**On Android:** `getNat64Prefix()` returns the NAT64 prefix in use on a link, if any.

## Common mistake → Quick fix

**Mistake:** Saying "open the port" without saying what changes.

**Quick fix:** Name the operation: start a listener, change host or gateway policy, or add a translation. Then test it.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l22-c9"}
- **Source NAT** changes the source; **destination NAT** changes the destination.
- **Port forward:** destination translation plus permission.
- **CGNAT:** compare the router's WAN address with the public address outsiders see.
- **Timers:** UDP ≥ two minutes; established TCP ≥ 7,440 seconds.
- **NAT64 / 464XLAT:** IPv4 destinations from IPv6-only networks.
:::
