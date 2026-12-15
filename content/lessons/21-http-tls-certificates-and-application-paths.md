---
{
  "id": 21,
  "title": "HTTP TLS certificates and application paths",
  "level": 4,
  "visual": null,
  "references": [
    "S40",
    "S41",
    "S42",
    "S229",
    "S230",
    "S231",
    "S232",
    "S233",
    "S234",
    "S225",
    "S235",
    "S236",
    "S237",
    "S238",
    "S239",
    "S240",
    "S241",
    "S242",
    "S243",
    "S39"
  ],
  "quiz": [
    {
      "question": "Why can an HTTPS request to a numeric address fail after TCP succeeds?",
      "options": [
        "Certificate name or virtual-host mismatch",
        "The subnet mask must be /32",
        "IP routing is impossible"
      ],
      "answer": 0,
      "explanation": "TLS identity and name-based service selection can fail independently of TCP."
    },
    {
      "question": "What does a 404 response establish at minimum?",
      "options": [
        "An HTTP server handled the request",
        "The requested content exists",
        "No packets reached the host"
      ],
      "answer": 0,
      "explanation": "The server responded but did not provide the requested resource."
    },
    {
      "question": "What should replace permanently disabling certificate checks?",
      "options": [
        "Correct trust, naming and time configuration",
        "A different MAC-table age",
        "A bigger Ethernet switch"
      ],
      "answer": 0,
      "explanation": "Certificate verification failures should be diagnosed at the relevant trust boundary."
    },
    {
      "question": "Which RFC currently defines TLS 1.3?",
      "options": [
        "RFC 8446",
        "RFC 9846",
        "RFC 8996"
      ],
      "answer": 1,
      "explanation": "RFC 9846 obsoletes RFC 8446 as the TLS 1.3 specification; RFC 8996 deprecates TLS 1.0 and 1.1 (references S41, S229)."
    },
    {
      "question": "Which RFC formally deprecates TLS 1.0 and TLS 1.1?",
      "options": [
        "RFC 9325",
        "RFC 6066",
        "RFC 8996"
      ],
      "answer": 2,
      "explanation": "RFC 8996 deprecates TLS 1.0 and 1.1 (reference S229); RFC 9325 is the TLS best-practice guide and RFC 6066 defines SNI."
    },
    {
      "question": "Which curl option connects a host name to an address you choose without changing DNS?",
      "options": [
        "--insecure",
        "--resolve",
        "--http3"
      ],
      "answer": 1,
      "explanation": "--resolve pins host:port to an address for that request (reference S241); --insecure only disables certificate checks."
    },
    {
      "question": "Which openssl s_client option sets the SNI name sent in the handshake?",
      "options": [
        "-servername",
        "-checkhost",
        "-dates"
      ],
      "answer": 0,
      "explanation": "s_client's -servername sets the TLS SNI value (reference S242); -checkhost and -dates belong to the x509 command."
    },
    {
      "type": "multi",
      "question": "An HTTPS request to a numeric IP address fails after TCP connects. Which could explain it?",
      "options": [
        "The certificate does not name that address",
        "The server picked the wrong virtual host without a name",
        "The subnet mask is wrong"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "TCP already worked, so the failure is at TLS identity or name-based service selection, not addressing (references S40, S234, S237)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "Under CA/Browser Forum ballot SC-081v3, the maximum validity of public TLS certificates falls to how many days by March 2029?",
      "answer": [
        "47"
      ],
      "explanation": "SC-081v3 reduces maximum validity from 398 days to 47 days in steps from March 2026 to March 2029 (reference S240)."
    },
    {
      "question": "Is cleartext HTTP allowed by default for an Android app that targets Android 9 (API 28) or later?",
      "options": [
        "Yes, always",
        "Only for IP addresses",
        "No, it is disabled by default"
      ],
      "answer": 2,
      "explanation": "Android's network security configuration disables cleartext by default from API 28; apps must opt in (reference S243)."
    }
  ]
}
---

## Learn

Interpret an HTTP request and response. Explain certificate name and trust checks. Diagnose a successful connection with an unsuccessful application result.

## A reachable port is the beginning

HTTP defines application interactions such as methods, fields and status codes. GET requests a representation; other methods have different semantics. A 200 response can contain an application-level failure message, while a 404 can prove that a particular HTTP server handled a request even though it did not find the requested resource. Inspect the expected content, not just an open port or any response.

TLS protects communication with cryptography and authenticates peers according to its configuration. In common HTTPS use, the client validates the server's certificate chain and intended name. Certificate validity periods depend on a sufficiently correct clock. A self-signed certificate does not become trusted merely because the connection is encrypted.

Several HTTPS services can share an IP address. Server Name Indication helps a server choose configuration during a TLS handshake, and HTTP authority or Host information identifies the intended service. Connecting directly to an IP can produce a certificate-name mismatch or the wrong virtual host even when routing works.

TLS terminates at specific points. A reverse proxy may decrypt, inspect and create a separate encrypted connection to an application. Draw both trust boundaries and identify who can see plaintext at each endpoint. Ordinary packet capture does not automatically reveal encrypted request bodies. Do not disable verification as a normal fix for a certificate problem.

## HTTP in practice

Status codes come in classes: 2xx success, 3xx redirection, 4xx a problem with the request and 5xx a server-side failure (reference S40). A redirect names the new location in its Location field, and the Host field tells a shared server which site you meant. Cache-Control and the other caching rules in RFC 9111 decide whether a browser or proxy may reuse a stored response, which is why "I fixed it but I still see the old page" is often a cache question (reference S231). The meaning of HTTP is the same in every version; the wire format differs. HTTP/1.1 is text over TCP (reference S232), HTTP/2 is binary and multiplexed over TCP (reference S233), and HTTP/3 runs over QUIC (reference S39).

## The certificate chain and names

A server sends its own (leaf) certificate and usually one or more intermediates. The client builds a chain from the leaf up to a root it already trusts, checks each signature and checks that every certificate is inside its validity dates. The certificate format and these checks are profiled in RFC 5280 (reference S238). Then the client checks the name. RFC 9525, which replaced RFC 6125, says how a client matches the name it wanted against the identities in the certificate's subject alternative names (reference S237). A valid chain with the wrong name is still a failure.

## TLS versions

TLS 1.3 is now defined by RFC 9846, which obsoletes RFC 8446 (reference S41). TLS 1.0 and 1.1 are formally deprecated by RFC 8996, so they are not options to enable for compatibility (reference S229). RFC 9325 is the current best-practice guide for configuring TLS (reference S230).

## SNI, ALPN and Encrypted Client Hello

Server Name Indication puts the requested name in the TLS handshake so a shared server can pick the right certificate (reference S234). ALPN lets client and server agree on the application protocol, such as HTTP/2 or HTTP/3, during the same handshake (reference S225). In ordinary TLS the server name travels unencrypted, so anyone on the path can read which site you asked for. Encrypted Client Hello, published as RFC 9849, encrypts that part of the handshake (reference S235).

## HSTS and redirects

A redirect from http:// to https:// still sends the first request in the clear. HTTP Strict Transport Security lets a site tell the browser to use HTTPS only for a set time, so later visits skip the plain request (reference S236).

## Shorter lifetimes, more automation

Public certificates are getting shorter lives. CA/Browser Forum ballot SC-081v3 cuts the maximum validity from 398 days towards 47 days in steps from March 2026 to March 2029 (reference S240). Renewing by hand at that pace is error-prone, so automate it. ACME, the protocol behind automated certificate authorities, is RFC 8555 (reference S239). An expired certificate is a clock-and-process failure, not an attack, but it breaks the service just the same.

## A failure ladder

Test the stages in order and stop at the first that fails: the name resolves (lesson 19), TCP connects (lesson 20), TLS succeeds (the right name, a trusted chain and a correct clock), HTTP answers with the expected status, and the application returns the expected content. `curl` can time each stage with `--write-out` variables, and `--resolve` pins a name to an address without touching DNS (reference S241). `openssl s_client` shows the chain a server sends, and its `-servername` option sets the SNI value (reference S242).

## Worked example

A client receives a certificate for `old.example` when it requests `course.test`. DNS and TCP may both be working. Investigate the TLS virtual host, proxy and certificate deployment. If the certificate is correct but the response is 503, investigate the application or upstream service. Distinguish transport success from application health.

## Practice

Run the lab's plain HTTP service and fetch its known marker with `curl`. Plain HTTP is intentional only inside this isolated exercise. Use `openssl x509` to inspect the bundled local certificate exercise; compare subject alternative names and validity dates. In a real HTTPS test, use `curl --resolve` with the intended name and a properly trusted certificate rather than suppressing checks.

## Lab: name, trust, time

Run this in your own Linux VM from the lab kit folder (references S42, S241).

```sh
python3 labs/certificate_exercise.py
openssl x509 -in practice-course-test.crt -noout -subject -ext subjectAltName -dates
openssl x509 -in practice-course-test.crt -noout -checkhost course.test
openssl x509 -in practice-course-test.crt -noout -checkhost other.test
```

The exercise makes a one-day, self-signed certificate for `course.test` and deletes its private key. `-checkhost` reports whether a name matches it; `other.test` should not. Then, as root with the routed lab and its practice service running (`python3 labs/netlab.py up`, then `python3 labs/netlab.py server` in a second terminal), time each stage of a request that uses a name without any DNS:

```sh
ip netns exec vn-client curl -sS -o /dev/null --resolve course.test:8080:10.20.0.10 -w 'dns %{time_namelookup} connect %{time_connect} tls %{time_appconnect} first-byte %{time_starttransfer}\n' http://course.test:8080/health
```

Plain HTTP has no TLS stage, so its `time_appconnect` stays 0. Never use `-k` to "fix" a certificate error, and test only your own lab. When this lab was run for the course (OpenSSL 3.5), the exercise printed `subject=CN=course.test` with the subject alternative name `DNS:course.test` and a one-day validity window, `-checkhost course.test` printed "Hostname course.test does match certificate", and `-checkhost other.test` printed "Hostname other.test does NOT match certificate". The timed request returned values of about `dns 0.000016 connect 0.000116 tls 0.000000 first-byte 0.000902` seconds (yours will differ); the TLS time is zero because the request is plain HTTP. The `openssl s_client` and HTTPS parts of this lesson were not run, because the kit has no TLS server.

## On Android

From Android 9 (API level 28), cleartext HTTP is disabled by default; up to Android 8.1 (API 27) it was enabled by default (reference S243). Apps that target Android 6.0 (API 23) and lower also trust user-added certificate authorities by default, so newer apps do not (reference S243). That is why a lab certificate you install on your own phone is not trusted by a modern app unless the app's network security configuration says so.

## Common mistake

Encryption does not establish that an endpoint is healthy, authorized for your data or free from application vulnerabilities.

## Evidence to keep

An application request trace with DNS, transport, TLS and response checks separated. Reading: S40, S41, S42. Further reading: S229, S230, S231, S232, S233, S234, S225, S235, S236, S237, S238, S239, S240, S241, S242, S243, S39.
