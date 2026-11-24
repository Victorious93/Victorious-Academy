---
{
  "id": 1,
  "title": "What a network does",
  "level": 1,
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

## Learn

Explain a network without jargon. Distinguish a local connection from access to the internet. Identify the sender, receiver, link and shared rules in an everyday interaction.

## Start with a message

A network lets devices exchange information using agreed rules. Imagine two people sending labeled envelopes. Each person needs a way to write, an address and a delivery path. Computers need similar things, although their messages are electrical, optical or radio signals rather than paper. This analogy explains delivery; it does not mean every computer message is reliable or that every network has a central post office.

Your phone and a printer can communicate through a Wi-Fi access point without reaching the internet. That is a local area network, or LAN. The internet connects many independently operated networks. Wi-Fi describes a wireless local link; it is not a synonym for the internet. A phone may show a strong Wi-Fi signal while the access point has no working upstream connection.

A client requests a service, and a server provides one. These are roles. A laptop can request a web page and also serve a file to another laptop. A peer-to-peer application can use both roles. A network service depends on more than its connection: power, software, addresses, permissions and the return path all matter.

Networks carry many conversations at once. A video call, a software download and a thermostat reading have different needs. A download values eventual completeness. A call values timely delivery and becomes difficult to understand when delays vary. Learning networking means connecting these needs to the way the system behaves.

## The questions every network answers

However large it is, every network has to answer the same three questions. Who is the other party? That is addressing: each interface needs an identifier that others can use to name it. How does the message get there? That is forwarding and routing: some device must decide the next step toward the destination. What rules do the two ends follow? That is the protocol: an agreed format and sequence for the conversation, such as how to ask for a web page and how to answer.

Keep these three questions in mind through the whole course. Most faults come down to one of them going wrong: an address that is missing or wrong, a path that does not exist or does not return, or two ends that disagree about the rules.

## Local, wide and global

A local area network, or LAN, is a network under one administrator's control, usually confined to a home, office or building. A wide area network, or WAN, connects sites across distance, usually by renting capacity from a provider. The internet is the global collection of independently operated networks that agree to exchange traffic using the Internet Protocol. No single company owns it, and no single device is "the internet." When someone says their internet is down, they usually mean that the path from their LAN to the remote service they wanted has failed somewhere along the way.

## Delivery is best effort

The Internet Protocol, IP, delivers packets on a best-effort basis. A packet can be delayed, duplicated, reordered or discarded, and IP itself does not tell the sender. That sounds fragile, but it keeps the middle of the network simple and fast. When an application needs reliability, the endpoints supply it. TCP, specified in RFC 9293, numbers the bytes it sends, expects acknowledgements and retransmits what is missing. Other applications, such as a live voice call, may prefer to skip a late packet rather than wait for it. RFC 1122 collects the behavior the internet expects of hosts at each layer. Skim both documents now; they will make later lessons easier to follow.

## Worked example

A laptop can print but cannot load a website. The successful print job is evidence that at least one local path and one service work. It does not prove that the default gateway, DNS resolver or upstream internet path works. Write three separate hypotheses: the laptop cannot reach its gateway; it can reach the gateway but cannot resolve names; or it can resolve names but the web service path fails. Later lessons teach tests that distinguish them.

A second example follows one page load in words. In the common case you type a name into a browser. Your device first needs an address for that name, so it asks a resolver. It then opens a TCP connection to that address, which needs a working path out through the gateway and back again. Next it negotiates a secure channel with TLS, and only then does it send the HTTP request for the page. The server answers over the same connection. Every step can fail independently, and each failure looks different: a name that will not resolve, a connection that never opens, a certificate warning, or an error page from the server. Later lessons give you a test for each step.

## Practice

Draw your phone, access point, computer and one internet service. Label links separately from devices. Disconnect nothing yet. Mark which conversations could remain local. Write the difference between "connected to Wi-Fi" and "able to retrieve an authenticated HTTPS page." Explain the drawing to someone without using the word internet to describe every link.

Then write the three questions at the top of a fresh page and answer them for one device you own: how it is identified on the network (you do not need a numeric address yet), the next device its traffic passes through, and one protocol it uses. If you cannot answer one of them, write that down as the first thing to learn.

## Common mistake

Buying a faster internet plan does not fix a damaged local cable or a slow server. First identify which part of the path limits the task.

Saying that a website is "down" when only your path to it is failing. Ask a second person on a different network, or try a second route, before drawing a conclusion about the service itself.

## Habits to start now

Write the unit next to every number. Separate what you observed from what you think it means. Keep a short dated note of what you tried, because you will not remember it tomorrow. These three habits cost almost nothing and are the difference between guessing and investigating in every later lesson.

## Evidence to keep

A one-page diagram and three testable explanations for a connection problem. Reading: S01, S02.
