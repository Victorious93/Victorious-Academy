---
{
  "id": 53,
  "title": "IoT protocols MQTT and device identity",
  "level": 9,
  "visual": null,
  "references": [
    "S79",
    "S106",
    "S334",
    "S335"
  ],
  "quiz": [
    {
      "question": "What does an MQTT topic name alone provide?",
      "options": [
        "Guaranteed publisher trust",
        "A routing label, not authorization",
        "End-to-end encryption"
      ],
      "answer": 1,
      "explanation": "Access policy must explicitly govern publish and subscribe authority."
    },
    {
      "question": "What application issue can QoS 1 require handling?",
      "options": [
        "No reconnects ever",
        "Duplicate delivery",
        "A universal exactly-once physical action"
      ],
      "answer": 1,
      "explanation": "At-least-once semantics require duplicate-aware application behavior where it matters."
    },
    {
      "question": "Why timestamp or sequence telemetry?",
      "options": [
        "To recognize stale or duplicate readings",
        "To increase antenna gain",
        "To replace identity"
      ],
      "answer": 0,
      "explanation": "Freshness and ordering are application properties beyond simple receipt."
    },
    {
      "question": "Does the topic filter a/+/c/d match the topic a/b/c/d?",
      "options": [
        "No",
        "Yes, because + matches exactly one level",
        "Only at QoS 2"
      ],
      "answer": 1,
      "explanation": "+ matches the single level b (reference S334)."
    },
    {
      "question": "Where may # appear in a topic filter?",
      "options": [
        "Only as the last character",
        "Anywhere",
        "Only as the first level"
      ],
      "answer": 0,
      "explanation": "# matches all remaining levels and must be last."
    },
    {
      "question": "How do you clear a retained message with mosquitto_pub?",
      "options": [
        "Publish the same value again with -q 2",
        "Disconnect the subscriber",
        "Publish a zero-length message with -r and -n to that topic"
      ],
      "answer": 2,
      "explanation": "A zero-length retained publish removes the retained message (reference S335)."
    },
    {
      "type": "typed",
      "question": "What two bytes, in hexadecimal, encode 128 as a Variable Byte Integer? Write them as in the lesson, for example 7F.",
      "answer": [
        "80 01",
        "8001",
        "0x80 0x01"
      ],
      "explanation": "Low 7 bits are 0 with the continuation bit set, then 1 (reference S106)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "What is the largest number a Variable Byte Integer can hold? Give it without commas.",
      "answer": [
        "268435455"
      ],
      "explanation": "Four bytes of 7 bits each: 2²⁸ - 1."
    },
    {
      "type": "multi",
      "question": "Which did the ingest model refuse or drop?",
      "options": [
        "A publish under another device's topic",
        "A repeated sequence number",
        "An older sequence number",
        "A reading from pi-lab under lab/pi-lab/"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "pi-lab publishing under its own topic was accepted."
    }
  ]
}
---

## Learn

Compare request-response with publish-subscribe. Explain MQTT quality-of-service limits. Assign each device a narrow application identity.

## Select semantics before a library

HTTP request-response works well for direct queries and simple device endpoints. MQTT uses a broker to distribute messages by topic between publishers and subscribers. The network path, broker availability and application semantics all affect delivery. A topic name alone does not create an authorization boundary.

MQTT quality-of-service levels specify delivery behavior on protocol links. QoS 0 is at most once, QoS 1 is at least once and QoS 2 uses a protocol exchange for exactly-once delivery within its defined scope. Do not convert that into a universal promise that a physical action happens exactly once across every crash or application retry. Use message IDs and application state where duplicates matter.

A retained message and a persistent session solve different problems. Retained data supplies a stored topic value to an appropriate new subscriber; session state concerns a client's ongoing protocol relationship under its configuration. Check your chosen broker and protocol version. Stale retained telemetry can be mistaken for a current reading unless timestamps and validity are explicit.

Assign per-device identities and restrict what they may publish and subscribe to. Encrypt and authenticate the service path when real credentials or data cross untrusted boundaries. Devices need a way to enroll, renew credentials and revoke lost units. A certificate check that ignores hostname or chain validation weakens the intended trust.

## Topics, wildcards and retained messages

An MQTT **topic** is a name split into levels by `/`, such as `lab/esp32-lab/health`, and a broker needs no setup for a new topic (reference S334). A subscriber gives a **topic filter**, which may use two wildcards. `+` matches exactly one level, and `#` matches all the remaining levels and must be the last character. For the topic `a/b/c/d`, the Mosquitto manual says `a/+/c/d`, `+/+/+/+`, `a/#` and `+/b/c/#` all match, while `a/b/c` and `+/+/+` do not. Empty levels are allowed, so `a//topic` matches `a/+/topic`.

The manual describes the three delivery levels the same way the standard does: QoS 0 sends a message once with no confirmation, QoS 1 at least once with confirmation, and QoS 2 exactly once using a four-step handshake. A subscriber chooses the highest QoS it will receive (reference S334). A **retained** message is kept by the broker and sent to every new subscriber whose filter matches. With `mosquitto_pub`, `-r` sets the retain flag, and publishing a zero-length message with `-r` (using `-n`) clears the retained message on that topic (reference S335). That is how a stale "last known" value is removed. A **will** is a message the broker publishes for a client that disconnects unexpectedly. Clean session false keeps a client's subscriptions and its queued QoS 1 and QoS 2 messages across disconnections; true removes them when it disconnects (reference S334).

## How MQTT writes a length

Every MQTT packet starts with a byte giving its type and flags, then the length of the rest of the packet as a **Variable Byte Integer**. Each byte carries 7 bits of the number, lowest bits first, and its top bit says whether another byte follows. At most four bytes are allowed, so the largest length is 268,435,455, and a number must use the fewest bytes possible (reference S106). One byte holds 0 to 127, two bytes 128 to 16,383, three bytes 16,384 to 2,097,151 and four bytes 2,097,152 to 268,435,455. A PUBLISH packet has type 3, and its flag bits hold DUP, the QoS level and RETAIN. A broker or a device must reject a length field that never ends, because otherwise a stream of bytes with the top bit set would keep it reading.

## Worked example

Sensor A publishes to `lab/sensor-a/temperature`, while a dashboard subscribes to the intended telemetry topics. Sensor A cannot publish a command to an actuator topic. A negative test verifies that policy. Each reading contains a device ID, timestamp or monotonic sequence and value, allowing the receiver to distinguish stale or duplicate information.

No broker was installed for this lesson; the lab VM has no Mosquitto. The three programs below are models that need only Python, so the rules can be tested before a broker is chosen.

The first matches topic filters by the rules above and checks the manual's own examples, plus one filter that must be rejected:

```python
# MQTT topic-filter matching, following the Mosquitto mqtt(7) rules:
# "+" matches exactly one level, "#" matches all remaining levels and must be last.
def matches(topic_filter, topic):
    f = topic_filter.split("/")
    t = topic.split("/")
    for i, part in enumerate(f):
        if part == "#":
            if i != len(f) - 1:
                raise ValueError("'#' must be the last level: " + topic_filter)
            return True
        if i >= len(t):
            return False
        if part != "+" and part != t[i]:
            return False
    return len(f) == len(t)

examples = [
    ("a/b/c/d", "a/b/c/d"), ("+/b/c/d", "a/b/c/d"), ("a/+/c/d", "a/b/c/d"),
    ("+/+/+/+", "a/b/c/d"), ("a/b/c", "a/b/c/d"), ("+/+/+", "a/b/c/d"),
    ("a/#", "a/b/c/d"), ("a/b/#", "a/b/c/d"), ("+/b/c/#", "a/b/c/d"),
    ("b/+/c/d", "a/b/c/d"), ("a/+/topic", "a//topic"),
]
for f, t in examples:
    print("%-10s %-9s %s" % (f, t, "match" if matches(f, t) else "no match"))
try:
    matches("a/#/c", "a/b/c")
except ValueError as e:
    print("rejected:", e)
```

It printed:

```text
a/b/c/d    a/b/c/d   match
+/b/c/d    a/b/c/d   match
a/+/c/d    a/b/c/d   match
+/+/+/+    a/b/c/d   match
a/b/c      a/b/c/d   no match
+/+/+      a/b/c/d   no match
a/#        a/b/c/d   match
a/b/#      a/b/c/d   match
+/b/c/#    a/b/c/d   match
b/+/c/d    a/b/c/d   no match
a/+/topic  a//topic  match
rejected: '#' must be the last level: a/#/c
```

Every line agrees with the Mosquitto manual's examples. `b/+/c/d` fails on its first level, and `a/#/c` is rejected because `#` is not last. A wildcard is also why a topic name is not a permission: a dashboard that subscribes to `lab/#` receives every device's messages, including ones you meant for another reader.

The second encodes and decodes Variable Byte Integers at the edge of each range, and rejects a five-byte field:

```python
# MQTT 5.0 Variable Byte Integer (section 1.5.5): 7 data bits per byte, low bits
# first; the top bit says another byte follows. At most 4 bytes, 268,435,455.
def encode(n):
    if not 0 <= n <= 268_435_455:
        raise ValueError("out of range")
    out = bytearray()
    while True:
        byte, n = n % 128, n // 128
        out.append(byte | 0x80 if n else byte)
        if not n:
            return bytes(out)

def decode(data):
    value, shift = 0, 0
    for i, byte in enumerate(data[:4]):
        value += (byte & 0x7F) << shift
        if not byte & 0x80:
            return value, i + 1
        shift += 7
    raise ValueError("malformed: more than 4 bytes")

for n in (0, 127, 128, 16_383, 16_384, 2_097_151, 2_097_152, 268_435_455):
    b = encode(n)
    assert decode(b) == (n, len(b))
    print("%11d -> %s" % (n, " ".join("%02X" % x for x in b)))
for bad in (b"\xff\xff\xff\xff\x7f",):
    try:
        decode(bad)
    except ValueError as e:
        print("rejected:", e)
```

It printed:

```text
          0 -> 00
        127 -> 7F
        128 -> 80 01
      16383 -> FF 7F
      16384 -> 80 80 01
    2097151 -> FF FF 7F
    2097152 -> 80 80 80 01
  268435455 -> FF FF FF 7F
rejected: malformed: more than 4 bytes
```

128 needs two bytes because it is one more than 7 bits can hold: `80` is 0 with the continuation bit set, and `01` is one lot of 128. 16,383 is 127 + 127 × 128, the largest two-byte value, and 268,435,455 is the largest four-byte one.

The third models the broker-side policy from the worked example. Each device may publish only below its own topic, and each reading carries a sequence number, so a duplicate from a QoS 1 redelivery and an old reading sent again can both be dropped:

```python
# A broker-side model of device identity: each device may publish only under
# its own topic, and each reading carries a sequence number so duplicates
# (QoS 1 redelivery) and stale or replayed readings can be dropped.
ACL = {"esp32-lab": "lab/esp32-lab/", "pi-lab": "lab/pi-lab/"}
last_seq = {}

def accept(client_id, topic, seq):
    prefix = ACL.get(client_id)
    if prefix is None:
        return "DENY unknown client"
    if not topic.startswith(prefix):
        return "DENY topic outside " + prefix + "#"
    seen = last_seq.get(client_id, 0)
    if seq == seen:
        return "DROP duplicate seq %d" % seq
    if seq < seen:
        return "DROP stale seq %d (last %d)" % (seq, seen)
    last_seq[client_id] = seq
    return "ACCEPT"

stream = [
    ("esp32-lab", "lab/esp32-lab/health", 1),
    ("esp32-lab", "lab/esp32-lab/health", 2),
    ("esp32-lab", "lab/esp32-lab/health", 2),
    ("esp32-lab", "lab/pi-lab/health", 3),
    ("esp32-lab", "lab/esp32-lab/health", 1),
    ("esp32-labx", "lab/esp32-labx/health", 1),
    ("pi-lab", "lab/pi-lab/health", 1),
    ("esp32-lab", "lab/esp32-lab/health", 3),
]
for client_id, topic, seq in stream:
    print("%-10s %-21s seq %d  %s" % (client_id, topic, seq, accept(client_id, topic, seq)))
```

It printed:

```text
esp32-lab  lab/esp32-lab/health  seq 1  ACCEPT
esp32-lab  lab/esp32-lab/health  seq 2  ACCEPT
esp32-lab  lab/esp32-lab/health  seq 2  DROP duplicate seq 2
esp32-lab  lab/pi-lab/health     seq 3  DENY topic outside lab/esp32-lab/#
esp32-lab  lab/esp32-lab/health  seq 1  DROP stale seq 1 (last 2)
esp32-labx lab/esp32-labx/health seq 1  DENY unknown client
pi-lab     lab/pi-lab/health     seq 1  ACCEPT
esp32-lab  lab/esp32-lab/health  seq 3  ACCEPT
```

The fourth line is the negative test: `esp32-lab` tried to publish under `pi-lab` and was refused. The third and fifth show the sequence check catching a repeat and an older reading. The model trusts the client ID it is given, which a real broker must not do: an attacker could connect as `esp32-lab`. On a real broker, tie each device to a credential the broker checks, such as a client certificate, and then apply the topic rules to that authenticated identity (reference S79).


## Practice

Design the topic and permission table for two sensors and one dashboard. No broker installation is required for the paper exercise. If you deploy one, use the broker's current official authentication and TLS documentation; do not copy an unauthenticated internet-facing sample. Add disconnect, duplicate and stale-reading cases to the test plan.

Add your two sensors and one dashboard to the model's access list, then add the rows your test plan needs: a publish outside each device's topic, a repeated sequence number and an older one. Each should be refused or dropped.


## Common mistake

Transport delivery does not establish application meaning. An acknowledged temperature value may still be stale or from a misconfigured sensor.

## Evidence to keep

A topic policy and a message-state design with failure tests. Reading: S106, S79. Further reading: S334, S335.
