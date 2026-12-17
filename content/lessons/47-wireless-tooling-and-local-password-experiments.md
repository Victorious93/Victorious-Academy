---
{
  "id": 47,
  "title": "Wireless tooling and local password experiments",
  "level": 8,
  "visual": null,
  "references": [
    "S93",
    "S94",
    "S95",
    "S325"
  ],
  "quiz": [
    {
      "question": "What does the toy hash exercise contain?",
      "options": [
        "An explicit artificial phrase and three candidates",
        "A universal password benchmark",
        "Real stolen passwords"
      ],
      "answer": 0,
      "explanation": "The example demonstrates comparison mechanics without using actual credentials."
    },
    {
      "question": "Does failure of one word list prove a password unguessable?",
      "options": [
        "No",
        "Yes",
        "Only with SHA-256"
      ],
      "answer": 0,
      "explanation": "It establishes only that the tested candidates did not match under that method."
    },
    {
      "question": "Does installing a wireless suite guarantee adapter injection support?",
      "options": [
        "No",
        "Only on Kali",
        "Yes"
      ],
      "answer": 0,
      "explanation": "Physical chipset, driver, firmware and mode determine radio capabilities."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many PBKDF2-HMAC-SHA256 iterations does OWASP recommend?",
      "answer": [
        "600000"
      ],
      "explanation": "Reference S95."
    },
    {
      "question": "Why does a unique salt per password help?",
      "options": [
        "It makes each guess faster",
        "Equal passwords store different values, so each account must be attacked separately",
        "It encrypts the password"
      ],
      "answer": 1,
      "explanation": "One precomputed table cannot cover every salt."
    },
    {
      "question": "Why is SHA-256 alone a poor way to store passwords?",
      "options": [
        "It is fast, so offline guesses are cheap",
        "It produces short digests",
        "It cannot hash text"
      ],
      "answer": 0,
      "explanation": "OWASP calls fast hashes unsuitable for password storage (reference S95)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many MiB does scrypt use with N = 2^17 and r = 8?",
      "answer": [
        "128"
      ],
      "explanation": "128 × 131,072 × 8 bytes = 128 MiB."
    },
    {
      "question": "The toy word list found the phrase. What does a failed word list prove?",
      "options": [
        "The password cannot be guessed",
        "The hash is salted",
        "Only that none of those candidates matched"
      ],
      "answer": 2,
      "explanation": "A miss says nothing about candidates you did not try."
    },
    {
      "question": "What limit does bcrypt place on a password?",
      "options": [
        "Only the first 72 bytes are used",
        "It must be at least 72 characters",
        "It cannot contain symbols"
      ],
      "answer": 0,
      "explanation": "Reference S95."
    }
  ]
}
---

## Learn

Identify which radio capabilities a tool requires. Separate passive observation from active disruption. Explain why password-storage design changes offline guessing cost.

## Use the smallest experiment that teaches the concept

Aircrack-ng is a suite with capture and wireless-analysis functions. Its capabilities depend on adapter, chipset, driver and radio mode. A suitable adapter can observe your practice AP's frames on an appropriate channel, but that does not mean every adapter supports injection or every capture contains useful authentication information. Record the actual hardware and driver.

This course's wireless exercise is a bounded observation of an owned test network. It does not require deauthentication, jamming, credential collection or impersonating someone else's access point. Compare beacon metadata, channel and security settings with your AP configuration. Keep unrelated nearby identifiers out of shared reports.

Password-auditing tools illustrate another principle: an offline hash can be checked without contacting the original service. Hash type, salt and work factor change the cost. A fast unsalted SHA-256 hash is a useful teaching example but a poor choice for storing human passwords in a real service. Prefer established password-hashing schemes with suitable parameters through maintained libraries.

## Worked offline exercise

The bundled `tools/toy_hash.py` writes a SHA-256 hash of the explicit training phrase `lab-only-sunrise` and a three-item word list. It contains no real credentials. In a Kali VM with a working Hashcat compute backend:

```bash
python3 tools/toy_hash.py
hashcat -m 1400 -a 0 toy.sha256 toy-words.txt \
  --potfile-disable
```

Mode 1400 identifies raw SHA-256 in the documented tool. Do not add `--force` to silence a backend error; use the included Python comparison mode if your VM lacks a supported backend. The point is to understand the candidate-and-hash comparison, not to claim a benchmark from one tiny exercise.

## What makes stored passwords expensive to guess

An attacker who copies a password database can guess offline, as fast as their hardware allows. Storage design decides how much each guess costs. OWASP's password storage guidance says fast hashes such as SHA-256 are not suitable for passwords, and recommends slow, salted schemes with stated minimum settings (reference S95):

