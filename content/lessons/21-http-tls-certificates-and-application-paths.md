---
{
  "id": 21,
  "title": "HTTP TLS certificates and application paths",
  "level": 4,
  "format": "cards",
  "hook": "Find out why an HTTPS site can fail even after TCP connects.",
  "evidence": "simulated",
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

## TCP connected. Why did HTTPS still fail?

**You'll learn** how to separate DNS, TCP, TLS certificate checks, and HTTP responses so you pinpoint the exact failing layer.

## Try it: open a site by IP address

::: {.vblock data-type="predict" data-id="l21-c2"}
**Predict:** You open `https://course.test` using its numeric IP address instead of its name. TCP connects. What happens next?

- It works normally
- Certificate name or virtual-host mismatch
- The subnet mask must be wrong

```json
{"answer": 1, "why": "TCP already succeeded. TLS checks the server's certificate against the name you asked for, and shared servers rely on SNI and the HTTP Host header to pick the right site."}
```
:::

## What happened

Multiple HTTPS sites often share one IP address. During the TLS handshake, **SNI** (Server Name Indication) tells the server which certificate to present, while **ALPN** negotiates HTTP/2 or HTTP/3.

After TLS connects, HTTP still has to answer. Status classes tell you where the result came from: **2xx** success, **3xx** redirect (`Location`), **4xx** client/request problem, and **5xx** server error. Even a **404** proves an HTTP server handled your request.

**Takeaway:** An open port or a 404 proves the server answered; inspect the TLS identity and response content, not just TCP.

::: {.vblock data-type="microcheck" data-id="l21-c3q"}
An HTTPS request to a numeric IP fails after TCP connects. Select every likely cause.

- The certificate does not name that IP address
- The server picked the wrong virtual host without SNI or Host
- The subnet mask is /32

```json
{"type": "multi", "answer": [0, 1], "explanation": "TCP already connected, so routing worked. The failure is TLS name verification or virtual-host selection."}
```
:::

## The five-stage failure ladder

Step through the ladder in order and stop at the first failure.

::: {.vblock data-type="steps" data-id="l21-c4"}
1. DNS lookup: turn the hostname into an IP address.
2. TCP connect: complete the transport handshake.
3. TLS handshake: verify the certificate chain, name, and clock.
4. HTTP status: read 2xx/3xx/4xx/5xx and cache headers.
5. App content: confirm the page holds the expected data.

```json
{"steps": [
  {"title": "1. Name lookup (DNS)", "detail": "Resolve the hostname to an IP address.", "fail": "Unknown host or timeout before any packet reaches the web server.", "check": "curl --resolve course.test:443:10.20.0.10 https://course.test/"},
  {"title": "2. Transport (TCP)", "detail": "Open the TCP connection to the server port.", "fail": "Connection refused or timed out.", "check": "curl -w 'connect %{time_connect}\n' ..."},
  {"title": "3. TLS & certificate", "detail": "Server sends its leaf and intermediate chain; client checks trust, SAN name, and clock.", "fail": "Untrusted CA, expired date, or hostname mismatch.", "check": "openssl s_client -connect host:443 -servername course.test"},
  {"title": "4. HTTP status & cache", "detail": "Read 2xx/3xx/4xx/5xx, Location redirects, and Cache-Control (RFC 9111).", "fail": "404 proves the HTTP server answered; stale pages may come from cache.", "check": "curl -i https://course.test/health"},
  {"title": "5. Application content", "detail": "Verify the body matches what the app should return.", "fail": "A 200 OK can still carry an application error message.", "check": "Inspect the expected body marker, not just status 200"}
]}
```
:::

**Takeaway:** Use `curl --resolve` to pin a name without changing DNS, and `openssl s_client -servername` to test SNI.

## Certificates and TLS versions

A client validates the server's **leaf → intermediate → trusted root** chain, checks dates (RFC 5280), and matches the requested name against Subject Alternative Names (RFC 9525).

| Rule | Current standard |
|---|---|
| TLS 1.3 | **RFC 9846** (obsoletes RFC 8446) |
| TLS 1.0 & 1.1 | Deprecated by **RFC 8996** |
| TLS best practices | **RFC 9325**; **HSTS** skips plain redirects |

**Takeaway:** Keep TLS 1.0 and 1.1 off, and check both the trust chain and the hostname.

## Shorter lifetimes and HTTP versions

CA/Browser Forum ballot **SC-081v3** cuts maximum public certificate validity from 398 days to **47 days** by March 2029. Automate renewals with **ACME** (RFC 8555).

HTTP/1.1 is text over TCP, HTTP/2 multiplexes binary frames over TCP, and HTTP/3 runs over QUIC. Encrypted Client Hello (RFC 9849) encrypts the SNI name.

**Takeaway:** Short certificate lives make automation essential.

## On Android

From **Android 9 (API 28)** onward, cleartext HTTP is **disabled by default** — apps must explicitly opt in via network security config (S243).

Apps targeting Android 7.0+ (above API 23) also ignore user-added CAs by default. A self-signed lab certificate installed on your phone will not be trusted by a modern app unless its config allows it.

**Takeaway:** On modern Android, expect HTTPS by default and system-trusted CAs only.

::: {.vblock data-type="microcheck" data-id="l21-c6q"}
Under CA/Browser Forum ballot SC-081v3, public TLS certificate maximum validity drops to how many days by March 2029?

```json
{"type": "typed", "numeric": true, "answer": ["47"], "explanation": "SC-081v3 steps maximum validity down from 398 days to 47 days between March 2026 and March 2029."}
```
:::

## Lab: diagnose a broken HTTPS check

**No hardware needed.** Pick the real fault in this simulated trace first.

::: {.vblock data-type="fault-finder" data-id="l21-c7"}
A client connects to `course.test`. TCP succeeds, TLS completes with a certificate for `old.example`, and the browser blocks the page.

- DNS returned no address
- Certificate hostname / virtual-host mismatch
- Ethernet switch MAC table is full

```json
{"symptom": "TCP connected to 10.20.0.10:443, but the server presented a certificate for old.example instead of course.test.", "faults": ["DNS returned no address", "Certificate hostname / virtual-host mismatch", "Ethernet switch MAC table is full"], "answer": 1, "fix": "Check the server's TLS virtual host, SNI config, and deployed certificate SANs. Never fix it by permanently disabling certificate checks."}
```
:::

**Optional Linux VM run** (from the lab kit folder; plain HTTP service only — the kit has no TLS server, so `openssl s_client` HTTPS was not run):

```sh
python3 labs/certificate_exercise.py
openssl x509 -in practice-course-test.crt -noout -checkhost course.test
openssl x509 -in practice-course-test.crt -noout -checkhost other.test
ip netns exec vn-client curl -sS -o /dev/null --resolve course.test:8080:10.20.0.10 -w 'dns %{time_namelookup} connect %{time_connect} tls %{time_appconnect} first-byte %{time_starttransfer}\n' http://course.test:8080/health
```

## Common mistake → Quick fix

**Mistake:** Adding `curl --insecure` (`-k`) or turning off certificate verification to "fix" an HTTPS error.

**Quick fix:** Fix the trust chain, hostname/SAN, or system clock instead. Encryption without verification does not tell you who answered.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l21-c9"}
- Ladder: **DNS → TCP → TLS → HTTP status → App content**.
- **404** still proves an HTTP server handled your request.
- Pin a host without DNS: `curl --resolve`; test SNI: `openssl s_client -servername`.
- TLS 1.3 = **RFC 9846**; TLS 1.0/1.1 deprecated = **RFC 8996**; max cert life → **47 days** (SC-081v3).
- Android API 28+ disables cleartext HTTP by default.
:::
