---
{
  "id": 6,
  "title": "A Pi in the security lab: sensors, isolation and capture",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why reflash the card of a vulnerable training target after use?",
      "options": [
        "It restores a known clean state",
        "It speeds up Wi-Fi",
        "It increases RAM"
      ],
      "answer": 0,
      "explanation": "Reimaging is the hardware equivalent of restoring a snapshot."
    },
    {
      "question": "What does a mirror port allow?",
      "options": [
        "Faster uploads",
        "A sensor to see copies of other ports' traffic",
        "Wireless charging"
      ],
      "answer": 1,
      "explanation": "Port mirroring copies traffic to a monitoring port."
    },
    {
      "question": "Where should captures only be taken?",
      "options": [
        "Anywhere reachable",
        "Only at night",
        "On networks you own or are authorised to monitor"
      ],
      "answer": 2,
      "explanation": "Monitoring needs permission, and captures can contain secrets."
    },
    {
      "question": "Why keep a lab Pi on its own segment?",
      "options": [
        "To limit the effect of insecure or noisy testing",
        "To save electricity",
        "It is required by Linux"
      ],
      "answer": 0,
      "explanation": "Isolation protects your regular devices."
    },
    {
      "question": "What is a risk of forgetting a lab Pi on your network?",
      "options": [
        "It cools the room",
        "It becomes an unpatched weak point",
        "Nothing"
      ],
      "answer": 1,
      "explanation": "Neglected devices accumulate vulnerabilities."
    },
    {
      "question": "Does a security distribution make unauthorised testing acceptable?",
      "options": [
        "Yes, always",
        "Only on ARM",
        "No, authorisation is still required"
      ],
      "answer": 2,
      "explanation": "The legal rule does not depend on the operating system."
    }
  ]
}
---

## In plain words

A lab Pi is a practice dummy for security work. You keep it in its own padded room, put it back to factory state afterwards and only ever test things you own.

## Learn

A Pi is a cheap, disposable lab node, which makes it perfect for security learning on **networks and devices you own**. Three roles are especially useful.

**An isolated target.** Run a deliberately vulnerable service (a training web app, an old-style service) on a Pi that sits on its own lab switch or VLAN, away from your normal devices. When you have finished, reflash the card and the target is clean. This is the physical-hardware version of a VM snapshot.

**A network sensor.** With a managed switch that supports **port mirroring**, a Pi on the mirror port can capture traffic for your lab VLAN with `tcpdump` and analyse it later. Without a mirror, you only see traffic to and from the Pi itself, which is still valuable for learning. Capture only on networks you own or are authorised to monitor, and protect captures because they can contain secrets ([capture without guesswork](#lesson/23)).

**A portable tool box.** Security-focused distributions publish ARM images, including Kali for several Pi models, so you can carry a small assessment workstation for authorised work. Treat it like any tool bearing your credentials: encrypt the card or at least the sensitive data, keep it patched, and never leave it plugged into a network you do not control. The [Kali track](#track/kali/1) explains the rules that govern its use.

Monitor the Pi itself as a defender would: unexpected listeners, failed logins in `journalctl -u ssh`, and file changes. A Pi you forget about becomes the weakest device on your network.

## Worked example

Build a lab segment: a small switch, a target Pi running a training app, a capture Pi on a mirror port, and your laptop. Write the scope note (what you own, what is allowed), capture 60 seconds of traffic while you request the target's web page, and identify the HTTP request in the capture. Reflash the target and record the restoration.

## Going deeper: a lab notebook for hardware experiments

Security labs on hardware benefit from a structured record. For each experiment write the **question**, the **setup** (devices, addresses, firmware and OS versions), the **expected result**, the **actual result**, and the **clean-up** you performed. Attach captures with a clear file name (`2026-03-02-lab-http-60s.pcap`) and note any sensitive content they contain. This turns scattered tinkering into evidence you can reproduce and explain, which is exactly what a professional report requires. It also protects you: dated notes showing that you tested only systems you own are good practice and good evidence of intent.

## Practice

1. Draw the lab segment and mark which devices see which traffic.
2. Write the scope note and the clean-up checklist.
3. Explain what you would and would not learn from a capture taken without a mirror port.

## Common mistake

Plugging lab devices into your main home network "just for a moment". Keep the segment isolated.
