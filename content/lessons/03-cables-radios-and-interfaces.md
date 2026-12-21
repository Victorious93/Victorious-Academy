---
{
  "id": 3,
  "title": "Cables radios and interfaces",
  "level": 1,
  "format": "cards",
  "hook": "See why a gigabit cable drops to 100 Mb/s, how negotiated PoE differs from passive injectors, and how to read Linux interface counters.",
  "evidence": "desk-checked",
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

## Your gigabit port only links at 100 Mb/s. Why?

**You'll learn** how interfaces, copper, fiber, Wi-Fi, and PoE behave—and how to isolate a physical fault one variable at a time.

## Try it: one damaged pair

::: {.vblock data-type="predict" data-id="l3-c2"}
**Predict:** You plug a Raspberry Pi into a gigabit switch, but it negotiates 100 Mb/s instead of 1 Gb/s. What is a common physical cause?

- One of the four twisted pairs in the cable is damaged
- DNS is misconfigured
- The switch needs a crossover cable

```json
{"answer":0,"why":"1000BASE-T uses all four pairs in both directions, while 100BASE-TX only needs two pairs. A cable with one bad pair can still link at 100 Mb/s."}
```
:::

## Interfaces and Ethernet in practice

An **interface** is a device's attachment to a network—Ethernet, Wi-Fi, virtual, or loopback (`lo`, `127.0.0.1` / `::1`). The OS chooses an outgoing interface using routing and policy.

Most twisted-pair Ethernet variants (100BASE-TX, 1000BASE-T, 10GBASE-T) specify channels up to **100 meters** on the matching cable category. Ports use **autonegotiation** for speed and duplex and auto-detect wiring, so crossover cables are rarely needed.

**Takeaway:** If a link negotiates slower than both ends support, suspect the cable, plugs, or wall wiring first.

## Copper, fiber, and Wi-Fi

Choose a medium for distance, environment, throughput, reliability, and maintenance—not appearance. **Wi-Fi** is a shared radio medium across **2.4, 5, and 6 GHz**, where one slow client consumes airtime and the displayed link rate is signalling speed, not file throughput.

::: {.vblock data-type="compare" data-id="l3-c4"}
- **Copper Ethernet:** electrical signaling; cable category limits speed and distance.
- **Optical fiber:** single-mode (long distance) or multimode (shorter runs); optics, fiber, wavelength, and connector must match.
- **Wi-Fi:** shared radio spectrum across 2.4, 5, and 6 GHz; one slow client consumes airtime.

```json
{"items":[{"name":"Copper Ethernet","summary":"Twisted-pair electrical signaling up to 100 m on matching cable category.","specs":{"100BASE-TX":"2 pairs","1000BASE-T":"4 pairs, full duplex","Watch for":"Damaged pair dropping rate to 100 Mb/s"},"bestFor":"Reliable local runs under 100 m"},{"name":"Optical Fiber","summary":"Carries light with strong distance and interference immunity.","specs":{"Types":"Single-mode (long) vs multimode (short)","Rule":"Match transceiver, fiber, wavelength, connector","Safety":"Never look into fiber or ports (invisible IR laser)"},"bestFor":"Long links and noisy electrical spaces"},{"name":"Wi-Fi Radio","summary":"Shared wireless medium where devices take turns using airtime.","specs":{"2.4 GHz":"Longer range, crowded","5 / 6 GHz":"More channels, shorter range","Link rate":"Signalling rate, not actual throughput"},"bestFor":"Mobile devices where cabling is impractical"}]}
```
:::

**Safety:** Never look into a fiber end or transceiver port—infrared lasers can injure your eyes without looking bright. Cap unused ports.

::: {.vblock data-type="microcheck" data-id="l3-c4q"}
Which statements about Ethernet and Wi-Fi are true? Select all that apply.

- 1000BASE-T uses all four pairs, so one damaged pair can drop a link to 100 Mb/s
- A Wi-Fi client's displayed link rate equals its real file-transfer throughput
- Fiber optics, fiber type, wavelength, and connector must match

```json
{"type":"multi","answer":[0,2],"explanation":"1000BASE-T needs all four pairs, and fiber components must match. Wi-Fi's displayed rate is a signalling rate before airtime sharing and overhead."}
```
:::

## Power over Ethernet and connectors

**Standards-based PoE** negotiates before supplying power: **IEEE 802.3af** (~15 W), **802.3at** (~30 W), and **802.3bt** (60 W or 90 W at the switch, less after cable losses).

**Passive injectors** put a fixed voltage on the cable with no negotiation and can damage non-PoE gear. Likewise, a **USB-C** connector does not prove which data mode, display output, or power level a port supports.

**Takeaway:** Verify electrical and protocol compatibility on both ends before connecting power.

::: {.vblock data-type="microcheck" data-id="l3-c5q"}
Which kind of PoE negotiates safely before supplying power?

- Any passive 24 V injector
- IEEE 802.3af, 802.3at, and 802.3bt
- Any USB-C adapter

```json
{"answer":1,"explanation":"IEEE 802.3af, 802.3at, and 802.3bt negotiate before applying power so unsupported devices are not harmed."}
```
:::

## Reading Linux counters & isolating faults

Run `ip -br link` for interface names and state, `ip -s link` for receive/transmit error and drop counters, and `ethtool <iface>` for negotiated speed and duplex.

::: {.vblock data-type="fault-finder" data-id="l3-c6"}
On a Linux host, `ip -s link` shows receive errors climbing only during large transfers.

- Change DNS, MTU, and the cable all at once
- Swap one component (cable or switch port) and repeat the same transfer
- Ignore it because link state is UP

```json
{"symptom":"Link state is UP, but RX error counters rise during every large transfer.","faults":["Change DNS, MTU, and the cable all at once","Swap one component (cable or switch port) and repeat the same transfer","Ignore it because link state is UP"],"answer":1,"fix":"Test one variable at a time: swap a known-good cable first, then try another switch port. If the errors follow the cable, you found the fault."}
```
:::

## Lab: inventory your interfaces

**No hardware needed** beyond your own Linux practice host (or a sketch of your home setup).

1. Run `ip -br link` and `ip -s link`.
2. Match each interface to Ethernet, Wi-Fi, virtual, or loopback (`lo`).
3. Do not delete unknown interfaces. Note any nonzero error or drop counters.

::: {.vblock data-type="reveal" data-id="l3-c7a"}
**Check your result:** Your inventory should list interface name, medium, state, and role—including `lo` (127.0.0.1 / ::1). Nonzero drops are a clue to investigate, not proof of a broken cable by themselves.
```json
{"label":"Check your result","hideLabel":"Hide result"}
```
:::

## Common mistake → Quick fix

**Mistake:** Assuming "link up" means the network works, or changing cable, MTU, and DNS at the same time.

**Quick fix:** Treat "link up" as physical/link evidence only—still check addressing and the service path, and change one variable per test.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l3-c9"}
- `ip -br link` = interface state; `ip -s link` = RX/TX counters; `ethtool <iface>` = speed/duplex.
- **1000BASE-T** uses 4 pairs; **100BASE-TX** uses 2 pairs (up to 100 m channel on matching category).
- **Negotiated PoE:** IEEE 802.3af (~15 W), 802.3at (~30 W), 802.3bt (60/90 W). Passive injectors do not negotiate.
- **Fiber safety:** never look into fiber ends or transceivers (invisible infrared laser).
- **Loopback (`lo`):** `127.0.0.1` (IPv4) and `::1` (IPv6), never leaves the host.
:::
