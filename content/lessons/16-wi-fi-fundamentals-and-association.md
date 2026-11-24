---
{
  "id": 16,
  "title": "Wi-Fi fundamentals and association",
  "level": 3,
  "visual": null,
  "references": [
    "S28",
    "S29"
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

## Worked example

A tablet sees strong signal but a call stutters during a large upload. Compare idle and loaded latency, airtime use and retries. Moving closer may help a weak link, but it will not fix every queueing or upstream bottleneck. Test with a wired client to separate wireless effects from the rest of the path.

## Practice

Use your own access point's management interface to record band, channel width, security mode and connected client count. Record your client capabilities. Do not change the regulatory country to unlock channels. Complete the course's passive observation exercise using only the lab network and sanitized notes.

## Common mistake

A hidden SSID is not a strong security boundary. Use supported authentication and encryption, maintain firmware and control management access.

## Evidence to keep

A wireless path diagram and a structured baseline. Reading: S28, S29.
