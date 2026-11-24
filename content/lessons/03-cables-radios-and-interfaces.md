---
{
  "id": 3,
  "title": "Cables radios and interfaces",
  "level": 1,
  "visual": null,
  "references": [
    "S05",
    "S06"
  ],
  "quiz": [
    {
      "question": "Link state is up. What still needs checking?",
      "options": [
        "Only the screen brightness",
        "Nothing; the application is healthy",
        "Addressing and the service path"
      ],
      "answer": 2,
      "explanation": "Carrier is only one prerequisite for a usable application path."
    },
    {
      "question": "What should you verify before attaching a power injector?",
      "options": [
        "Endpoint and injector electrical compatibility",
        "Only the network name",
        "Only connector color"
      ],
      "answer": 0,
      "explanation": "A matching connector does not establish safe voltage, negotiation or power compatibility."
    },
    {
      "question": "Which command shows Linux interface counters?",
      "options": [
        "curl -s link",
        "dig -s link",
        "ip -s link"
      ],
      "answer": 2,
      "explanation": "The ip utility can show interface state and counters; DNS and HTTP tools answer other questions."
    },
    {
      "question": "Which statement about Ethernet cabling is correct?",
      "options": [
        "1000BASE-T uses all four pairs, so one damaged pair can drop a link to 100 Mb/s",
        "100BASE-TX uses all four pairs in both directions",
        "Fiber and copper ports accept the same transceivers"
      ],
      "answer": 0,
      "explanation": "1000BASE-T needs all four pairs. A fault on one pair can leave a link that works at 100 Mb/s but fails at gigabit speed."
    },
    {
      "question": "Which kind of PoE negotiates before it supplies power?",
      "options": [
        "A passive 24 V injector",
        "IEEE 802.3af, 802.3at and 802.3bt",
        "Any USB-C cable"
      ],
      "answer": 1,
      "explanation": "Standardized PoE checks that the device can accept power first. Passive injectors apply voltage without negotiating."
    },
    {
      "question": "Receive errors rise only during large transfers. What is the best next step?",
      "options": [
        "Change the DNS server",
        "Reinstall the operating system",
        "Swap one component, such as the cable or the switch port, and repeat the same transfer"
      ],
      "answer": 2,
      "explanation": "Change one thing and repeat the same test. If the errors follow the component you swapped, you have found the cause."
    }
  ]
}
---

## Learn

Identify an interface and a link. Choose a suitable medium. Recognize that connectors and adapters do not guarantee electrical or protocol compatibility.

## Follow the physical path

An interface is a device's attachment to a network. A computer may have Ethernet, Wi-Fi, virtual interfaces and loopback at the same time. An interface has state, a medium and often addresses. The operating system selects an outgoing interface using routing and policy; the presence of several interfaces does not mean they all carry the same traffic.

Copper Ethernet uses electrical signaling. Fiber carries light and offers useful distance and interference advantages, but optics, fiber type, wavelength and connector must match. Wireless uses shared radio spectrum, where obstacles, competing transmitters and antenna placement affect behavior. Select a medium based on distance, environment, throughput, reliability and maintenance rather than appearance.

Twisted-pair cable category and installation quality constrain supported Ethernet operation. Avoid memorizing a single maximum distance as a universal rule: Ethernet variants and media have different specifications. A patch lead can show physical carrier yet produce errors under load. Inspect interface counters, replace suspect cables and test one variable at a time.

Power over Ethernet supplies power on supported Ethernet links using compatible equipment. Passive power injectors and standardized negotiated PoE are different. Check the endpoint's power requirements and the injector or switch specification before connecting. A USB-C connector similarly does not prove that a port supports a particular data mode, display output or power level.

On Linux, `ip -br link` lists interface names and state; `ip -s link` shows counters. Names such as `enp3s0` and `wlan0` are examples, not guaranteed names on your computer. Virtual interfaces are just as real to the network stack as physical ones, although their behavior depends on software.

## Ethernet in practice

