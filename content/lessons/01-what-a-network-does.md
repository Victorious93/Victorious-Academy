---
{
  "id": 1,
  "title": "What a network does",
  "level": 1,
  "format": "cards",
  "hook": "Find out why your phone can say Wi-Fi is fine while websites won't load.",
  "evidence": "simulated",
  "visual": "01-learning-path",
  "references": [
    "S01",
    "S02"
  ],
  "quiz": [
    {
      "question": "Printing works but websites fail. What is established?",
      "options": [
        "One local service path works",
        "DNS must be broken",
        "The internet connection is healthy"
      ],
      "answer": 0,
      "explanation": "A successful print job demonstrates that particular local operation; it does not identify the upstream failure."
    },
    {
      "question": "What does Wi-Fi primarily describe?",
      "options": [
        "A public IP address",
        "A wireless local link",
        "The complete internet"
      ],
      "answer": 1,
      "explanation": "Wi-Fi supplies local wireless access and can work without an upstream internet connection."
    },
    {
      "question": "Can a laptop be both client and server?",
      "options": [
        "No, hardware fixes the role permanently",
        "Yes, the terms describe roles",
        "Only if it has two CPUs"
      ],
      "answer": 1,
      "explanation": "The same computer can request one service while providing another."
    },
    {
      "question": "Which statement about IP delivery is correct?",
      "options": [
        "IP guarantees ordered delivery of every packet",
        "IP is best effort; transport protocols or applications add reliability when needed",
        "IP retransmits lost packets automatically"
      ],
      "answer": 1,
      "explanation": "IP does not guarantee delivery, order or uniqueness. TCP, or the application itself, supplies acknowledgement and retransmission when they are required."
    },
    {
      "question": "What best describes the internet?",
      "options": [
        "One large LAN owned by a single provider",
        "Any device that is connected to Wi-Fi",
        "A collection of independently operated networks that exchange traffic using IP"
      ],
      "answer": 2,
      "explanation": "The internet is a network of networks. Many organizations run their own parts and agree to interconnect."
    },
    {
      "question": "A phone is on Wi-Fi but the access point has lost its upstream connection. Which task can still work?",
      "options": [
        "Sending a file to a printer on the same access point",
        "Loading a public website",
        "Reaching a public DNS resolver"
      ],
      "answer": 0,
      "explanation": "Traffic that stays on the local network does not need the upstream link. Anything that must leave the LAN will fail."
    }
  ]
}
---

## Your Wi-Fi is full. Why won't the page load?

**You'll find out** which part of the path broke: your local network, or the link out to the internet.

## Try it: break one link

Tap the **Upstream link** between the Wi-Fi AP and the Internet Router, then watch both path checks.

::: {.vblock data-type="topology" data-id="l1-c2" data-scenario="phone-printer-web"}
Phone, Wi-Fi access point, printer, internet router, and website.
Disconnect the link between the Wi-Fi access point and the internet router: printing stays reachable while the website is blocked.
:::

## What happened

Printing still works because your phone and printer talk through the local access point. That path never leaves your home.

Websites fail because their traffic must cross the upstream link to the internet router. Wi-Fi is only a wireless local link, not the whole internet.

**Takeaway:** "Connected to Wi-Fi" only proves the local link works.

::: {.vblock data-type="microcheck" data-id="l1-c3q"}
Your phone shows full Wi-Fi and can print, but websites fail. What is established?

- At least one local service path works
- The internet is down everywhere
- The printer is broken

```json
{"answer": 0, "explanation": "Full Wi-Fi and a working print job prove the local link works, not what failed upstream."}
```
:::

## What a network needs — and who plays what role

Every network conversation needs four pieces:

| Part | Everyday example |
|---|---|
| Sender | Your phone asking for a page |
| Receiver | The printer or web server |
| Link | Wi-Fi, an Ethernet cable, or mobile data |
| Shared rules | The format both ends agree to follow |

A **client** requests a service and a **server** provides one. Those are roles, not permanent hardware labels: the same laptop can request a web page and serve a file to another device.

**Takeaway:** Missing any one part breaks the conversation, and one device can act as both client and server.

## Three questions — and best-effort IP

Every network answers three questions: **who** is the other party (addressing), **how** does traffic get there (forwarding), and **what rules** do both sides follow (protocol).

The Internet Protocol (**IP**) delivers packets on a **best-effort** basis. IP can delay, reorder, duplicate, or drop packets without telling the sender. When you need reliability, transport protocols like **TCP** (RFC 9293) or the application add acknowledgements and retransmissions.

**Takeaway:** IP keeps forwarding simple; TCP or the app adds reliability when needed.

## LAN, WAN, and the internet

- **LAN:** a local network under one owner's control, like your home or office.
- **WAN:** links that join sites across distance.
- **Internet:** many independently operated networks that exchange traffic using IP.

::: {.vdiagram data-kind="stack"}
**Diagram: where your page request travels**

1. Your device: starts the request
2. LAN: your access point and home router
3. Provider network: forwards packets onward
4. Website's network: receives and answers
:::

**Takeaway:** "The internet is down" usually means your path to one service failed somewhere.

::: {.vblock data-type="microcheck" data-id="l1-c6q"}
Put these in order, starting from your phone.

```json
{"type": "order", "items": ["Your phone", "Home access point", "Provider network", "Website's network"], "explanation": "Traffic leaves your phone to the local access point, crosses the provider network, and reaches the website's network."}
```
:::

## Lab: map your own network

**No hardware needed.** Use the diagram above or a sheet of paper.

1. List your phone, Wi-Fi access point, one computer, and one website.
2. Draw links separately from devices.
3. Mark which conversations can stay local without the upstream link.
4. Write one sentence separating "connected to Wi-Fi" from "can open a secure website."

::: {.vblock data-type="reveal" data-id="l1-c7a"}
**Check your result:** Phone-to-printer or phone-to-laptop traffic can stay local on the LAN. Opening a website needs the local link plus a working upstream path, name lookup, and server response.
```json
{"label": "Check your result", "hideLabel": "Hide result"}
```
:::

## Common mistake → Quick fix

**Mistake:** Buying a faster internet plan to fix a slow local Wi-Fi link or a slow remote server.

**Quick fix:** Test which segment of the path is failing before changing hardware or plans. Separate what you observed from what you assume.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l1-c9"}
- A network needs a **sender, receiver, link, and shared rules**.
- **Client** and **server** are roles; one laptop can be both.
- **Wi-Fi** is a wireless local link (LAN), not the internet.
- **IP** is best-effort; **TCP** or the app adds reliability.
- Ask three questions when debugging: **name, path, or rules?**
:::
