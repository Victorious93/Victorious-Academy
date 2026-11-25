---
{
  "id": 6,
  "title": "Troubleshooting method, tools and scenarios",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What comes immediately after testing a theory and confirming it?",
      "options": [
        "Document findings",
        "Reboot everything",
        "Establish a plan of action"
      ],
      "answer": 2,
      "explanation": "After confirming the cause, you plan the fix and its potential effects."
    },
    {
      "question": "What does a 169.254.x.x address usually indicate?",
      "options": [
        "The host could not reach a DHCP server",
        "A public IP",
        "A VPN"
      ],
      "answer": 0,
      "explanation": "APIPA addresses mean no lease was obtained."
    },
    {
      "question": "Which approach starts in the middle of the stack and moves up or down?",
      "options": [
        "Bottom-up",
        "Divide and conquer",
        "Top-down"
      ],
      "answer": 1,
      "explanation": "Testing a middle point halves the problem space."
    },
    {
      "question": "What tool maps a name to an address for diagnosis?",
      "options": [
        "crimper",
        "loopback plug",
        "nslookup or dig"
      ],
      "answer": 2,
      "explanation": "They query DNS directly."
    },
    {
      "question": "Which is a likely cause when hosts reach local devices but not other subnets?",
      "options": [
        "Wrong default gateway or missing route",
        "A bad monitor",
        "Too many DNS records"
      ],
      "answer": 0,
      "explanation": "Traffic off the local subnet depends on the gateway and routing."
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

## Practice

1. Write the seven steps from memory and attach a command to each where it fits.
2. For three symptoms in the lesson, state the first command you would run.
3. Practise the divide-and-conquer approach on your home network: where would you test first, and why?

## Common mistake

Jumping straight to replacing hardware. Most faults are configuration, and the method makes you prove it.
