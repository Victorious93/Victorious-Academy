---
{
  "id": 3,
  "title": "Cryptography: hashing, encryption, signatures and certificates",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which is appropriate for storing passwords?",
      "options": [
        "A slow salted hash such as bcrypt or Argon2",
        "Plain MD5",
        "Base64"
      ],
      "answer": 0,
      "explanation": "Slow, salted hashes make guessing expensive."
    },
    {
      "question": "What does a digital signature NOT provide?",
      "options": [
        "Integrity",
        "Confidentiality of the message",
        "Authenticity"
      ],
      "answer": 1,
      "explanation": "A signature proves who signed and that it is unchanged, but does not hide the content."
    },
    {
      "question": "Which key signs a message in a digital signature?",
      "options": [
        "The receiver's private key",
        "A symmetric key",
        "The sender's private key"
      ],
      "answer": 2,
      "explanation": "Only the private key holder can create a valid signature; anyone can verify with the public key."
    },
    {
      "question": "Why does TLS use symmetric encryption for the data?",
      "options": [
        "It is much faster for bulk data",
        "It is public",
        "It does not need keys"
      ],
      "answer": 0,
      "explanation": "Symmetric ciphers handle large volumes efficiently."
    },
    {
      "question": "Is Base64 encryption?",
      "options": [
        "Yes, it is strong encryption",
        "No, it is reversible encoding with no secrecy",
        "It is a hash"
      ],
      "answer": 1,
      "explanation": "Anyone can decode Base64."
    },
    {
      "question": "What does perfect forward secrecy protect?",
      "options": [
        "Passwords at rest",
        "Physical devices",
        "Past sessions if a long-term key is later stolen"
      ],
      "answer": 2,
      "explanation": "Ephemeral session keys cannot be recovered from the long-term key."
    },
    {
      "question": "Which mode of operation is unsuitable because it leaks patterns?",
      "options": [
        "ECB",
        "GCM",
        "CTR"
      ],
      "answer": 0,
      "explanation": "ECB encrypts identical blocks identically."
    }
  ]
}
---

## In plain words

Hashing is a fingerprint, symmetric encryption is a shared padlock key, and asymmetric encryption is a letterbox that anyone can post into but only you can open.

## Learn

Cryptography gives you tools, and each solves a different problem. Learning which tool solves which problem is more valuable than memorising algorithms.

**Hashing** produces a fixed-size fingerprint of data. It is one-way and deterministic; any change to the input changes the output completely. It provides **integrity checking** and is used to store passwords. For passwords use a slow, salted password hashing function (bcrypt, scrypt, Argon2 or PBKDF2) so guessing is expensive, never a fast plain hash. A **salt** is random data added per password so identical passwords do not give identical hashes. Avoid MD5 and SHA-1 for security uses; SHA-256 is widely used.

**Symmetric encryption** uses one shared key to encrypt and decrypt. It is fast and used for bulk data (AES is the standard). The challenge is sharing the key safely.

**Asymmetric encryption** uses a **key pair**: a public key shared with everyone and a private key kept secret. It solves key distribution but is slower. Common uses: **key exchange** and **digital signatures**. RSA and elliptic-curve algorithms are the families to know.

A **digital signature** is made with the sender's private key over a hash of the message and verified with the public key. It proves **integrity**, **authenticity** and supports **non-repudiation**. It does not hide the content.

**PKI and TLS.** A **certificate** binds a public key to an identity and is signed by a **certificate authority (CA)**. Your browser trusts certain CAs. In TLS, the client verifies the server's certificate chain, then both sides agree on a fresh symmetric session key (using asymmetric methods) and use it for the data. Certificates expire and can be revoked. See [HTTP, TLS and certificates](#lesson/21) for the handshake in practice.

## Worked example

Why does HTTPS use both kinds of cryptography? Asymmetric methods authenticate the server and establish a shared secret safely; symmetric encryption then protects the data quickly. Neither alone is ideal: symmetric has no safe key delivery, and asymmetric is too slow for bulk data.

## Going deeper: strengths, modes and key management

Key size and mode matter. **AES** with 128 or 256-bit keys is the symmetric standard, and the **mode** decides how blocks are chained; authenticated modes such as **GCM** also detect tampering, while ECB mode leaks patterns and should never be used. **RSA** keys of 2048 bits or more, or elliptic-curve keys, are typical for asymmetric work.

**Perfect forward secrecy** uses a fresh ephemeral key for each session, so stealing a server's long-term key later does not unlock recorded past traffic. **TLS 1.3** requires it and removes many weak options; older protocol versions (SSL, TLS 1.0 and 1.1) should be disabled. Certificates come in varieties: **wildcard** (one name pattern such as *.example.org) and **SAN** (several names in one certificate). Revocation is checked through **CRLs** or **OCSP**, and a **certificate signing request (CSR)** is how you ask a CA to issue one.

Keys need a **lifecycle**: generate with good randomness, store securely (a **TPM** or **HSM** keeps private keys in hardware), rotate on schedule, revoke when compromised, and destroy when retired. Related ideas: **salting** and **key stretching** for passwords, **steganography** (hiding data inside other data, which is concealment, not encryption), and **tokenisation** (replacing a value with a meaningless token).

## Practice

1. Compute SHA-256 of a text file with `sha256sum`, change one character and compare.
2. Explain what a salt prevents.
3. Describe the steps by which a browser decides to trust a website.

## Common mistake

Saying "encryption" when you mean "hashing", or "encoding" when you mean "encrypting". Base64 is encoding: it is reversible by anyone and gives no secrecy.
