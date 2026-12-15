---
{
  "id": 16,
  "title": "Wi-Fi fundamentals and association",
  "level": 3,
  "visual": null,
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

## Learn

Separate SSID, BSSID, channel and security. Explain association and the shared-medium effect. Identify adapter and regulatory constraints.

## A shared radio link

An SSID is a wireless network name. A BSSID identifies a basic service set, often associated with an access point radio interface. Several access points can advertise the same SSID. Choosing a familiar name alone does not establish that an access point is trusted; security configuration and authentication matter.

Wi-Fi stations coordinate access to shared airtime. Interference, competing clients, retries and signal conditions affect usable throughput. Signal strength is only one factor. A wide channel can offer greater capacity under favorable conditions while consuming more spectrum and encountering more interference. Choose settings based on measurements and local deployment constraints.

Different Wi-Fi generations and bands have different capabilities. Client and AP support determine the actual negotiated behavior. An adapter's monitor mode and injection capability are separate from ordinary client connectivity and can depend on chipset, driver and firmware. A virtual machine normally needs a suitable USB radio passed through for direct wireless capture; its virtual Ethernet interface does not become a physical Wi-Fi radio.

Association, authentication, address configuration, DNS and application access are distinct stages. A station can associate successfully yet fail DHCP. It can get an address yet fail DNS. Roaming between APs depends on client decisions and network design; sharing an SSID does not guarantee seamless application behavior.

## Generation names and standards

IEEE names each version of Wi-Fi by its standard or amendment, and the industry adds generation names on top. In September 2024 the IEEE 802.11 working group announced that IEEE Std 802.11be-2024, "known in the industry as Wi-Fi 7", had been approved together with IEEE Std 802.11-2024, the revision that rolls in all published amendments (reference S29). A feature only works when both ends support it: a Wi-Fi 7 access point serving an older phone uses only what both of them support. For older devices, take the generation-to-amendment mapping from the device's own specification sheet rather than from memory.

## From radio to application

Joining a network is a series of gates, and each one leaves its own evidence. The client finds the network: it appears in a scan with an SSID and a BSSID. It joins: association and, on a secured network, authentication and key setup. It gets an address from DHCP (lesson 18). It resolves names with DNS (lesson 19). Only then can the application work. Each gate can fail while the earlier ones succeed, which is why "connected to Wi-Fi" is not a diagnosis. The Level 3 gate at the end of lesson 18 asks you to trace exactly this path for one client.

## Airtime, not just signal

A radio channel is shared, so every client and every retransmission spends the same airtime. Retries are frames that had to be sent again; a high retry count, where your access point or client shows one, points to interference or a weak return path. That is why a phone with full signal bars can still be slow when many clients share the channel, when a neighbour's network uses the same channel, or when the bottleneck is upstream of the access point. Compare idle and loaded latency, as lesson 2 taught, before you blame the radio.

## Worked example

A tablet sees strong signal but a call stutters during a large upload. Compare idle and loaded latency, airtime use and retries. Moving closer may help a weak link, but it will not fix every queueing or upstream bottleneck. Test with a wired client to separate wireless effects from the rest of the path.

Suppose the wired client also stutters during the upload. Then the radio is not the main problem: the upload is filling a queue upstream, and every device behind it suffers. If the wired client stays smooth while the tablet stutters, look at the wireless side: retries, the number of clients on that channel, and whether the tablet is far from the access point it chose. Write the two results side by side; together they point at one part of the path.

## Practice

Use your own access point's management interface to record band, channel width, security mode and connected client count. Record your client capabilities. Do not change the regulatory country to unlock channels. Complete the course's passive observation exercise using only the lab network and sanitized notes.

## Lab: baseline your own Wi-Fi

Use only your own access point and devices. This lab was not run for the course, because the build environment has no Wi-Fi adapter.

1. On your access point's admin page, record SSID, BSSID, band, channel, channel width, security mode and the number of connected clients.
2. On a Linux laptop on the same network, run `iw dev wlan0 link` (use your interface name from `iw dev`) and record what the client reports: the SSID, the frequency, the signal and the bit rate.
3. Ping the gateway for a minute in two rooms, idle and then during a large download, and note RTT and loss for each.
4. Write one sentence explaining the difference between the rooms.

No monitor mode, no deauthentication and no scanning of neighbours' networks; lesson 47 covers wireless tools in an isolated lab.


## On Android

* **Scanning is throttled.** Since Android 9, each foreground app can call `WifiManager.startScan()` four times in a 2-minute period, and all background apps combined can scan once in a 30-minute period. Android 10 and later keep those limits and add a developer option to turn throttling off for local testing (Developer Options > Networking > Wi-Fi scan throttling) (reference S187).
* **Network identity is location-sensitive.** In the connected state, reading the SSID and BSSID through WifiInfo needs the same permissions as reading scan results. Without them the app gets an unknown SSID and the BSSID 02:00:00:00:00:00 (reference S184).
* **Each saved network sees a different MAC address.** Randomization is per SSID and persistent, on by default since Android 10 (reference S183). A changing MAC across networks is a privacy feature, not a fault.
* **Wi-Fi RTT** (round-trip-time ranging) arrived in Android 9, and Android 15 added IEEE 802.11az non-trigger-based ranging (reference S188).

## Common mistake

A hidden SSID is not a strong security boundary. Use supported authentication and encryption, maintain firmware and control management access.

## Evidence to keep

A wireless path diagram and a structured baseline from both the access point and the client, with idle and loaded RTT per room. Reading: S28, S29, S183, S184, S187, S188.
