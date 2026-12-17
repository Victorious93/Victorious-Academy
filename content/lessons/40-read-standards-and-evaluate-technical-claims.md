---
{
  "id": 40,
  "title": "Read standards and evaluate technical claims",
  "level": 7,
  "visual": null,
  "references": [
    "S08",
    "S22",
    "S82",
    "S320",
    "S321",
    "S322",
    "S315",
    "S316",
    "S04",
    "S311"
  ],
  "quiz": [
    {
      "question": "What should you check before applying an old hardware tutorial?",
      "options": [
        "Model, firmware and current matching documentation",
        "Only the enclosure color",
        "Only video popularity"
      ],
      "answer": 0,
      "explanation": "Generation differences can invalidate commands, images and recovery steps."
    },
    {
      "question": "Are all RFCs internet standards?",
      "options": [
        "Only those with four digits",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "RFCs have different streams, categories and status relationships."
    },
    {
      "question": "What makes an experiment informative?",
      "options": [
        "It reports only the desired outcome",
        "It changes everything at once",
        "It can distinguish or challenge an explanation"
      ],
      "answer": 2,
      "explanation": "Evidence should be able to contradict the initial hypothesis."
    },
    {
      "question": "Which RFC categories are not Internet Standards in any sense, according to RFC 2026?",
      "options": [
        "Proposed Standard and Internet Standard",
        "Experimental and Informational",
        "Best Current Practice only"
      ],
      "answer": 1,
      "explanation": "RFC 2026 says this of Experimental and Informational documents (reference S320)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "After RFC 6410, how many maturity levels does the standards track have?",
      "answer": [
        "2"
      ],
      "explanation": "Proposed Standard and Internet Standard (reference S321)."
    },
    {
      "type": "multi",
      "question": "Which are RFC streams?",
      "options": [
        "IETF",
        "IRTF",
        "Independent",
        "Vendor"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "The fourth stream is the IAB (reference S322)."
    },
    {
      "question": "In the lab, one stream got 3.79 Mbit/s and four streams 3.58 Mbit/s through a 4 Mbit/s shaper. What does that show?",
      "options": [
        "Parallel streams always slow transfers",
        "iperf3 cannot measure four streams",
        "When all streams share one bottleneck, adding streams does not multiply throughput"
      ],
      "answer": 2,
      "explanation": "The shared 4 Mbit/s limit capped the total."
    },
    {
      "question": "Why did the lab also run one stream with the shaping removed?",
      "options": [
        "To show the limit came from the shaper, not from iperf3 or the namespaces",
        "To warm up the link",
        "To test IPv6"
      ],
      "answer": 0,
      "explanation": "15.4 Gbit/s without shaping rules out the tools as the limit."
    },
    {
      "question": "An older book calls a protocol \"only a draft standard\". What should you do?",
      "options": [
        "Avoid the protocol",
        "Check its current status; Draft Standard is no longer used for new documents",
        "Assume it is Historic"
      ],
      "answer": 1,
      "explanation": "RFC 6410 removed the Draft Standard level (reference S321)."
    }
  ]
}
---

## Learn

Use primary sources. Check document status and version. Design an experiment that can disprove an appealing explanation.

## Learn beyond a command recipe

Technical claims differ in strength. A protocol specification describes intended behavior; a vendor manual describes an implementation; a release note describes changes; a measurement describes one observed environment. Match the claim to its evidence. A diagram copied across blogs is not several independent confirmations.

RFCs have categories and status relationships. Some are standards-track, some informational, some experimental and some historic. Newer documents can update or obsolete earlier ones. Check the RFC information page and errata for the specific question. An old foundational document can remain relevant while later documents refine parts of it.

Vendor defaults change across firmware and hardware generations. Record the product revision and installed version in every hardware lab. A menu path from a TETRA tutorial should not be assumed to exist on a Pineapple Pager. Product catalog presence does not prove current stock or future support.

Use experiments to test the exact claim. If someone says a two-link bundle doubles every transfer, compare a single flow with several concurrent flows. State hardware, configuration and workload. A result from one setup can reject a universal claim, but it may not predict every other implementation.

## Which kind of RFC is this?

Every RFC belongs to a stream, which says who approved it: the IETF, the IAB, the IRTF or the Independent stream. Each also has a category: Standards Track, Best Current Practice, Experimental, Informational or Historic (reference S322). The header shows both, along with "Updates" and "Obsoletes" lines that link it to earlier and later documents. RFC 2026 says plainly that Experimental and Informational documents "are not Internet Standards in any sense" (reference S320).

RFC 2026 described three maturity levels on the standards track: Proposed Standard, Draft Standard and Internet Standard. RFC 6410 reduced them to two, Proposed Standard and Internet Standard, and stopped using Draft Standard for new documents (reference S321). So when an older book says a protocol is "only a draft standard", check the current status before you treat that as a weakness. Many protocols in daily use are Proposed Standards.

A short checklist for any RFC you rely on:

- **Status:** its category and stream, from the RFC information page (reference S82).
- **Relations:** whether a later RFC updates or obsoletes it.
- **Errata:** whether a verified erratum changes the part you need.
- **Keywords:** MUST, SHOULD and MAY in capitals carry RFC 2119 meanings (references S315, S316).

## Design an experiment that could prove you wrong

Write the claim down exactly, then write what you would expect to see if it were false. Change one thing at a time, keep everything else fixed and record the setup: hardware, software versions, configuration and workload. Run the test more than once, because one run can be noise. Then report what the result covers and what it does not. A measurement on one bottleneck in a lab can disprove "parallel streams always multiply throughput", but it does not prove that parallel streams never help anywhere.

## Worked example

A guide says IPv6 "has no need for ICMP." The IPv6 and Neighbor Discovery specifications show essential control functions, and a controlled lab can demonstrate the effect of blocking them. The corrected explanation is specific: different ICMPv6 message types have different purposes, and policy must permit required control behavior.

Check the documents' own status as part of that correction. RFC 8200 and RFC 4861 are both on the standards track, and RFC 8200 obsoletes RFC 2460, so a guide that cites only RFC 2460 is working from the replaced IPv6 specification.


## Lab: test the claim that parallel streams multiply throughput

The claim is "four parallel streams carry four times as much as one". It is true in some situations and false in others, and this experiment shows one where it is false. Run this as root in the disposable VM from the `labkit` directory. It shapes the router's server-side link to 4 Mbit/s with HTB, then measures one stream and four streams with iperf3 (references S04, S311):

```sh
python3 labs/netlab.py up
ip netns exec vn-router tc qdisc add dev lan1 root handle 1: htb default 10
ip netns exec vn-router tc class add dev lan1 parent 1: classid 1:10 htb rate 4mbit
ip netns exec vn-server iperf3 -s -D -B 10.20.0.10
sleep 1
for streams in 1 4; do
  ip netns exec vn-client iperf3 -c 10.20.0.10 -t 6 -P $streams -J > /tmp/vn-p$streams.json
  sleep 1
  python3 -c "import json,sys; e=json.load(open(sys.argv[1]))['end']['sum_received']; print(sys.argv[2], 'stream(s):', round(e['bits_per_second']/1e6, 2), 'Mbit/s received')" /tmp/vn-p$streams.json $streams
done
ip netns exec vn-router tc qdisc del dev lan1 root
sleep 1
ip netns exec vn-client iperf3 -c 10.20.0.10 -t 3 -J > /tmp/vn-free.json
python3 -c "import json; e=json.load(open('/tmp/vn-free.json'))['end']['sum_received']; print('no shaping, 1 stream:', round(e['bits_per_second']/1e9, 1), 'Gbit/s received')"
pkill -f "iperf3 -s -D -B 10.20.0.10"
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology with iperf3 3.16, one stream received 3.79 Mbit/s and four streams received 3.58 Mbit/s in total. An earlier run gave 3.78 and 3.52. Four streams did not multiply anything, because all four shared the same 4 Mbit/s bottleneck, and their total was slightly lower. With the shaping removed, one stream received 15.4 Gbit/s, which shows the 4 Mbit/s limit came from the shaper and not from iperf3 or the namespaces. The experiment rejects the universal claim. It does not test a path where one stream is held back by its own window or by per-flow limits, which is where parallel streams can help.

## Practice

Choose one claim from the course and trace it to a primary reference. Note its section, status, version and any relevant limitation. Then write a short experiment that could produce evidence against your initial understanding. The bibliography is a starting point, not an invitation to trust a link without reading it.

For the RFC behind your chosen claim, write down its stream, category, every RFC that updates or obsoletes it, and whether any verified erratum touches the section you used.


## Common mistake

"Latest" is not a stable version identifier. Keep the actual version or document date when compatibility matters.

## Evidence to keep

A claim-evidence-experiment record. Reading: S82, S08, S22. Further reading: S320, S321, S322.
