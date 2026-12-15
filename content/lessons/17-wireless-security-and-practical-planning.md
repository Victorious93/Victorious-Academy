---
{
  "id": 17,
  "title": "Wireless security and practical planning",
  "level": 3,
  "visual": null,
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

## Learn

Compare personal and enterprise authentication. Plan coverage and airtime. Investigate roaming and isolation with measurements.

## Build for the client experience

WPA2-Personal and WPA3-Personal use different authentication mechanisms; WPA3-Personal uses SAE. Enterprise deployments commonly use 802.1X with an EAP method and an authentication service. The exact EAP method and certificate validation configuration matter. A client that ignores server certificate checks can lose an important part of the intended trust model.

Protected management frames protect selected management traffic when supported and configured. They do not make a wireless network immune to interference or every denial of service. Guest isolation, separate management access and up-to-date firmware address other parts of the design. Encryption on the wireless link does not replace end-to-end application encryption.

Plan for where clients use the service, not where an AP is convenient to mount. Walls, floor materials, antenna orientation and neighboring networks affect coverage. More APs at high transmit power can increase contention rather than improve service. The client must also be able to transmit back; strong AP signal is not proof of a balanced link.

Measure a representative task while moving through the space. Record location, device, band, signal, retries if available, RTT and application behavior. A simple floor-plan survey can reveal a coverage gap. A capacity problem instead requires understanding concurrent clients and airtime. Keep the two questions separate.

## Security modes compared

The Wi-Fi Alliance describes WPA3-Personal as giving "increased protections from password guessing attempts", and says WPA3 networks use the latest security protocols, disallow outdated legacy protocols and require Protected Management Frames (PMF) (reference S186). WPA3-Personal is the default choice for a home or small office network whose devices support it. Choose the mode from what every device that must join actually supports, and record any device that forces you to keep an older one, so you know why it is there.

## Open networks and Enhanced Open

A traditional open network has no encryption at all. Wi-Fi Enhanced Open gives users unauthenticated data encryption: an improvement, while keeping the convenience of an open network (reference S186). It is built on Opportunistic Wireless Encryption, which RFC 8110 describes as encryption of the wireless medium but no authentication (reference S189). Encryption without authentication protects against passive listening, but it does not prove that you joined the access point you meant to. Use it for guest networks, not as a substitute for authenticated access to anything private.

## 802.1X in one picture

Enterprise Wi-Fi has three roles. The client (supplicant) wants access, the access point (authenticator) relays the conversation, and an authentication server, usually RADIUS (reference S192), decides. The conversation uses EAP, a framework that supports many authentication methods (reference S190). EAP-TLS uses certificates on both sides for mutual authentication (reference S191), and RFC 9190 specifies EAP-TLS with TLS 1.3 (reference S30). Whatever the method, the client must check the server's certificate: that check is what stops a fake access point with its own authentication server from collecting credentials. A configuration that skips it keeps the encryption but loses the reason for using 802.1X.

## Separate networks, separate profiles

NIST's WLAN guidance recommends standardized security configurations for access points and clients, logically separate WLANs where usage needs differ (for example guests and internal users), and that devices on one WLAN cannot connect to devices on the other (reference S28). It also warns about "dual connected" clients that join two networks at once, such as Wi-Fi and a wired network, because an attacker who reaches the client over the weaker network could use it to reach the stronger one. For a home lab, that means a guest or IoT network that cannot reach the trusted one, tested rather than assumed.

## Worked example

A hallway has strong signal from two APs but a phone remains attached to a distant one. Investigate client roaming behavior, AP placement and minimum-rate policy. Do not assume the controller can force every client to roam gracefully. Compare a stationary baseline with a walking test and check whether the application tolerates a brief transition.

A second case: a small office moves to 802.1X. Laptops managed by IT get a profile with the CA certificate and the server's domain, and they connect correctly. Personal phones are set up by hand, and several users accept the server certificate without checking it because "it asked me to". Those phones encrypt their traffic, but they would also trust a look-alike network. The fix is enrollment, not a stronger cipher: give every device the same validated profile, as the Common mistake below says.

## Practice

Design a small home lab with one trusted SSID and one isolated IoT or guest SSID. List required flows, management access and the method used to verify isolation. If your AP lacks those controls, document the limitation and use an isolated router or virtual design rather than claiming the SSID name itself creates separation.

## Lab: prove isolation on your own network

Use only your own access point and two devices you own. This lab was not run for the course, because the build environment has no Wi-Fi.

1. Put device 1 on the trusted network and device 2 on the guest or IoT network.
2. From each device, ping the other device's address and the router's admin address, and try to open the router's admin page. Record each result as reached or blocked.
3. Compare the results with your design. If guest-to-trusted traffic is reached, isolation is not working, whatever the network names say.
4. If your access point has no isolation feature, write that limitation down.

Never test networks you do not own. This lab has no deauthentication or key-cracking steps; lesson 47 covers local experiments on your own lab access point.


## On Android

Android's `WifiEnterpriseConfig` holds the settings that make 802.1X safe on a phone (reference S193). `setCaCertificate` names the CA that must have issued the server's certificate; the documentation says that if no CA certificate is set, server certificate validation is skipped, which means the connection is not secure. `setDomainSuffixMatch` restricts the server certificate to names under your domain: `example.com` matches `test.example.com` but not `test-example.com`. If neither a domain suffix match nor an alternate subject match is set, the documentation says validation is incomplete and the connection is not secure. When you set up an enterprise network on a phone by hand, fill in both the CA certificate and the domain.

## Common mistake

Copying enterprise security settings without understanding certificate distribution can create a network that users bypass or configure unsafely. Include enrollment and recovery in the design.

## Evidence to keep

A coverage-versus-capacity analysis, a wireless security checklist tied to actual features, and the isolation results table from the lab. Reading: S28, S30, S186, S189, S190, S191, S192, S193.
