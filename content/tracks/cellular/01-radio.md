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
    },
    {
      "question": "A scan lists n41 as a neighbor. What does this prove?",
      "options": [
        "The phone is using SA",
        "The phone detected n41",
        "The phone has two active radios"
      ],
      "answer": 1,
      "explanation": "Neighbor measurements alone cannot establish a serving connection."
    },
    {
      "question": "What should you match before combining two diagnostic screenshots?",
      "options": [
        "The screen brightness",
        "The number of installed apps",
        "The subscription and time"
      ],
      "answer": 2,
      "explanation": "Separate subscriptions can have different network states."
    }
  ]
}
---

## In plain words

When the screen says 5G, ask two questions. What is the phone connected to right now? What would it be allowed to use if a download started? The answers can change within seconds even while you sit still. A network can release an extra radio connection when traffic stops.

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

## Going deeper

### Read the role before the band

Compare two simulated reports that both mention n41. The first says “LTE primary, NR secondary active, n41.” The second says “NR serving cell, n41, registered on 5G core, standalone.” You can hear the same kind of radio signal in both cases. The role of that radio in the connection has changed.

Now remove the registration details from the second report. Imagine all you have left is “n41 visible.” A visible neighboring cell can appear in a scan even though the phone is using a different cell. You need evidence that the phone is actually using that cell before you can classify the connection.

On a dual SIM phone, check which subscription the report describes. A screenshot of one SIM's voice service and a screenshot of the other SIM's data service can look like a single mixed connection. Match the subscription and the time first. Keep private SIM identifiers out of shared notes.

::: {.vblock data-type="cellular" data-id="radio-mode"}
Compare the simulated reports. An LTE anchor with active NR indicates NSA. Registration through NR on a 5G core indicates SA. A badge alone leaves the answer open.
:::

## Common mistake

Calling SA the faster setting skips the measurements that matter. A busy SA cell can deliver less data than an NSA connection with plenty of free capacity. Compare actual performance at the same place and time before drawing conclusions.

**Reference for later reading** — Android Open Source Project, 5G non-standalone (NSA), and Android TelephonyManager, NETWORK_TYPE_NR.
