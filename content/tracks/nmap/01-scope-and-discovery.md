---
{
  "id": 1,
  "title": "Define an inventory scope and discover hosts",
  "tier": "Beginner",
  "references": [
    "S160",
    "S88"
  ],
  "quiz": [
    {
      "question": "Which command previews the approved address without discovery probes?",
      "options": [
        "nmap -n -sn 127.0.0.1",
        "nmap -n -sL 127.0.0.1",
        "nmap -sT -p 18080 127.0.0.1"
      ],
      "answer": 1,
      "explanation": "The list scan previews targets and -n suppresses reverse DNS."
    },
    {
      "question": "What does -sn skip?",
      "options": [
        "The target list",
        "Host discovery",
        "A port scan"
      ],
      "answer": 2,
      "explanation": "This mode performs discovery without a port scan."
    },
    {
      "question": "What keeps two observations comparable?",
      "options": [
        "The same source interface and target scope",
        "The same filename only",
        "The same display font"
      ],
      "answer": 0,
      "explanation": "The path and scope affect what appears."
    },
    {
      "question": "What should you do with an unexpected address in a preview?",
      "options": [
        "Run the discovery anyway",
        "Correct the input and preview again",
        "Treat the preview as approval"
      ],
      "answer": 1,
      "explanation": "The written scope determines what may be measured."
    },
    {
      "question": "Why record an asset identifier as well as an address?",
      "options": [
        "An ID always determines port state",
        "DNS requires asset numbers",
        "Addresses can change ownership over time"
      ],
      "answer": 2,
      "explanation": "A lease can assign the same IP to a different machine."
    },
    {
      "question": "How should you describe a host with no reply?",
      "options": [
        "Unobserved from the measured source",
        "Confirmed absent permanently",
        "An approved new host"
      ],
      "answer": 0,
      "explanation": "Missing replies leave device state uncertain."
    },
    {
      "question": "Which record can corroborate a host's assignment?",
      "options": [
        "The terminal theme",
        "The owner's inventory or current lease",
        "An unrelated website"
      ],
      "answer": 1,
      "explanation": "Independent owner evidence can identify the expected device."
    }
  ]
}
---

## In plain words

A device inventory is a list of observations. You decide which machines belong in the list, where the observations will come from, and how to confirm them.

## Learn

Start with equipment you own or have written permission to inventory. Record the exact addresses, the scan source, the allowed activity, and the time window. An address may be temporary. DHCP can give the same address to a different machine later, and a device can move from one network to another. Keep the owner's asset identifier alongside the address and observation time.

Nmap's list scan preview uses `-sL`. Add `-n` to suppress reverse DNS lookups. In this combination you can confirm the target list without probing its hosts. Host discovery mode uses `-sn` to look for up hosts and skips a port scan. The resulting record contains observations from the scanner's particular network position. When a host fails to answer, review the owner inventory, path, and permitted checks before drawing conclusions about its status.

## Going deeper

Define the observation point as a source machine and interface. Loopback concerns traffic on the same system. A host-only virtual network involves other VM interfaces. A routed office path may include firewalls and other controls. These choices explain why the same service can appear differently from different locations. Keep the observation point stable when comparing results over time. If it needs to change, document that as a variable.

Treat an inventory as both a scope and a result. The scope tells you which hosts you expected to measure. The result tells you which hosts appeared at that time. A lease or an owner's console can supply independent evidence. When a preview displays an extra address, correct the input and preview it again before sending probes. For a workplace report use UTC or a clearly labeled timezone so another operator can align the scan with lease or change records.

## Worked example

Your approved target list is a single IPv4 loopback address, `127.0.0.1`, on the Linux machine you control. The preview shows that address. A later discovery result reports the host up. Those records are consistent with observing the local machine. The scope remains one address, and a different interface would need its own authorization and description.

## Practice

1. Record your machine's asset label, the sole target `127.0.0.1`, and the current time.
2. Run `nmap -n -sL 127.0.0.1` and check the listed target against your scope.
3. Run `nmap -n -sn 127.0.0.1` and document what the additional mode measured.
4. Imagine that a future approved asset does not answer. Write down the first owner record you would review and which observation would resolve the question.
5. Create a one-row inventory worksheet with a scope reference, the source, the address, the time, and the result. Add a distinct field for unobserved items and for work the owner still needs to verify. Compare it with a partner's worksheet and check whether both records identify the same measurement point.

## Common mistake

Removing a silent host from the asset list. Keep the missing observation visible and use an independent source to confirm the machine's state.

## References

- [Nmap host discovery](https://nmap.org/book/man-host-discovery.html)
- [Nmap port state definitions](https://nmap.org/book/man-port-scanning-basics.html)
