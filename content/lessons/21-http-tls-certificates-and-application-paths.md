---
{
  "id": 21,
  "title": "HTTP TLS certificates and application paths",
  "level": 4,
  "visual": null,
  "references": [
    "S40",
    "S41",
    "S42"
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

## Worked example

A client receives a certificate for `old.example` when it requests `course.test`. DNS and TCP may both be working. Investigate the TLS virtual host, proxy and certificate deployment. If the certificate is correct but the response is 503, investigate the application or upstream service. Distinguish transport success from application health.

## Practice

Run the lab's plain HTTP service and fetch its known marker with `curl`. Plain HTTP is intentional only inside this isolated exercise. Use `openssl x509` to inspect the bundled local certificate exercise; compare subject alternative names and validity dates. In a real HTTPS test, use `curl --resolve` with the intended name and a properly trusted certificate rather than suppressing checks.

## Common mistake

Encryption does not establish that an endpoint is healthy, authorized for your data or free from application vulnerabilities.

## Evidence to keep

An application request trace with DNS, transport, TLS and response checks separated. Reading: S40, S41, S42.
