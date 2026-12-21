---
{
  "id": 17,
  "title": "Wireless security and practical planning",
  "level": 3,
  "visual": null,
  "format": "cards",
  "hook": "Compare personal and enterprise authentication, and test isolation with measurements.",
  "evidence": "desk-checked",
  "references": [
    "S28",
    "S30",
    "S186",
    "S189",
    "S190",
    "S191",
    "S192",
    "S193"
  ],
  "quiz": [
    {
      "question": "Does stronger AP transmit power guarantee a balanced wireless link?",
      "options": [
        "No, the client must transmit back too",
        "Only for a hidden SSID",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Coverage and usable performance depend on both directions and shared airtime."
    },
    {
      "question": "What matters in an enterprise EAP deployment?",
      "options": [
        "The EAP method and certificate validation",
        "Only the SSID spelling",
        "Only the AP case color"
      ],
      "answer": 0,
      "explanation": "Authentication security depends on the actual method and trust configuration."
    },
    {
      "question": "What distinguishes coverage from capacity?",
      "options": [
        "Signal reach versus ability to serve concurrent demand",
        "They are identical",
        "Capacity is only the internet plan"
      ],
      "answer": 0,
      "explanation": "Good signal can coexist with insufficient airtime or upstream capacity."
    },
    {
      "question": "Which feature does the Wi-Fi Alliance say every WPA3 network requires?",
      "options": [
        "A hidden SSID",
        "Protected Management Frames (PMF)",
        "A RADIUS server"
      ],
      "answer": 1,
      "explanation": "WPA3 networks require Protected Management Frames; WPA3-Personal does not need a RADIUS server, and hiding the SSID is not a security control (reference S186)."
    },
    {
      "type": "typed",
      "question": "EAP-TLS is defined in RFC 5216. Which RFC specifies EAP-TLS with TLS 1.3? Give the number.",
      "answer": [
        "9190",
        "RFC 9190"
      ],
      "explanation": "RFC 9190, EAP-TLS 1.3, specifies EAP-TLS with TLS 1.3 and updates RFC 5216 (references S30, S191)."
    },
    {
      "question": "Which Android WifiEnterpriseConfig setting limits the server certificate to names under your domain?",
      "options": [
        "setAnonymousIdentity",
        "setEapMethod",
        "setDomainSuffixMatch"
      ],
      "answer": 2,
      "explanation": "setDomainSuffixMatch sets the suffix the server certificate's names must match; example.com matches test.example.com but not test-example.com (reference S193)."
    },
    {
      "question": "According to Android's documentation, what happens when an enterprise Wi-Fi configuration has no CA certificate set?",
      "options": [
        "Server certificate validation is skipped, so the connection is not secure",
        "The phone downloads the right CA automatically",
        "The phone falls back to WPA3-Personal"
      ],
      "answer": 0,
      "explanation": "The setCaCertificate documentation says that without a certificate, server certificate validation is skipped, which means the connection is not secure (reference S193)."
    },
    {
      "type": "multi",
      "question": "Which of these belong in an 802.1X Wi-Fi design?",
      "options": [
        "An authentication server such as RADIUS",
        "An EAP method",
        "A server certificate that clients validate",
        "Rules for capital letters in the SSID"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "802.1X needs an authentication server, an EAP method and server certificate validation on the client (references S190, S192)."
    },
    {
      "question": "What does Wi-Fi Enhanced Open give users compared with a traditional open network?",
      "options": [
        "Encryption without authenticating the network",
        "Authentication of the access point by certificate",
        "Nothing; it is the same as an open network"
      ],
      "answer": 0,
      "explanation": "Enhanced Open provides unauthenticated data encryption; the OWE specification describes encryption of the wireless medium but no authentication (references S186, S189)."
    }
  ]
}
---

## Your guest Wi-Fi has its own name. Can guests reach your trusted devices?

**You'll learn** to compare personal and enterprise authentication, plan coverage and airtime, and test roaming and isolation with measurements.

## Try it: does the name separate them?

::: {.vblock data-type="predict" data-id="l17-c2"}
**Predict:** Device 2 is on the guest network. It pings device 1 on the trusted network and gets a reply. What does that show?

- Isolation is working, because the names differ
- Isolation is not working, whatever the network names say
- The guest network needs a hidden SSID

```json
{"answer":1,"why":"Compare the results with your design. If guest-to-trusted traffic is reached, isolation is not working, whatever the network names say. NIST recommends that devices on one WLAN cannot connect to devices on the other."}
```
:::

## Personal, open and enterprise security

WPA2-Personal and WPA3-Personal use different authentication; **WPA3-Personal uses SAE**. The Wi-Fi Alliance says WPA3 networks require Protected Management Frames (PMF). Choose the mode from what every device that must join supports.

A traditional open network has no encryption. **Enhanced Open** gives unauthenticated data encryption, built on Opportunistic Wireless Encryption (RFC 8110). Use it for guest networks, not for anything private.

**Takeaway:** Encryption without authentication does not prove you joined the access point you meant to.

## 802.1X in one picture

::: {.vblock data-type="compare" data-id="l17-c4"}
- **Supplicant:** the client that wants access.
- **Authenticator:** the access point, which relays the conversation.
- **Authentication server:** usually RADIUS, which decides.

```json
{"items":[{"name":"Supplicant","summary":"The client that wants access.","specs":{"Must":"Check the server's certificate"},"bestFor":"Laptops and phones joining enterprise Wi-Fi"},{"name":"Authenticator","summary":"The access point relays the conversation.","specs":{"Decides":"No; the authentication server decides"},"bestFor":"Passing EAP between client and server"},{"name":"Authentication server","summary":"Usually RADIUS, which decides.","specs":{"Framework":"EAP, which supports many authentication methods"},"bestFor":"Enterprise authentication"}]}
```
:::

The conversation uses **EAP**. EAP-TLS uses certificates on both sides, and RFC 9190 specifies EAP-TLS with TLS 1.3. The client must check the server's certificate, which stops a fake access point from collecting credentials.

## Separate networks, separate profiles

NIST recommends logically separate WLANs where usage needs differ, such as guests and internal users, so devices on one cannot connect to devices on the other. It also warns about **dual connected** clients on two networks at once.

::: {.vblock data-type="microcheck" data-id="l17-c5q"}
Personal phones on an 802.1X network accept the server certificate without checking it. What is the right fix?

- A stronger cipher
- Enrollment: give every device the same validated profile with the CA certificate and the server's domain
- Turning off certificate checks on the laptops too

```json
{"answer":1,"explanation":"Those phones encrypt their traffic, but they would also trust a look-alike network. The fix is enrollment, not a stronger cipher: give every device the same validated profile."}
```
:::

## Coverage is not capacity

Plan for where clients use the service. Walls, floor materials, antenna orientation and neighboring networks affect coverage. More APs at high power can increase contention, and the client must transmit back.

A floor-plan survey can reveal a coverage gap; a capacity problem needs concurrent clients and airtime. A phone stuck on a distant AP calls for checking roaming behavior, placement and minimum-rate policy.

## Lab: prove isolation on your own network

Use only your own access point and two devices you own. This lab was not run for the course.

1. Put device 1 on the trusted network and device 2 on the guest or IoT network.
2. From each, ping the other device and the router's admin address, and try the admin page.
3. Compare with your design.
4. If your access point has no isolation feature, write that down.

Never test networks you do not own.

## On Android

Android's `WifiEnterpriseConfig` makes 802.1X safe on a phone. If no CA certificate is set, server certificate validation is skipped. `setDomainSuffixMatch` restricts names: `example.com` matches `test.example.com` but not `test-example.com`. Fill in both the CA certificate and the domain.

## Common mistake → Quick fix

**Mistake:** Copying enterprise security settings without planning how certificates reach each device.

**Quick fix:** Include enrollment and recovery in the design, so users do not bypass or unsafely configure the network.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l17-c9"}
- **WPA3-Personal:** uses SAE; requires PMF.
- **Enhanced Open:** encryption without authentication; guest networks only.
- **802.1X:** supplicant, authenticator, authentication server; check the server certificate.
- **Isolation:** test it; network names prove nothing.
- **Coverage vs capacity:** separate questions.
:::
