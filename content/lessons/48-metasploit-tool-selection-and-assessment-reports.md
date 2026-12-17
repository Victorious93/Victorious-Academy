---
{
  "id": 48,
  "title": "Metasploit tool selection and assessment reports",
  "level": 8,
  "visual": null,
  "references": [
    "S88",
    "S92",
    "S96",
    "S333",
    "S328"
  ],
  "quiz": [
    {
      "question": "What should you read before a framework module runs?",
      "options": [
        "Description, options, references and effects",
        "Only its name",
        "Only its popularity"
      ],
      "answer": 0,
      "explanation": "Module behavior and scope need inspection before active requests."
    },
    {
      "question": "Is a module check universally passive and available?",
      "options": [
        "Only for HTTP",
        "No",
        "Yes"
      ],
      "answer": 1,
      "explanation": "Some checks are active and some modules do not implement one."
    },
    {
      "question": "What makes an assessment finding reviewable?",
      "options": [
        "Only a dramatic screenshot",
        "Evidence, scope, impact, limitations and remediation",
        "Only a vulnerability label"
      ],
      "answer": 1,
      "explanation": "A claim needs specific support and a practical corrective action."
    },
    {
      "question": "Which Metasploit module type gathers information without exploiting anything?",
      "options": [
        "Exploit",
        "Auxiliary",
        "Payload"
      ],
      "answer": 1,
      "explanation": "Reference S333."
    },
    {
      "question": "Which console command lists the settings a module needs?",
      "options": [
        "show options",
        "run",
        "exploit"
      ],
      "answer": 0,
      "explanation": "options does the same (reference S333)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What exit status did sha256sum -c return after one evidence file was edited?",
      "answer": [
        "1"
      ],
      "explanation": "It reported FAILED for 10-ports.txt only."
    },
    {
      "question": "An earlier run sealed an empty 20-health.txt with no complaint. What does that show?",
      "options": [
        "sha256sum is broken",
        "The manifest was written too late",
        "A hash proves a file is unchanged, not that it holds the right content"
      ],
      "answer": 2,
      "explanation": "Check the content before you hash it."
    },
    {
      "question": "Port 8443 was filtered from the client. How should the report treat it?",
      "options": [
        "As an observation that the router rule works, not a finding",
        "As a critical vulnerability",
        "It should be left out of the evidence"
      ],
      "answer": 0,
      "explanation": "A filtered port is not a weakness."
    },
    {
      "type": "multi",
      "question": "Which parts does each finding need?",
      "options": [
        "Scope and time",
        "Evidence files with their hashes",
        "A fix and a way to retest",
        "The tester's opinion of the vendor"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Observation, impact and limits belong in it too."
    }
  ]
}
---

## Learn

Read module information before execution. Distinguish discovery, validation and exploitation. Produce a finding with evidence, impact and remediation.

## A framework is not a result

Metasploit organizes modules for assessment workflows. Module types and behavior differ: some gather information, some exploit a vulnerability and some support other tasks. A module name or a matching version string does not prove a target is vulnerable. Read the module's description, options, references and documented effects.

Use only deliberately owned practice targets on an isolated network. For this lesson, module discovery and documentation inspection are sufficient. A `check` function, where available, can still make active requests and should not be assumed harmless or universally supported. No framework operation substitutes for a scope and recovery plan.

## Worked inspection

In the Kali VM, open the framework console and inspect its help:

```text
msfconsole -q
help
search type:auxiliary name:http
```

Select a result only to read its `info` and `show options`, then exit without running it. The exact module inventory depends on the installed release, so this book does not invent a module path that must exist forever. Record the module you actually inspected and explain what traffic it would generate and what target information it needs.

The broader toolkit includes `dig` for DNS, `ss` for sockets, `curl` for application requests, `openssl` for cryptographic inspection, Nmap for bounded inventory, tcpdump/TShark/Wireshark for packet evidence, Scapy for packet models, Burp for web transactions, and specialized radio or offline-auditing tools when the experiment requires them. Choose by question rather than running everything.

## Read a module before you run it

The Metasploit documentation sorts modules into types (reference S333). An auxiliary module does not exploit anything; it gathers information or performs an administrative task. An exploit module tries to take advantage of a vulnerability. Payloads are the code an exploit runs on the target, and post modules run after access has been gained. Inside the console, `show options` (or `options`) lists what a module needs, and `info` describes it, with `info -d` opening fuller documentation. Read the type first, because it tells you whether the module only asks questions or acts on the target.

## Collect evidence that can be checked later

A report is only as good as the evidence behind it, and evidence is only useful if a reader can tell it has not changed since you collected it. Keep each piece in its own file, record the environment it came from, and write a hash manifest when you stop collecting. Anyone can then run `sha256sum -c` against the manifest and see which file, if any, was changed.

## Worked example

Metasploit is not installed in the environment used to check this course, so this lab collects evidence for the report with the tools from the earlier lessons. It needs `port_probe.py` from lesson 44 in the `labkit` directory. Run this as root in the disposable VM from the `labkit` directory:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 >/dev/null 2>&1 &
svc=$!
for i in 1 2 3 4 5 6 7 8 9 10; do ip netns exec vn-client curl --noproxy "*" -s -o /dev/null http://10.20.0.10:8080/health && break; sleep 0.5; done
mkdir -p evidence && cd evidence
{ date -u +%Y-%m-%dT%H:%M:%SZ; uname -sr; tcpdump --version 2>&1 | head -1; openssl version; curl --version | head -1; } > 00-environment.txt
ip netns exec vn-client python3 ../port_probe.py 10.20.0.10 8080 8081 > 10-ports.txt
ip netns exec vn-client curl --noproxy "*" -s -i http://10.20.0.10:8080/health | tr -d '\r' > 20-health.txt
grep -q victorious-course-ok 20-health.txt || echo "20-health.txt has no service marker: fix the service before hashing"
sha256sum 0*.txt 1*.txt 2*.txt > MANIFEST.sha256
cat MANIFEST.sha256 | cut -c1-16,65-
sha256sum -c MANIFEST.sha256
echo "edited later" >> 10-ports.txt
sha256sum -c MANIFEST.sha256; echo "exit $?"
cat 10-ports.txt
cd .. && kill $svc && rm -r evidence
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed (the hashes are shortened to 16 characters, and yours will differ):

```text
923b5ca42f8cb432  00-environment.txt
539f838e19e1fd4c  10-ports.txt
b8857c40f3688233  20-health.txt
00-environment.txt: OK
10-ports.txt: OK
20-health.txt: OK
00-environment.txt: OK
10-ports.txt: FAILED
20-health.txt: OK
sha256sum: WARNING: 1 computed checksum did NOT match
exit 1
 8080/tcp  open      connection completed
 8081/tcp  closed    refused (the target answered with a reset)
edited later
```

The manifest check passed for all three files, then failed for exactly the one that was edited, and exited with status 1. The `grep` line is there because of an earlier run of this lab. The service had not finished starting, `20-health.txt` was empty, and the manifest recorded the empty file without complaint. A hash proves a file has not changed; it does not prove the file holds what you meant to collect. Check the content before you seal it.

## Write the finding

Write each finding with the same parts, so a reader can check it without asking you: a short title, the scope and time, what you observed, the evidence files and their hashes, the impact, the limits of what you tested, a fix, and how to retest. For the practice service, a fair finding is that 10.20.0.10:8080 serves an unauthenticated plain-HTTP health page. Its impact is informational, because the endpoint is a deliberate teaching choice on an isolated network. Port 8443 being filtered is not a finding at all; it is an observation that the router's rule works from the client segment.

## Practice

Write a short assessment report on the local practice web service. Include scope, exact versions, method, observations, limitations and one actionable improvement. A plain HTTP teaching endpoint in an isolated namespace is an intentional training choice; do not report it as a real customer breach. Distinguish an observed exposed port from a demonstrated vulnerability.

Attach the evidence folder from the worked example to your report, with its manifest, and include the output of `sha256sum -c MANIFEST.sha256` from just before you submit.


## Common mistake

Treating a module's existence, or a version string that matches its description, as proof that a target is vulnerable. A finding needs evidence that the condition exists on your target, collected and sealed as in the worked example.

## Level 8 gate

Rebuild the Kali practice environment, run one bounded Nmap test, inspect one packet file and explain one HTTP exchange. Submit a report that supports every finding with its actual evidence. Reading: S96, S88, S92. Include an evidence manifest that passes `sha256sum -c`, and mark every tool your report mentions but you did not run.