Most twisted-pair Ethernet variants, such as 100BASE-TX, 1000BASE-T and 10GBASE-T, are specified for a channel of up to 100 meters when the right category of cable is installed. Faster rates on lower-grade cable can have shorter limits, which is why the cable category and the speed you want both matter. The two ends use autonegotiation to agree on the highest speed and duplex they both support. 100BASE-TX uses two of the four pairs in the cable. 1000BASE-T uses all four pairs in both directions at once, so a cable with a damaged pair may still link at 100 Mb/s and fail at 1 Gb/s. That is a real and common cause of a link that works but is slower than expected.

Modern Ethernet ports detect cable wiring automatically, so the crossover cables that older equipment needed are rarely required. If a link negotiates a rate lower than both ends support, suspect the cable, the connectors or the wall wiring first.

## Wireless is a shared medium

Wi-Fi devices on a channel take turns using the same radio spectrum, so one slow or distant device can consume a large share of the available airtime. Wi-Fi operates in the 2.4 GHz, 5 GHz and, on newer equipment, 6 GHz bands. Lower frequencies travel farther and pass through walls better but have fewer non-overlapping channels and are more crowded. Higher frequencies offer more channels and higher rates over a shorter range. The rate a client shows is a negotiated signalling rate, not a measurement of the data it can move, because airtime, interference and protocol overhead all take a share.

## Fiber and safety

Optical fiber is either single-mode, which carries one light path over long distances, or multimode, which suits shorter runs. The transceiver, the fiber type, the wavelength and the connector must all match. Never look into the end of a fiber or into a transceiver port: the light is usually invisible infrared, and the laser can injure your eyes without any sensation of brightness. Cap unused ports and connectors.

## Power over Ethernet

Standards-based PoE negotiates before it supplies power, so a device that does not support it is not harmed. The IEEE 802.3af, 802.3at and 802.3bt standards provide progressively more power; as a guide, 802.3af supplies up to about 15 W from the switch port, 802.3at up to about 30 W and 802.3bt up to 60 W or 90 W, with less available at the powered device after cable losses. Passive injectors, which put a fixed voltage on the cable without any negotiation, can damage equipment that was not designed for them. Check the specification of both the source and the device before connecting them.

## Reading interface counters

`ip -s link show` lists each interface with its receive and transmit counters. Errors, dropped packets and carrier changes that increase while you run a test are evidence worth recording. Dropped packets can come from software queues as well as physical problems, so a nonzero value is a prompt to investigate, not a diagnosis. `ethtool` followed by the interface name, where installed, shows the negotiated speed and duplex. A loopback interface named `lo` is present on every Linux host; it carries traffic that never leaves the machine and has the address 127.0.0.1 for IPv4 and ::1 for IPv6.

## Worked example

A Pi connects at a lower-than-expected Ethernet rate. Test the negotiated rate and error counters, swap a known-good cable, then change switch port. If the behavior follows the cable, that is useful evidence. If it follows the device, investigate device capabilities, power and driver behavior. Do not change MTU, DNS and cable simultaneously; doing so hides the cause.

Wi-Fi gives a second pattern. A laptop shows a 866 Mb/s link rate but a download reaches only 180 Mb/s. Test from three positions, near the access point, in the next room and at the far end of the house, using the same file and the same server each time, and write down the signal level reported by the device. If the rate falls as the signal weakens, the limit is radio conditions. If it stays low even beside the access point, look at the upstream path and the server instead. Changing only the position keeps the experiment fair.

## Practice

Run `ip -br link` on a Linux practice host. Match each interface to a physical connector, wireless device or virtual purpose. Do not delete unknown interfaces. Photograph or sketch a safe cable path and label both ends. Find the relevant manufacturer specification for one cable, adapter or power supply you own.

## Common mistake

A "link up" indication proves only part of the physical and link-layer story. It does not establish usable addressing or application reachability.

## Evidence to keep

An interface inventory with medium, role, state and known limitations. Reading: S05, S06.
