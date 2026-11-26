---
{
  "id": 8,
  "title": "Concurrency and distributed systems",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does the CAP theorem say about a network partition?",
      "options": [
        "Partitions cannot happen",
        "Both are always guaranteed",
        "A system must choose between consistency and availability"
      ],
      "answer": 2,
      "explanation": "During a partition you cannot have both perfect consistency and full availability."
    },
    {
      "question": "What is an idempotent operation?",
      "options": [
        "One that has the same effect if repeated",
        "One that is very fast",
        "One that deletes data"
      ],
      "answer": 0,
      "explanation": "Idempotency makes retries safe."
    },
    {
      "question": "What is sharding?",
      "options": [
        "Copying all data to every machine",
        "Splitting data across machines to scale writes",
        "Encrypting data"
      ],
      "answer": 1,
      "explanation": "Each shard holds a subset of the data."
    },
    {
      "question": "What does eventual consistency mean?",
      "options": [
        "Data is always instantly the same",
        "Data is never the same",
        "Replicas converge if updates stop"
      ],
      "answer": 2,
      "explanation": "Updates propagate over time."
    },
    {
      "question": "Why use message queues?",
      "options": [
        "They decouple components and absorb bursts",
        "They encrypt traffic",
        "They make CPUs faster"
      ],
      "answer": 0,
      "explanation": "Queues buffer work between producers and consumers."
    },
    {
      "question": "Why add jitter to retry backoff?",
      "options": [
        "It makes retries faster",
        "It prevents clients retrying in lockstep and overloading a service",
        "It encrypts retries"
      ],
      "answer": 1,
      "explanation": "Randomised delays spread the load."
    },
    {
      "question": "What does a circuit breaker do?",
      "options": [
        "Cuts power to a server",
        "Encrypts traffic",
        "Stops calling a failing dependency for a while"
      ],
      "answer": 2,
      "explanation": "It prevents failure cascades."
    }
  ]
}
---

## In plain words

A distributed system is a team spread over several cities that can only talk by post. Plan for late, lost and duplicate letters, and for a colleague being ill on any given day.

## Learn

Most real services run on several machines. A **distributed system** is a set of computers that cooperate and appear as one, and it brings problems that single machines never face: **partial failure** (some parts fail while others keep working), **unreliable networks** (messages are lost, delayed or duplicated), and **no shared clock**. These make intuition from single-machine code unreliable.

The famous framing is the **CAP theorem**: when a network **partition** occurs, a distributed data store must choose between **consistency** (every read sees the latest write) and **availability** (every request gets a response). Partitions are not optional in real networks, so the practical choice is how the system behaves when they happen. Many systems also describe **eventual consistency**: replicas converge if updates stop, which is acceptable for a social feed and unacceptable for a bank balance.

Key building blocks: **replication** (copies for availability and read scale), **sharding** (splitting data across machines for write scale), **load balancing**, **caches**, **message queues** (decouple producers and consumers and absorb bursts) and **consensus** algorithms (Raft, Paxos) that let a group agree on a value despite failures. Designs aim for **idempotent** operations so that retries are safe, **timeouts** and **backoff** so that failures do not cascade, and **observability**: logs, metrics and traces.

Concurrency in one program uses the same ideas at small scale: threads, locks, queues and **async** programming. The bugs are subtle (races, deadlocks, lost updates), so prefer **immutable data**, message passing and well-tested libraries over hand-rolled locking.

## Worked example

A web shop's checkout calls a payment service that sometimes times out. If the client retries a non-idempotent "charge card" request, the customer may be charged twice. The fix: send a unique **idempotency key** so the server ignores duplicates. This is a small, real example of designing for unreliable networks.

## Going deeper: consensus, clocks and resilience patterns

Machines cannot be trusted to agree on time, so systems use **logical clocks** (such as Lamport timestamps) to order events by causality. **Consensus protocols** such as Raft let a cluster elect a **leader** and replicate a log of changes so that a majority agrees; losing a minority of nodes does not stop progress, which is why clusters use odd numbers like three or five. **Replication lag** means replicas can briefly serve stale data, so read-your-own-writes needs care.

Resilience patterns are practical tools. **Retries with exponential backoff and jitter** (waiting longer, with some randomness, after each failure) prevent a crowd of clients from hammering a struggling service. A **circuit breaker** stops calling a failing dependency for a while, so the failure does not cascade. **Timeouts** on every network call prevent threads from waiting forever, and **bulkheads** isolate resources so one failing feature cannot consume them all. Finally, observability rests on **logs** (events), **metrics** (numbers over time) and **traces** (one request across services); decide up front how you will know the system is unhealthy.

## Practice

1. Pick a service you use and list which parts would be replicated, cached and queued.
2. Explain why "exactly once delivery" is hard and how idempotency approximates it.
3. For a bank and for a photo "likes" counter, say which side of CAP you would choose and why.

## Common mistake

Designing as if the network never fails. Assume everything fails sometimes, and decide ahead of time what the system should do.
