---
{
  "id": 1,
  "title": "Read a phone display • LTE, NR, NSA and SA",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does NR identify?",
      "options": [
        "A signal strength unit",
        "The 5G radio technology",
        "A carrier name"
      ],
      "answer": 1,
      "explanation": "NR stands for New Radio."
    },
    {
      "question": "Which connection anchors typical EN-DC?",
      "options": [
        "LTE",
        "Wi-Fi",
        "Bluetooth"
      ],
      "answer": 0,
      "explanation": "LTE carries the primary control connection."
    },
    {
      "question": "What can SA do independently of LTE?",
      "options": [
        "Guarantee maximum speed",
        "Work without radio coverage",
        "Register over NR with a 5G core"
      ],
      "answer": 2,
      "explanation": "SA removes the LTE anchor requirement."
    },
    {
      "question": "What does a 5G badge alone establish?",
      "options": [
        "An active NR data transfer",
        "SA registration",
        "Android chose a 5G indicator"
      ],
      "answer": 2,
      "explanation": "Carrier display rules can indicate availability."
    },
    {
      "question": "Why might Android report LTE during an NR download?",
      "options": [
        "The SIM is necessarily broken",
        "The phone is using NSA",
        "The tower lacks NR"
      ],
      "answer": 1,
      "explanation": "The LTE anchor can remain the reported data type."
    }
  ]
}
---

## Learn

Your phone shows **5G** at the top of the screen. A diagnostic app says **LTE**. Before deciding which one is right, ask what each display measures.

**LTE** is the radio technology commonly called 4G. **NR** stands for New Radio, the radio technology used for 5G. The phone talks to a nearby radio site. Behind that site, the carrier runs a core network that handles tasks like authenticating your subscription and routing your data.

### Two ways to connect

With common **non-standalone (NSA)** service, the phone keeps an LTE connection in charge of control signaling. This is the anchor. The network can add an NR connection for data. Both radios can work at once using a 4G core. This arrangement is called EN-DC, short for E-UTRA and NR dual connectivity.

With **standalone (SA)** service, the phone can register through NR on a 5G core without an LTE anchor. A phone using SA can still move to LTE when coverage changes or a voice call requires it.

## Practice

Read this fictional log one line at a time. Decide when you first have evidence of an active NR connection.

1. At noon the phone shows a 5G badge. Android reports LTE as the data network type.
2. A download starts. The modem reports LTE B66 as primary and NR n41 as an active secondary connection.
3. The download ends. The modem releases the secondary connection. The badge stays visible.

Line two gives the evidence. The badge can remain because the carrier allows Android to indicate 5G availability. Android can report LTE as the underlying network type throughout NSA operation. The two screens answer different questions.

## Common mistake

Calling SA the faster setting skips the measurements that matter. A busy SA cell can deliver less data than an NSA connection with plenty of free capacity. Compare actual performance at the same place and time before drawing conclusions.

**Reference for later reading** — Android Open Source Project, 5G non-standalone (NSA), and Android TelephonyManager, NETWORK_TYPE_NR.
