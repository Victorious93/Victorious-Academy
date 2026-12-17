---
{
  "id": 44,
  "title": "Nmap inventory and service verification",
  "level": 8,
  "visual": null,
  "references": [
    "S88",
    "S89",
    "S90",
    "S161",
    "S162",
    "S256"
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
    },
    {
      "question": "Nmap reports a port as closed. What does that mean?",
      "options": [
        "A firewall blocked the probe",
        "The port answered the probe but no application is listening",
        "The host is down"
      ],
      "answer": 1,
      "explanation": "Closed ports are reachable (reference S88)."
    },
    {
      "question": "In the lab, why was 8443 filtered from the client but closed from the server?",
      "options": [
        "The router's drop rule was on the path from the client only",
        "The service started late",
        "Port 8443 needs TLS"
      ],
      "answer": 0,
      "explanation": "A port state is an observation from one viewpoint."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many SYN packets for port 8443 did the capture show?",
      "answer": [
        "2"
      ],
      "explanation": "The first SYN and one retransmission about a second later; neither was answered."
    },
    {
      "question": "Which packet did the server send in reply to the SYN for 8081?",
      "options": [
        "SYN-ACK",
        "An ICMP error",
        "A reset (Flags [R.])"
      ],
      "answer": 2,
      "explanation": "A reset from the target is what makes a connect probe report closed."
    },
    {
      "question": "Why does nmap -sT not need raw-packet privileges?",
      "options": [
        "It sends no packets",
        "It asks the operating system to make a normal connection",
        "It only reads a capture file"
      ],
      "answer": 1,
      "explanation": "It uses the connect system call (reference S161)."
    },
    {
      "type": "multi",
      "question": "Which evidence supported calling 8080 open?",
      "options": [
        "The probe's connection completed",
        "ss -lnt showed a listener on 10.20.0.10:8080",
        "The port number is usually used for HTTP"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "A port number is a convention, not evidence."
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

## How Nmap names port states

Nmap's documentation lists six port states (reference S88). Open means an application is accepting connections on the port. Closed means the port is reachable and answers Nmap's probes, but no application is listening on it. Filtered means Nmap cannot tell whether the port is open, because packet filtering stops its probes from reaching the port. Sometimes a filter answers with an ICMP error, such as type 3 code 13 (communication administratively prohibited), but dropping the probe with no answer at all is far more common, and that forces Nmap to retry before it gives up. The other three states, unfiltered, open|filtered and closed|filtered, appear only with particular scan types.

The connect scan, `-sT`, is the one used in this lesson. Nmap asks the operating system to make a normal connection with the `connect` system call, the same call a web browser uses (reference S161). That is why it needs no raw-packet privilege, and also why the target can log it like any other connection. Save every result with `-oN` for readable text or `-oX` for XML (reference S162), so the file you analyse is the file the scan wrote.

## Worked example

Nmap is not installed in the environment used to check this course, so the lab below uses a small stand-in that makes connections the same way `-sT` does. It is a teaching model, not a replacement for Nmap. Save it as `port_probe.py` in the `labkit` directory:

```python
import socket, sys

# A TCP connect probe, the same mechanism as nmap -sT: ask the OS to open a connection.
def probe(host, port, timeout=2.0):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    try:
        s.connect((host, port))
        return "open", "connection completed"
    except ConnectionRefusedError:
        return "closed", "refused (the target answered with a reset)"
    except socket.timeout:
        return "filtered", f"no answer within {timeout} s"
    except OSError as e:
        return "filtered", e.strerror
    finally:
        s.close()

host = sys.argv[1]
for port in map(int, sys.argv[2:]):
    state, why = probe(host, port)
    print(f"{port:5}/tcp  {state:8}  {why}")
```

The lab starts the practice service on port 8080, leaves 8081 unused, and adds a router rule that silently drops 8443. A bounded capture on the router's client-side interface records what the probes put on the wire (reference S256). Run this as root in the disposable VM from the `labkit` directory:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 >/dev/null 2>&1 &
svc=$!
for i in 1 2 3 4 5 6 7 8 9 10; do ip netns exec vn-client curl --noproxy "*" -s -o /dev/null http://10.20.0.10:8080/health && break; sleep 0.5; done
ip netns exec vn-router nft add table inet vn_probe
ip netns exec vn-router nft add chain inet vn_probe forward '{ type filter hook forward priority 0; policy accept; }'
ip netns exec vn-router nft add rule inet vn_probe forward tcp dport 8443 drop
ip netns exec vn-router timeout 8 tcpdump -nni lan0 -c 8 'tcp port 8081 or tcp port 8443' 2>/dev/null &
cap=$!
sleep 1
ip netns exec vn-client python3 port_probe.py 10.20.0.10 8080 8081 8443
wait $cap
ip netns exec vn-server ss -lnt
kill $svc
sleep 1
echo "after stopping the service:"
ip netns exec vn-client python3 port_probe.py 10.20.0.10 8080
echo "probe from the server itself:"
ip netns exec vn-server python3 port_probe.py 10.20.0.10 8443
ip netns exec vn-router nft delete table inet vn_probe
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed (with the sequence numbers and timestamps of your run differing):

```text
 8080/tcp  open      connection completed
 8081/tcp  closed    refused (the target answered with a reset)
 8443/tcp  filtered  no answer within 2.0 s
09:42:50.429848 IP 10.10.0.10.32776 > 10.20.0.10.8081: Flags [S], seq 1018054731, win 64240, options [mss 1460,sackOK,TS val 3214607076 ecr 0,nop,wscale 10], length 0
09:42:50.429856 IP 10.20.0.10.8081 > 10.10.0.10.32776: Flags [R.], seq 0, ack 1018054732, win 0, length 0
09:42:50.429902 IP 10.10.0.10.40464 > 10.20.0.10.8443: Flags [S], seq 3013562277, win 64240, options [mss 1460,sackOK,TS val 1418721634 ecr 0,nop,wscale 10], length 0
09:42:51.433333 IP 10.10.0.10.40464 > 10.20.0.10.8443: Flags [S], seq 3013562277, win 64240, options [mss 1460,sackOK,TS val 1418722638 ecr 0,nop,wscale 10], length 0

State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5         10.20.0.10:8080      0.0.0.0:*          
after stopping the service:
 8080/tcp  closed    refused (the target answered with a reset)
probe from the server itself:
 8443/tcp  closed    refused (the target answered with a reset)
```

Each state has its packets behind it. For 8081 the client sent a SYN and the server answered at once with a reset, so the port is closed: reachable, with nothing listening. For 8443 the client sent a SYN, heard nothing, and sent the same SYN again about a second later. The router dropped both, so after two seconds the probe could only say filtered. `ss -lnt` on the server agrees that only 8080 had a listener.

The last two probes show that a state belongs to a viewpoint. Stopping the service turned 8080 from open to closed. And 8443, filtered from the client, was closed when probed from the server itself, because the drop rule sits on the router and the server's own probe never crosses it.

## Practice

Record a baseline scan, stop the practice service and repeat the same scan. Restore it and repeat. Correlate the result with `ss -lnt` on the server and a bounded capture. Explain why scanning a different source path could produce a different result.

Where Nmap is installed, run the worked command against the same three ports with the drop rule in place and compare its states and `--reason` column with the stand-in's output.


## Common mistake

An aggressive scan template enables several behaviors at once and can obscure which question is being answered. Select explicit options for the experiment and inspect the relevant tool help.

## Evidence to keep

An exact command, target scope and interpretation supported by a server-side observation. Reading: S88, S89, S90. Further reading: S161, S162.
