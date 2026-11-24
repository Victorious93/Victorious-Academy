---
{
  "id": 44,
  "title": "Nmap inventory and service verification",
  "level": 8,
  "visual": null,
  "references": [
    "S88",
    "S89",
    "S90"
  ],
  "quiz": [
    {
      "question": "What does filtered mean in a port scan?",
      "options": [
        "The port is permanently closed everywhere",
        "The probe did not establish open or closed under that viewpoint",
        "The service is definitely vulnerable"
      ],
      "answer": 1,
      "explanation": "Filtering and missing responses can prevent stronger classification."
    },
    {
      "question": "Does a service banner establish exploitability?",
      "options": [
        "Only on port 8080",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "A banner is evidence requiring further validation, not proof of impact."
    },
    {
      "question": "Why compare the scan with server-side socket state?",
      "options": [
        "To correlate network observation with the actual listener",
        "To prove every firewall permits access",
        "To skip all routing checks forever"
      ],
      "answer": 0,
      "explanation": "Independent viewpoints help explain an observed result."
    }
  ]
}
---

## Learn

Run a small targeted scan. Interpret open, closed and filtered as observations from a viewpoint. Avoid converting a guessed service label into a confirmed vulnerability.

## Ask one bounded question

Nmap can discover hosts, probe ports and help identify services. Its options vary in impact and required privileges. Begin with one owned address and a short port list. Use the target server in the isolated namespace lab or a deliberately configured practice VM, not a random device on your normal LAN.

An open TCP port indicates that a listener accepted the relevant probe behavior. Closed commonly means the target responded in a way consistent with no accepting listener. Filtered means the probe did not establish enough evidence to classify it as open or closed, often because of filtering or missing responses. These are viewpoint-dependent observations, not permanent intrinsic labels attached to a port.

Service names based only on port numbers are conventions. Version probing supplies additional evidence but can still be incomplete or wrong. A discovered banner is not proof that an exploitable vulnerability exists. Verify configuration, version provenance, reachability and actual impact before writing a finding.

## Worked procedure

After starting the namespace lab's HTTP service, run the scanner inside the client namespace:

```bash
sudo ip netns exec vn-client nmap -sT -sV \
  -p 8080,8081 --reason -oN /tmp/vn-nmap.txt 10.20.0.10
```

8080 is the known practice service. 8081 is intentionally unused for comparison. `-sT` uses the operating system's connect mechanism. Version detection sends application probes. The output file is created inside the VM's shared filesystem even though the network context is the client namespace. Inspect it before copying it into a report.

## Practice

Record a baseline scan, stop the practice service and repeat the same scan. Restore it and repeat. Correlate the result with `ss -lnt` on the server and a bounded capture. Explain why scanning a different source path could produce a different result.

## Common mistake

An aggressive scan template enables several behaviors at once and can obscure which question is being answered. Select explicit options for the experiment and inspect the relevant tool help.

## Evidence to keep

An exact command, target scope and interpretation supported by a server-side observation. Reading: S88, S89, S90.
