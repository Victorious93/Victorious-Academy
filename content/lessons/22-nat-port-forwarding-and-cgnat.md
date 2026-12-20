---
{
  "id": 22,
  "title": "NAT port forwarding and CGNAT",
  "level": 4,
  "visual": null,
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

## Learn

Explain source and destination translation. Distinguish translation from firewall policy. Identify why inbound access may fail behind provider NAT.

## Rewrite addresses without losing the design

Network Address Translation changes address information as traffic crosses a translator. Port translation lets multiple internal conversations share an external address by tracking mappings that include transport ports. A home gateway commonly translates outbound private-address traffic and keeps state for replies.

Source NAT changes the source; destination NAT changes the destination. Port forwarding commonly combines destination translation with permission to deliver an inbound connection to a specified internal service. Translation and permission are distinct. NAT alone is not a complete security policy, and routing between private networks does not inherently require NAT.

The translator needs enough state and resources to distinguish conversations. Timeouts, address overlap and protocols that advertise internal addresses can complicate behavior. Hairpin access occurs when an internal client reaches an internal service through its externally advertised address; support and configuration differ. Split DNS can sometimes provide a cleaner internal path.

Carrier-grade NAT adds a provider translation layer that the customer usually does not control. A port forward on the home router may not create a public inbound path through that additional layer. Compare the router's upstream address with the externally observed public address, and consider provider architecture rather than assuming one mismatch proves one exact cause.

## Which RFCs are the requirements

RFC 2663 defines the vocabulary used here (reference S244). RFC 3022, "Traditional NAT", is the older description of how a translator works (reference S43). It does not say how a NAT must behave so that applications keep working. Those behaviour requirements are in three later documents: RFC 4787 for UDP (reference S44), RFC 5382 for TCP (reference S245) and RFC 5508 for ICMP (reference S246). RFC 7857 updates all three (reference S247). When a lesson or a vendor says "the NAT must", these are the documents to check.

## Mapping and filtering

Two separate behaviours decide what a NAT does. Mapping decides which outside address and port an inside conversation gets. With endpoint-independent mapping, an inside address and port keep the same outside mapping whatever destination they talk to, and RFC 4787 requires that behaviour (reference S44). Filtering decides which inbound packets may use an existing mapping: from anyone, only from addresses the inside host already contacted, or only from that exact address and port. RFC 4787 also gives hairpinning, an inside host reaching another inside host through the outside address, its own requirements (reference S44).

## Timeouts

A mapping is state, and state expires. RFC 4787 says a UDP mapping timer must not expire in less than two minutes, apart from narrow exceptions (reference S44). RFC 5382 says that if a NAT times out established TCP connections, the idle timeout must not be less than 2 hours and 4 minutes, which is 7,440 seconds (reference S245). Linux connection tracking has its own default for established TCP: 432,000 seconds, or five days (reference S255). Home gateways set their own values, so check yours. A long-lived connection that dies after exactly the same idle time each day is a timeout clue.

## Carrier-grade NAT

With carrier-grade NAT the provider translates your traffic again before it reaches the internet. RFC 6888 lists the requirements for these large translators (reference S248). Lesson 7 covered the shared address space 100.64.0.0/10 that providers use between the two layers (reference S13). Compare the WAN address your router reports with the public address an outside service sees. If they differ, there is another translator you do not control, and a port forward on your router cannot open a path through it.

## Why NAT breaks some protocols

Protocols that write addresses or ports inside their own messages break when a translator rewrites only the headers; RFC 3027 lists the complications (reference S249). Peer-to-peer applications use helpers to work around this: STUN to learn their outside address (reference S253), ICE to try candidate paths (reference S254) and the Port Control Protocol to ask a NAT for a mapping (reference S252). This course names them so you recognise them; it does not teach traversal.

## IPv6-only networks and translation

IPv6 does not need NAT to share addresses, but it still needs a firewall policy (lesson 25). An IPv6-only network can still reach IPv4 services through NAT64, a stateful translator between the two families (reference S250). 464XLAT adds a translator on the client, called CLAT, so even an IPv4-only app works on an IPv6-only network: the client translates to IPv6, and the provider's NAT64 translates back to IPv4 (reference S251).

## Port forwarding exposes a service

A port forward makes an inside service reachable from outside. Treat it like publishing the service: require authentication, keep it patched and log access. For administration, an authenticated overlay (lesson 26) is usually the safer path.

## Worked example

Client 10.10.0.10:45000 connects to a remote service. A translator maps it to an outside address and selected source port. The reply matches that mapping and returns to the client. An unrelated inbound packet has no matching mapping or explicit forwarding rule and may be dropped by policy. The state table, route and filter rules together explain behavior.

## Practice

Draw the original and translated tuples for two simultaneous clients sharing one outside address. Explain why external source ports may differ from internal ones. Review Lab 10's design exercise for reaching an owned service through an authenticated overlay or a controlled gateway rather than exposing an unauthenticated management page.

## Lab: NAT you can watch

Run this as root in a disposable Linux VM, from the lab kit folder. The kit's `nat` scenario builds two inside clients (10.30.0.11 and 10.30.0.12), a router namespace that masquerades with nftables and drops unsolicited inbound connections, and an outside host on documentation addresses (198.51.100.0/24). Nothing touches your real network (references S48, S49, S11).

```sh
python3 labs/netlab.py up --scenario nat
python3 labs/netlab.py test
python3 labs/netlab.py status
```

`test` connects both clients to a web server on the outside host from the same source port, then reads the router's connection-tracking table. One client usually keeps its port and the other gets a new one, because two conversations cannot share one outside address and port. `status` prints the nftables rules and each tracked connection: the original tuple, then the translated reply tuple. Now add a port forward and test it from outside:

```sh
ip -n vn-out route add 10.30.0.0/24 via 198.51.100.1
ip netns exec vn-c1 python3 -m http.server 8080 --bind 10.30.0.11 --directory "$(mktemp -d)" &
sleep 1
ip netns exec vn-out curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://10.30.0.11:8080/
ip netns exec vn-nat nft add rule ip vnlab prerouting iifname "wan0" tcp dport 8080 dnat to 10.30.0.11
ip netns exec vn-nat nft add rule ip vnlab forward iifname "wan0" oifname "br-lan" ip daddr 10.30.0.11 tcp dport 8080 ct status dnat accept
ip netns exec vn-out curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://198.51.100.1:8080/
ip netns exec vn-out curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://10.30.0.11:8080/
ip netns exec vn-nat nft flush chain ip vnlab prerouting
ip netns exec vn-out curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://198.51.100.1:8080/
kill %1
python3 labs/netlab.py down
```

The first request is sent straight to the inside address, as if a neighbour on the outside link had routed to it. The forward policy drops it, so it times out. After the two rules, the request to the router's outside address is translated and answered. The direct request still fails, because the policy only accepts translated connections. Once the translation is flushed, the outside address refuses the connection again. When this lab was run for the course, both clients connected from source port 45539. The router's table showed 10.30.0.11:45539 leaving as 198.51.100.1:45539 and 10.30.0.12:45539 leaving as 198.51.100.1:35877. The direct request to 10.30.0.11 timed out after about five seconds, the request to 198.51.100.1:8080 returned 200 after the two rules, the direct request still timed out, and after the flush the outside address answered "Could not connect" at once. That last refusal and the refusal printed by `test` come from the router itself, which has no service on port 8080; the forward policy is what silently drops the direct request. The kit's `nat` scenario needs nftables (`nft`) and kernel connection tracking; both were present on the build machine.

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

## On Android

LinkProperties has `getNat64Prefix()`, which returns the NAT64 prefix in use on a link, if any (reference S215). On an IPv6-only mobile network, that prefix is the address range through which IPv4 destinations are reached (references S250, S251).

## Common mistake

"Open the port" could mean starting a listener, changing host policy, changing gateway policy or adding a translation. Name the exact operation and test its effect.

## Evidence to keep

A tuple translation table and an inbound reachability decision. Reading: S43, S13, S44. Further reading: S244, S245, S246, S247, S248, S249, S250, S251, S252, S253, S254, S255, S215, S48, S49, S11.