- **Argon2id:** at least 19 MiB of memory, 2 iterations and 1 degree of parallelism.
- **scrypt:** a cost of N = 2^17, which uses 128 MiB, with r = 8 and p = 1.
- **bcrypt:** a work factor of at least 10. bcrypt only uses the first 72 bytes of a password.
- **PBKDF2-HMAC-SHA256:** 600,000 iterations.

Each password also gets its own random salt. Two users with the same password then store different values, so one precomputed table cannot cover them both and every account has to be attacked separately. Python's `hashlib` provides `pbkdf2_hmac` and `scrypt` (reference S325).

## Worked example

Hashcat is not installed in the environment used to check this course, so the worked example uses the course's own Python comparison mode and two small programs. No radio work was run either, because the environment has no wireless adapter. First, the toy exercise from the `labkit` directory:

```sh
mkdir toy && cd toy
python3 ../tools/toy_hash.py
python3 ../tools/toy_hash.py --compare
cat toy.sha256
python3 ../tools/toy_hash.py; echo "exit $?"
```

When it was run for the course, it printed:

```text
Created artificial toy.sha256 and toy-words.txt in the current directory.
Synthetic training match: lab-only-sunrise
17e919deefb716d0504dde02bce04339e3254a94bd8de32315e609e2be4b3c12
usage: toy_hash.py [-h] [--compare]
toy_hash.py: error: Refusing to overwrite existing toy.sha256
exit 2
```

The comparison found the phrase because it was one of only three candidates. The tool also refused to overwrite its own files and exited with status 2. Next, this program times one guess under three schemes. Save it as `hash_cost.py`:

```python
import hashlib, os, time

# Time one guess under each storage scheme. Same machine, same password, one run each.
password = b"lab-only-sunrise"
salt = os.urandom(16)

def timed(label, fn):
    start = time.perf_counter()
    fn()
    ms = (time.perf_counter() - start) * 1000
    print(f"{label:34} {ms:10.3f} ms per guess")
    return ms

fast = timed("sha256 (fast, unsuitable)", lambda: hashlib.sha256(password).digest())
slow = timed("pbkdf2-sha256, 600,000 iterations",
             lambda: hashlib.pbkdf2_hmac("sha256", password, salt, 600_000))
timed("scrypt N=2^17 r=8 p=1",
      lambda: hashlib.scrypt(password, salt=salt, n=2**17, r=8, p=1, maxmem=256 * 1024 * 1024))
print(f"pbkdf2 costs about {slow / fast:,.0f} sha256 guesses on this machine")
```

On a 4-core 2.10 GHz Xeon virtual machine with Python 3.13, one run printed:

```text
sha256 (fast, unsuitable)               0.007 ms per guess
pbkdf2-sha256, 600,000 iterations     178.914 ms per guess
scrypt N=2^17 r=8 p=1                 434.775 ms per guess
pbkdf2 costs about 24,086 sha256 guesses on this machine
```

Three runs gave between about 24,000 and 30,000 for the ratio, so treat it as a rough size, not a benchmark. One SHA-256 call is so fast that the timing mostly measures Python's own overhead. scrypt with these settings needs about 128 × N × r bytes, which is 128 × 131,072 × 8 = 134,217,728 bytes, or 128 MiB. Without the `maxmem` argument, `hashlib.scrypt` raised `ValueError: [digital envelope routines] memory limit exceeded` on this machine. Last, this program shows what a salt does:

```python
import hashlib

# One password, two salts, a deliberately small iteration count so the demo runs instantly.
password = b"lab-only-sunrise"
for user, salt in [("user-a", b"salt-for-user-a"), ("user-b", b"salt-for-user-b")]:
    print(user, hashlib.pbkdf2_hmac("sha256", password, salt, 1000).hex()[:16])
print("unsalted", hashlib.sha256(password).hexdigest()[:16])
```

Its output, as run for the course with Python 3.13:

```text
user-a afc9fe5223caeac1
user-b 8495b2944607efa7
unsalted 17e919deefb716d0
```

The two users have the same password and different stored values. The unsalted SHA-256 line starts with the same 16 characters as `toy.sha256`, because it is the same calculation.

## Practice

Explain why the tiny word list succeeds and why a failed word list would not prove a password unguessable. For wireless work, document whether your adapter supports the required observation mode before buying or configuring anything. Complete the no-radio version of Lab 22 if no adapter is available.

Then change the PBKDF2 iteration count in `hash_cost.py` to 60,000 and to 6,000,000 and record how the time per guess changes. Write down the hardware you measured on next to the numbers.


## Common mistake

A tool's presence in Kali is not proof that your physical hardware supports its intended radio operation.

## Evidence to keep

A hardware capability record and an explicitly synthetic password experiment. Reading: S93, S94, S95. Further reading: S325.
