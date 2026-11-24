---
{
  "id": 22,
  "title": "NAT port forwarding and CGNAT",
  "level": 4,
  "visual": null,
  "references": [
    "S13",
    "S43",
    "S44"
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

## Worked example

Client 10.10.0.10:45000 connects to a remote service. A translator maps it to an outside address and selected source port. The reply matches that mapping and returns to the client. An unrelated inbound packet has no matching mapping or explicit forwarding rule and may be dropped by policy. The state table, route and filter rules together explain behavior.

## Practice

Draw the original and translated tuples for two simultaneous clients sharing one outside address. Explain why external source ports may differ from internal ones. Review Lab 10's design exercise for reaching an owned service through an authenticated overlay or a controlled gateway rather than exposing an unauthenticated management page.

## Common mistake

"Open the port" could mean starting a listener, changing host policy, changing gateway policy or adding a translation. Name the exact operation and test its effect.

## Evidence to keep

A tuple translation table and an inbound reachability decision. Reading: S43, S13, S44.
