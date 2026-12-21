---
{
  "id": 16,
  "title": "Wi-Fi fundamentals and association",
  "level": 3,
  "visual": null,
  "format": "cards",
  "hook": "Separate SSID, BSSID, channel and security, and explain association and shared airtime.",
  "evidence": "desk-checked",
  "references": [
    "S28",
    "S29",
    "S183",
    "S184",
    "S187",
    "S188"
  ],
  "quiz": [
    {
      "question": "What is an SSID?",
      "options": [
        "An IPv4 prefix",
        "A guarantee of trusted ownership",
        "A wireless network name"
      ],
      "answer": 2,
      "explanation": "A familiar name alone is not authentication."
    },
    {
      "question": "Can a VM's ordinary virtual Ethernet interface provide native Wi-Fi monitor capture?",
      "options": [
        "Yes, always",
        "Only if DNS is disabled",
        "No, a suitable passed-through radio is normally needed"
      ],
      "answer": 2,
      "explanation": "A virtual Ethernet interface does not expose physical 802.11 radio frames."
    },
    {
      "question": "Which stage can fail after association succeeds?",
      "options": [
        "Only antenna attachment",
        "Nothing else",
        "DHCP address acquisition"
      ],
      "answer": 2,
      "explanation": "Association, addressing, DNS and application access are separate stages."
    },
    {
      "question": "Which IEEE amendment is known in the industry as Wi-Fi 7?",
      "options": [
        "802.11be",
        "802.11ac",
        "802.3ad"
      ],
      "answer": 0,
      "explanation": "The IEEE 802.11 working group announced IEEE Std 802.11be-2024, \"known in the industry as Wi-Fi 7\", in September 2024 (reference S29)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "On Android 9 and later, how many times can each foreground app call WifiManager.startScan() in a 2-minute period?",
      "answer": [
        "4"
      ],
      "explanation": "Android 9 allows each foreground app four scans in a 2-minute period, and all background apps combined one scan in 30 minutes; Android 10 and later keep those limits (reference S187)."
    },
    {
      "question": "An Android app reads the connected network's BSSID and gets 02:00:00:00:00:00. What is the usual reason?",
      "options": [
        "The access point hides its BSSID",
        "The app lacks the permissions needed for location-sensitive Wi-Fi fields",
        "The phone is using IPv6 only"
      ],
      "answer": 1,
      "explanation": "WifiInfo's location-sensitive fields need the same permissions as scan results; without them getBSSID() returns 02:00:00:00:00:00 (reference S184)."
    },
    {
      "type": "order",
      "question": "Order the stages a client passes through before an application works over Wi-Fi.",
      "items": [
        "Association with the access point",
        "Address configuration (DHCP)",
        "Name resolution (DNS)",
        "Application access"
      ],
      "explanation": "Each stage depends on the ones before it, and each can fail after the earlier ones succeed."
    },
    {
      "type": "multi",
      "question": "Which of these can make Wi-Fi slow even when the signal is strong?",
      "options": [
        "Retries caused by interference",
        "Many clients sharing the same airtime",
        "A bottleneck upstream of the access point",
        "The spelling of the SSID"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Signal strength is only one factor; shared airtime, retries and the rest of the path all limit throughput. The network name has no effect."
    }
  ]
}
---

## Your phone shows full Wi-Fi bars. Why is it still slow?

**You'll learn** to separate SSID, BSSID, channel and security, explain association and shared airtime, and spot adapter and regulatory limits.

## Try it: is the radio to blame?

::: {.vblock data-type="predict" data-id="l16-c2"}
**Predict:** A tablet sees strong signal, but a call stutters during a large upload. A wired client on the same network also stutters during the upload. Where is the main problem?

- The tablet's Wi-Fi signal
- A queue upstream of the access point
- The tablet chose the wrong SSID

```json
{"answer":1,"why":"If the wired client also stutters during the upload, the radio is not the main problem: the upload is filling a queue upstream, and every device behind it suffers. Test with a wired client to separate wireless effects from the rest of the path."}
```
:::

## Names, radios and trust

An **SSID** is a wireless network name. A **BSSID** identifies a basic service set, often an access point radio. Several access points can advertise the same SSID.

A familiar name alone does not establish trust; security configuration and authentication matter.

In September 2024 the IEEE 802.11 working group announced that IEEE Std 802.11be-2024, "known in the industry as Wi-Fi 7", had been approved. A feature only works when both ends support it.

## From radio to application

Joining a network is a series of gates:

1. **Find:** a scan shows the SSID and BSSID.
2. **Join:** association and, on a secured network, authentication.
3. **Address:** DHCP (lesson 18).
4. **Names:** DNS (lesson 19).
5. **Application:** only then can it work.

A station can associate yet fail DHCP, or get an address yet fail DNS.

**Takeaway:** "Connected to Wi-Fi" is not a diagnosis.

::: {.vblock data-type="steps" data-id="l16-c4"}
1. Find the network.
2. Associate and authenticate.
3. Get an address.
4. Resolve names.
5. Use the application.

```json
{"steps":[{"title":"1. Find","detail":"The client finds the network: it appears in a scan with an SSID and a BSSID."},{"title":"2. Join","detail":"Association and, on a secured network, authentication and key setup."},{"title":"3. Address","detail":"It gets an address from DHCP (lesson 18)."},{"title":"4. Names","detail":"It resolves names with DNS (lesson 19)."},{"title":"5. Application","detail":"Only then can the application work. The Level 3 gate at the end of lesson 18 asks you to trace exactly this path for one client."}]}
```
:::

## Airtime, not just signal

A radio channel is shared, so every client and retransmission spends the same airtime. **Retries** are frames sent again; a high count points to interference or a weak return path.

A wide channel can offer greater capacity in favorable conditions while consuming more spectrum. Signal strength is only one factor.

::: {.vblock data-type="microcheck" data-id="l16-c5q"}
A phone shows full signal bars but is slow. Which explanation fits?

- Full bars prove the connection is fast
- Many clients share the channel, a neighbour uses the same channel, or the bottleneck is upstream
- The SSID is hidden

```json
{"answer":1,"explanation":"A phone with full signal bars can still be slow when many clients share the channel, when a neighbour's network uses the same channel, or when the bottleneck is upstream of the access point. Compare idle and loaded latency before you blame the radio."}
```
:::

## Adapters, virtual machines and rules

Monitor mode and injection are separate from ordinary client connectivity and can depend on chipset, driver and firmware. A virtual machine normally needs a suitable USB radio passed through for direct wireless capture.

Do not change the regulatory country to unlock channels.

## Lab: baseline your own Wi-Fi

Use only your own access point and devices. This lab was not run for the course, because the build environment has no Wi-Fi adapter.

1. On the access point, record SSID, BSSID, band, channel, width, security mode and clients.
2. On Linux, run `iw dev wlan0 link`.
3. Ping the gateway in two rooms, idle and during a large download.
4. Explain the difference between the rooms in one sentence.

No monitor mode, no deauthentication and no scanning of neighbours' networks.

## On Android

- **Scanning is throttled** since Android 9.
- **Network identity needs permissions;** without them, an app gets an unknown SSID.
- **Each saved network sees a different MAC address,** per SSID since Android 10. That is a privacy feature, not a fault.

## Common mistake → Quick fix

**Mistake:** Hiding the SSID and treating that as security.

**Quick fix:** A hidden SSID is not a strong security boundary. Use supported authentication and encryption, maintain firmware and control management access.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l16-c9"}
- **SSID:** network name. **BSSID:** identifies a basic service set.
- **Gates:** find, join, address, names, application.
- **Shared airtime:** clients and retries spend it; full bars do not prove speed.
- **Wired test:** separates wireless effects from the rest of the path.
:::
