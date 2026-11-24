---
{
  "id": 41,
  "title": "Connect a small device fleet",
  "level": 7,
  "visual": null,
  "references": [
    "S35",
    "S79",
    "S83"
  ],
  "quiz": [
    {
      "question": "Does discovering a device name authenticate it?",
      "options": [
        "Yes",
        "No",
        "Only with mDNS"
      ],
      "answer": 1,
      "explanation": "Discovery provides candidate reachability information, not trusted identity."
    },
    {
      "question": "Why use job IDs and idempotency semantics?",
      "options": [
        "To handle retries and duplicate work",
        "To increase Ethernet speed",
        "To avoid storing any state"
      ],
      "answer": 0,
      "explanation": "A network acknowledgment does not establish unique successful application execution."
    },
    {
      "question": "What should a worker capability record prevent?",
      "options": [
        "All concurrent work",
        "Every reconnect",
        "Assigning unsupported privileged tasks"
      ],
      "answer": 2,
      "explanation": "Capability-aware scheduling avoids treating different devices as equivalent."
    }
  ]
}
---

## Learn

Design discovery, pairing and task traffic separately. Handle offline workers and retries. Keep network success separate from task success.

## A connected worker still needs a protocol

A small fleet can use a central coordinator on a PC or Pi and workers on phones or embedded devices. Discovery helps find a candidate address; pairing establishes the trusted device identity; a task protocol defines authorized work and result delivery. These are distinct functions. Finding an mDNS name is not authentication.

Use capability records so the coordinator knows what each worker supports. A phone without root should not be assigned a root-only operation. Keep per-device permissions and an explicit revocation path. Network policy should expose only the services required for coordination and management.

Mobile and wireless devices disconnect. A reliable queue uses persistent job IDs, clear states, timeouts and cancellation. Retries can cause duplicate work, so an idempotency key or equivalent application design matters. Do not infer a job succeeded because a TCP connection was established or a request was acknowledged by a proxy.

File handoffs need identity, integrity and bounded storage. Verify content hashes for transferred artifacts and constrain accepted paths and sizes. Combined reports should distinguish completed, failed, cancelled and unverified tasks. If a worker is offline, keep its state explicit instead of silently treating missing data as success.

## Worked example

Three phone workers inspect their own device state while a Pi serves telemetry. The PC schedules independent tasks concurrently and waits for a dependency before assembling a report. The network design supplies stable service naming and an authenticated route; the application design supplies job identity and result semantics. Both layers are necessary.

## Practice

Complete Lab 20's fleet design with a PC, Pi and three phones. Mark discovery traffic, management traffic and job traffic. Define what happens when one phone disconnects halfway through an upload. Include a test that cancels a task and a test that rejects an unpaired device.

## Common mistake

Using one shared permanent administrator token for every node makes selective revocation and attribution difficult. Prefer per-device identities appropriate to the actual application.

## Evidence to keep

A fleet topology, job-state table and pairing/revocation test plan. Reading: S35, S79, S83.
