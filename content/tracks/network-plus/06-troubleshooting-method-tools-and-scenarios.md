---
{
  "id": 6,
  "title": "Troubleshooting method, tools and scenarios",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What comes immediately after testing a theory and confirming it?",
      "options": [
        "Establish a plan of action",
        "Document findings",
        "Reboot everything"
      ],
      "answer": 0,
      "explanation": "After confirming the cause, you plan the fix and its potential effects."
    },
    {
      "question": "What does a 169.254.x.x address usually indicate?",
      "options": [
        "A public IP",
        "The host could not reach a DHCP server",
        "A VPN"
      ],
      "answer": 1,
      "explanation": "APIPA addresses mean no lease was obtained."
    },
    {
      "question": "Which approach starts in the middle of the stack and moves up or down?",
      "options": [
        "Bottom-up",
        "Top-down",
        "Divide and conquer"
      ],
      "answer": 2,
      "explanation": "Testing a middle point halves the problem space."
    },
    {
      "question": "What tool maps a name to an address for diagnosis?",
      "options": [
        "nslookup or dig",
        "crimper",
        "loopback plug"
      ],
      "answer": 0,
      "explanation": "They query DNS directly."
    },
    {
      "question": "Which is a likely cause when hosts reach local devices but not other subnets?",
      "options": [
        "A bad monitor",
        "Wrong default gateway or missing route",
        "Too many DNS records"
      ],
      "answer": 1,
      "explanation": "Traffic off the local subnet depends on the gateway and routing."
    },
    {
      "question": "A traceroute shows asterisks at one hop but later hops respond. What is likely?",
      "options": [
        "The whole path is down",
        "DNS has failed",
        "That router simply does not reply to probes"
      ],
      "answer": 2,
      "explanation": "Many routers deprioritise or block probe replies while still forwarding traffic."
    },
    {
      "question": "Which fault describes signal strength weakening over distance?",
      "options": [
        "Attenuation",
        "Crosstalk",
        "Split pair"
      ],
      "answer": 0,
      "explanation": "Attenuation is loss of signal strength along a cable."
    }
  ]
}
---

## In plain words

Troubleshooting is detective work with a notebook. You gather the facts, form one theory, test it, fix it, confirm it and write it down so the next detective does not start from zero.

## Learn

The Network+ troubleshooting method is a seven-step loop, and the exam will ask for the **next step** in a scenario:

1. **Identify the problem:** gather information, duplicate it, question users, identify symptoms, determine what changed, approach multiple problems individually.
2. **Establish a theory of probable cause:** question the obvious; consider multiple approaches (top-to-bottom, bottom-to-top, divide and conquer).
3. **Test the theory** to determine the cause. If it fails, form a new theory or escalate.
4. **Establish a plan of action** and identify potential effects.
5. **Implement the solution** or escalate.
6. **Verify full system functionality** and implement preventive measures.
7. **Document findings, actions, outcomes and lessons learned.**

Tools by layer: **cable tester** and **tone generator** (layer 1), `arp -a` and the switch's MAC table (layer 2), `ping`, `traceroute` / `tracert` and `ip route` (layer 3), `nmap`, `netstat` / `ss` (layer 4), `nslookup` and `dig` (DNS), `curl` (layer 7), and a protocol analyser like Wireshark for any layer. The bottom-up approach starts at layer 1 and moves up; top-down starts at the application. **Divide and conquer** starts in the middle (for example, can you ping the gateway?) and moves toward the fault.

**Symptoms to causes.** No link light: cable, port or NIC. 169.254.x.x address: DHCP unreachable. Ping works to IP but not name: DNS. Slow throughput on one link: duplex mismatch, interference or a congested uplink. Intermittent drops on Wi-Fi: interference or poor coverage. Can reach local hosts but not other subnets: wrong default gateway or missing route.

## Worked example

"A new printer cannot be reached from the office PCs." Identify: same VLAN? Check the printer's IP configuration. Theory: wrong subnet mask. Test: compare with a working device. Plan: correct the mask. Implement: change it. Verify: print from three PCs. Document: record the fixed setting and add the IP to the address plan. See [symptom to explanation](#lesson/24) for more cases.

## Going deeper: reading symptoms like a specialist

**Cabling faults** have names: **attenuation** (signal weakens with distance), **crosstalk** (interference between pairs), **EMI** (interference from motors, lights or power cables), an **open** (broken wire), a **short**, **split pairs**, and **TX/RX reversed**. A cable tester or certifier identifies most of these. Symptoms of **duplex mismatch** include late collisions, CRC errors and poor throughput on an otherwise connected link.

In **traceroute**, a row of asterisks means that hop did not answer probes, which is often just a router configured not to reply; judge by whether later hops respond. A sudden jump in latency at one hop and beyond points at that link. On Wi-Fi, intermittent drops suggest interference from neighbouring networks, microwaves or Bluetooth, signal that is too weak (low RSSI), or a client that will not roam. A site survey and a spectrum analyser show the real picture.

Command quick reference: Windows `ipconfig /all`, `ping`, `tracert`, `nslookup`, `netstat -ano`, `arp -a`; Linux `ip addr`, `ping`, `traceroute`, `dig`, `ss -tulpn`, `ip neigh`. Always state what the result **proves**: a successful ping to the gateway proves link and addressing work; it does not prove DNS or the application.

## Practice

1. Write the seven steps from memory and attach a command to each where it fits.
2. For three symptoms in the lesson, state the first command you would run.
3. Practise the divide-and-conquer approach on your home network: where would you test first, and why?

## Common mistake

Jumping straight to replacing hardware. Most faults are configuration, and the method makes you prove it.
