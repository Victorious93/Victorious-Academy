---
{
  "id": 46,
  "title": "Web tools curl OpenSSL and Burp",
  "level": 8,
  "visual": null,
  "references": [
    "S40",
    "S41",
    "S92",
    "S241",
    "S242",
    "S331",
    "S332",
    "S238"
  ],
  "quiz": [
    {
      "question": "Why use a separate browser profile for an intercepting proxy?",
      "options": [
        "Its certificate trust and traffic are sensitive",
        "It eliminates target authentication",
        "It increases Ethernet capacity"
      ],
      "answer": 0,
      "explanation": "A test CA and proxied sessions should not silently affect ordinary browsing."
    },
    {
      "question": "What does changing only /health to /missing help teach?",
      "options": [
        "How to change the server's subnet",
        "How request path affects application response",
        "How to bypass TLS"
      ],
      "answer": 1,
      "explanation": "A controlled one-variable change clarifies HTTP semantics."
    },
    {
      "question": "Can a proxy pause make a healthy target appear stalled?",
      "options": [
        "Yes",
        "No",
        "Only for DNS"
      ],
      "answer": 0,
      "explanation": "The observation path itself can hold or change a request."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What exit code did curl return for the self-signed certificate with no trust anchor?",
      "answer": [
        "60"
      ],
      "explanation": "Exit 60 means the peer certificate could not be authenticated."
    },
    {
      "question": "curl trusted lab.crt but asked for other.lab. Why did it fail?",
      "options": [
        "The certificate had expired",
        "The trust anchor was wrong",
        "The certificate names service.lab, not other.lab"
      ],
      "answer": 2,
      "explanation": "The anchor check passed and the name check failed."
    },
    {
      "question": "What does curl's --resolve option do?",
      "options": [
        "Points a host name at a given address for this command only",
        "Changes the system's DNS server",
        "Turns off certificate checks"
      ],
      "answer": 0,
      "explanation": "It lets you test a name without editing DNS (reference S241)."
    },
    {
      "question": "Without -days, how long is a certificate from openssl req -x509 valid?",
      "options": [
        "One year",
        "30 days",
        "Forever"
      ],
      "answer": 1,
      "explanation": "The default is 30 days (reference S332)."
    },
    {
      "question": "Every TLS request failed with exit 7 until --noproxy was added. What was happening?",
      "options": [
        "The server was down",
        "curl sent the requests to the HTTPS proxy set in the environment",
        "The certificate was wrong"
      ],
      "answer": 1,
      "explanation": "A proxy changes the path; check it before you read a failure."
    },
    {
      "type": "multi",
      "question": "Which are safe habits when you practise TLS inspection?",
      "options": [
        "Remove the lab private key when you finish",
        "Use a separate practice browser profile for any proxy trust",
        "Fix the name or trust chain instead of turning verification off",
        "Copy the lab key into the report"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "Keys never go into a report."
    }
  ]
}
---

## Learn

Inspect an HTTP exchange. Understand where a proxy sits. Keep a practice browser's certificate trust separate from your normal browsing profile.

## Inspect the application boundary

curl makes explicit requests and reports response data and timing. OpenSSL tools help inspect certificates and TLS behavior. Burp Suite provides a proxy and request-analysis workflow. For this course, the target is the local practice application, and the learning goal is understanding headers, cookies, status codes and trust boundaries.

A proxy can change the path and observation point. Plain HTTP can be inspected directly. Intercepting HTTPS in a test browser typically involves that browser trusting the test proxy's certificate authority. That trust is powerful; use a separate practice profile or Burp's dedicated browser and avoid unrelated accounts or sensitive browsing in it. Remove the practice trust when the exercise is finished.

Do not confuse a proxy response with the target response. Record whether the request reached the target and whether a pause or intercept rule held it. Browser caching and redirects can produce more requests than the first page URL suggests. Use a fresh test state when comparing results.

## Worked procedure

On the machine that runs the bundled local teaching server, start it on loopback port 8765. Inspect its known route directly:

```bash
python3 labs/local_service.py
curl -i --max-time 3 http://127.0.0.1:8765/health
```

The expected body includes `victorious-course-ok`. Open the same URL in the practice browser. In Burp, observe the request in HTTP history, send that request to Repeater and resend it unchanged. Then change only the path to `/missing` and compare status and body. No exploit is required to learn how the transaction works.

## Trust is a name and an anchor

When curl or a browser checks a server's certificate, it asks two questions. Does the certificate chain lead to a certificate authority this client already trusts, called a trust anchor? And does the certificate name the host the client asked for? In current certificates that name is in the subject alternative name extension (reference S238). A certificate can pass one check and fail the other.

You can practise both checks with a private certificate. `openssl req -x509` writes a self-signed certificate instead of a request, `-newkey` makes a new key with it, `-noenc` leaves that key unencrypted, `-subj` sets the subject, `-addext` adds an extension and `-days` sets how long it is valid; without `-days` it lasts 30 days (reference S332). `openssl s_server` serves TLS with a given certificate and key, and with `-www` it answers a request with an HTML status page (reference S331).

On the client side, `curl --cacert` names a file of trusted certificates, `--resolve` makes a host name point at an address for this one command, and `--noproxy` stops curl using a proxy for the hosts you list (reference S241). `openssl s_client -verify_return_error` stops the handshake when verification fails instead of carrying on and printing a warning (reference S242).

## Worked example

Burp Suite is not installed in the environment used to check this course, so this lab covers the curl and OpenSSL half of the lesson. Run this as root in the disposable VM from the `labkit` directory:

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8080 >/dev/null 2>&1 &
svc=$!
for i in 1 2 3 4 5 6 7 8 9 10; do ip netns exec vn-client curl --noproxy "*" -s -o /dev/null http://10.20.0.10:8080/health && break; sleep 0.5; done
ip netns exec vn-client curl --noproxy "*" -s -i http://10.20.0.10:8080/health | tr -d '\r' | sed -n '1p;/^Content-Type/p;$p'
openssl req -x509 -newkey rsa:2048 -noenc -keyout lab.key -out lab.crt -days 7 \
  -subj "/CN=service.lab" -addext "subjectAltName=DNS:service.lab" 2>/dev/null
openssl x509 -in lab.crt -noout -subject -issuer -ext subjectAltName
ip netns exec vn-server openssl s_server -accept 4433 -cert lab.crt -key lab.key -www -quiet >/dev/null 2>&1 &
tls=$!
sleep 1
ip netns exec vn-client curl --noproxy "*" -s -o /dev/null --resolve service.lab:4433:10.20.0.10 https://service.lab:4433/; echo "no trust anchor: curl exit $?"
ip netns exec vn-client curl --noproxy "*" -s -o /dev/null --cacert lab.crt --resolve service.lab:4433:10.20.0.10 https://service.lab:4433/; echo "lab.crt trusted: curl exit $?"
ip netns exec vn-client curl --noproxy "*" -s -o /dev/null --cacert lab.crt --resolve other.lab:4433:10.20.0.10 https://other.lab:4433/; echo "wrong name: curl exit $?"
echo | ip netns exec vn-client openssl s_client -connect 10.20.0.10:4433 -servername service.lab -verify_hostname service.lab -CAfile lab.crt -verify_return_error 2>/dev/null | grep -E 'Verify return code|Protocol|Cipher is'
kill $tls $svc
rm lab.key
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, it printed:

```text
HTTP/1.0 200 OK
Content-Type: application/json
{"status": "victorious-course-ok", "uptime_seconds": 4.07}
subject=CN = service.lab
issuer=CN = service.lab
X509v3 Subject Alternative Name: 
    DNS:service.lab
no trust anchor: curl exit 60
lab.crt trusted: curl exit 0
wrong name: curl exit 60
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Verify return code: 0 (ok)
```

The first three lines are the plain HTTP exchange: status, content type and the JSON body with the course marker. Then the three TLS requests each answer one question. With no trust anchor, curl exited 60 and, run with `-sS`, reported `SSL certificate problem: self-signed certificate`. With `lab.crt` named as the anchor, it exited 0. With the same anchor but the name `other.lab`, it exited 60 again and reported `no alternative certificate subject name matches target host name 'other.lab'`. The anchor was right that time and the name was wrong. Finally, `s_client` finished a TLS 1.3 handshake with verification code 0.

Two details matter on a real workstation. The machine that checked this course had an HTTPS proxy set in its environment, and without `--noproxy` every TLS request went to that proxy and failed with exit 7 before it reached the lab server. And the lab removes `lab.key` at the end, because a private key left in a working directory is easy to copy into a report by mistake.

## Practice

Complete Lab 21's local web observation. Identify the method, path, response status and expected marker. Explain what would change if a real TLS terminator sat between browser and application. Close the server and restore the practice proxy settings afterward.

Then repeat the wrong-name request with `-sS` so curl prints its reason, and write down which of the two questions, anchor or name, each failure answered.


## Common mistake

Suppressing certificate errors hides evidence about identity and trust. Fix the intended name, trust chain and time rather than making verification permanently optional.

## Evidence to keep

A sanitized request/response pair and a proxy-path drawing. Reading: S40, S41, S92. Further reading: S241, S242, S331, S332.
