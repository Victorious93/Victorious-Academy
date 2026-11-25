---
{
  "id": 4,
  "title": "Data structures and choosing between them",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which data structure follows last in, first out?",
      "options": [
        "Stack",
        "Queue",
        "Hash table"
      ],
      "answer": 0,
      "explanation": "A stack removes the most recently added item first."
    },
    {
      "question": "What is the average time of a hash table lookup?",
      "options": [
        "O(n)",
        "O(1)",
        "O(n log n)"
      ],
      "answer": 1,
      "explanation": "Hashing computes a position directly."
    },
    {
      "question": "Which structure suits \"undo\" in an editor?",
      "options": [
        "Queue",
        "Graph",
        "Stack"
      ],
      "answer": 2,
      "explanation": "Undo reverses the latest action first, so LIFO fits."
    },
    {
      "question": "Which structure models routers and links?",
      "options": [
        "Graph",
        "Stack",
        "Array"
      ],
      "answer": 0,
      "explanation": "Nodes and edges represent devices and connections."
    },
    {
      "question": "Why is inserting in the middle of an array O(n)?",
      "options": [
        "The array is sorted",
        "Items after it must shift",
        "It needs a hash"
      ],
      "answer": 1,
      "explanation": "Contiguous storage requires moving elements."
    },
    {
      "question": "What does a collision mean in a hash table?",
      "options": [
        "The table is full",
        "A key is missing",
        "Two keys map to the same position"
      ],
      "answer": 2,
      "explanation": "Tables must resolve such collisions with chaining or probing."
    }
  ]
}
---

## In plain words

Data structures are different ways of organising a room: a stack of plates, a queue at a shop, a labelled filing cabinet, a family tree. The right choice makes the common job easy.

## Learn

A **data structure** organises data for efficient operations. Choosing one is mostly asking: what operations will I do most, and how fast must they be?

- **Array / list:** contiguous items accessed by index in O(1). Inserting or deleting in the middle is O(n) because items shift.
- **Linked list:** nodes holding a value and a pointer to the next. Inserting after a known node is O(1), but reaching the nth item is O(n). Good for frequent insertion, poor for random access.
- **Stack:** last in, first out (LIFO). Operations: push and pop. Used for undo, function calls and parsing.
- **Queue:** first in, first out (FIFO). Operations: enqueue and dequeue. Used for scheduling and buffering.
- **Hash table (dictionary):** maps keys to values using a **hash function** to compute a position. Average O(1) lookup, insert and delete; **collisions** (two keys landing together) are handled by chaining or probing. No ordering of keys is guaranteed in theory.
- **Tree:** hierarchical nodes. A **binary search tree** keeps smaller values left and larger right, giving O(log n) operations when balanced. Filesystems and many databases use trees (B-trees).
- **Heap:** a tree that keeps the smallest (or largest) item on top; the basis of **priority queues** (O(log n) insert and remove).
- **Graph:** nodes connected by edges. Models networks, maps and dependencies, and you will use traversal (**breadth-first** and **depth-first**) and shortest-path ideas. Routing protocols such as the ones in the networking course solve graph problems.

## Worked example

You need to check quickly whether an IP address is on a blocklist of 500,000 entries, many thousands of times per second. A list requires scanning (O(n)); a **set** (hash-based) answers in about O(1). Choosing the right structure changes an impossible workload into a trivial one.

## Practice

1. Pick the structure for each: undo history, print jobs in order, dictionary of user IDs, shortest route between routers.
2. Implement a stack and a queue using Python lists and `collections.deque`, and explain why `deque` is better for a queue.
3. Draw a binary search tree for the numbers 8, 3, 10, 1, 6, 14.

## Common mistake

Using a list for membership tests on large data. `x in some_list` is O(n); `x in some_set` is average O(1).
