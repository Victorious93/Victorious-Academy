---
{
  "id": 11,
  "title": "MQTT brokers, custom adapters and distributed AI fleets",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What routes MQTT publications?",
      "options": [
        "An HTTP status code",
        "A model's weights",
        "A broker"
      ],
      "answer": 0,
      "explanation": "An HTTP status code is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does MQTT QoS 1 mean?",
      "options": [
        "At-least-once delivery",
        "Exactly-once business execution",
        "No acknowledgements"
      ],
      "answer": 0,
      "explanation": "At-least-once delivery is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What should a coordinator do with an old heartbeat?",
      "options": [
        "Mark it stale using its timestamp",
        "Invent an updated battery reading",
        "Trust it forever"
      ],
      "answer": 2,
      "explanation": "Trust it forever is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "How does an adapter help?",
      "options": [
        "It trains the language model",
        "It replaces all authentication",
        "It translates between interfaces"
      ],
      "answer": 1,
      "explanation": "It replaces all authentication is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What prevents a duplicate task from repeating a change?",
      "options": [
        "A longer topic name",
        "A retained message",
        "Durable deduplication using a request identifier"
      ],
      "answer": 2,
      "explanation": "Durable deduplication using a request identifier is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What is MQTT particularly useful for?",
      "options": [
        "Describing an HTTP request schema",
        "Asynchronous messages and telemetry",
        "Replacing all workflow storage"
      ],
      "answer": 0,
      "explanation": "Describing an HTTP request schema is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What restricts broker topic access?",
      "options": [
        "The model's answer",
        "Authenticated identities and access-control rules",
        "The topic's spelling alone"
      ],
      "answer": 2,
      "explanation": "The topic's spelling alone is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    }
  ]
}
---

## In plain words

MQTT lets systems exchange messages through a broker. A phone can publish its battery level while a coordinator subscribes to the relevant topic. An adapter translates between systems that use different interfaces. These two concepts let distributed AI applications cooperate without requiring every device to understand every other device's implementation.

## Learn

MQTT uses a publish/subscribe model. Publishers send messages to named topics; subscribers register topic filters; the broker distributes matching messages. A topic is a routing name, not proof of permission or identity. For example, a fictional lab phone publishes a health message to academy/phone-a/health. A coordinator subscribes to health topics only when its account is authorised to do so.

The protocol defines three quality-of-service levels. QoS 0 provides at-most-once delivery, QoS 1 at-least-once delivery and QoS 2 exactly-once delivery at the MQTT protocol level. This does not establish exactly-once execution of a business operation. A restarted worker or retry can still repeat an action, so use request identifiers and durable deduplication. Retained messages can supply a last known state to a new subscriber, but the state may be outdated. Include timestamps and expiration rules, and never use a retained message as an instruction to repeat a sensitive operation.

An MQTT broker routes messages; it does not provide AI tool discovery in the way MCP does. MCP is useful for requesting a specific operation and receiving its result, while MQTT is often useful for asynchronous events and telemetry. They can be combined, but one does not replace the other.

A custom adapter converts a canonical tool request into a particular interface and maps its response back to a common result format. An adapter might call a command-line process, an existing HTTP endpoint, an MCP server or a local application interface. Define the input schema, result schema, required scope, timeout, cancellation behaviour and error mapping. A translation layer should not secretly add privileges or change the meaning of an operation.

## Worked example

A fictional coordinator has two workers: a computer that can build software and a phone that can report device status. The phone publishes a sample heartbeat containing a device identifier, timestamp, battery percentage and availability. The computer offers a read-only build-status operation through an API. A registry lists their capabilities separately. The coordinator consults current health, checks the task's requirements, and chooses a worker. If a phone goes offline, the system marks its state stale rather than assuming it remains available. A worker receives only the permissions necessary for its assigned task.

## Going deeper: distributed boundaries

Use authenticated connections, encrypted transport where appropriate and broker access-control lists that restrict publish and subscribe rights. Device identifiers in message bodies are claims, not authentication. Bind identities to trusted credentials, isolate devices, protect keys and rotate credentials after compromise. Persist task state outside transient messages. Use acknowledgements, explicit cancellation and deadlines to make failures visible. Separate status events from commands; a broker is not a scheduler, approval engine or durable workflow database by itself.

For optional external reading, the MQTT standard and protocol overview are available at https://mqtt.org/. The following practice can be completed without a real broker or network.

## Practice

1. Draw a broker, a worker and a coordinator. Mark the direction of each message.
2. Design separate health, task and result topics for two fictional devices.
3. Simulate duplicate delivery by writing the same task identifier twice; explain why it should not cause two changes.
4. Write a table mapping three mock adapter failures to clear error codes and identify when a device should be marked stale.

## Common mistake

Treating MQTT delivery quality as proof that an application action happened exactly once, or allowing every device to publish to every topic.
