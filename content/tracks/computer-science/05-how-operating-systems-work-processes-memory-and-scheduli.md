---
{
  "id": 5,
  "title": "How operating systems work: processes, memory and scheduling",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is virtual memory?",
      "options": [
        "A private address space per process mapped to physical memory by the OS and hardware",
        "A faster hard drive",
        "Memory that exists only in the cloud"
      ],
      "answer": 0,
      "explanation": "It provides isolation and flexible use of RAM."
    },
    {
      "question": "What is a race condition?",
      "options": [
        "A fast network",
        "A bug that depends on the unlucky timing of concurrent operations",
        "A type of loop"
      ],
      "answer": 1,
      "explanation": "Concurrent access without synchronisation yields unpredictable results."
    },
    {
      "question": "What is a system call?",
      "options": [
        "A phone call",
        "A cable type",
        "A controlled request from a program to the kernel"
      ],
      "answer": 2,
      "explanation": "It lets unprivileged code request privileged services."
    },
    {
      "question": "What causes a deadlock?",
      "options": [
        "Tasks each waiting for a resource held by another",
        "Too much RAM",
        "A slow disk"
      ],
      "answer": 0,
      "explanation": "Circular waiting prevents progress."
    },
    {
      "question": "What does the scheduler do?",
      "options": [
        "Prints documents",
        "Decides which process runs on which CPU and for how long",
        "Encrypts data"
      ],
      "answer": 1,
      "explanation": "Scheduling shares CPU time among tasks."
    }
  ]
}
---

## In plain words

The operating system is the building manager who divides the rooms, schedules the lifts and stops tenants wandering into each other's flats.

## Learn

An **operating system** shares hardware safely among programs. Its core jobs are managing **processes**, **memory**, **storage** and **devices**, and enforcing **security boundaries**. The ideas apply to Windows, Linux (see the [Linux track](#track/linux/6)), macOS and Android.

A **process** is a running program with its own memory space. A **thread** is a path of execution inside a process; threads share the process's memory, which makes communication easy and makes **race conditions** possible: two threads changing the same data in an unlucky order. **Locks** and other synchronisation tools prevent that but can cause **deadlock**, where each side waits forever for the other.

The **scheduler** decides which process runs on which CPU core and for how long. Even with one core the OS creates the illusion of parallelism by switching rapidly (a **context switch**), which has a small cost. Schedulers balance fairness, responsiveness and throughput.

**Virtual memory** gives each process a private address space. The hardware **memory management unit** translates virtual addresses into physical ones using **page tables**. If a needed page is not in RAM, a **page fault** causes the OS to load it from disk. When RAM is exhausted, heavy **swapping** makes everything slow. This isolation also explains security: one process cannot read another's memory unless the OS allows it.

**System calls** are the controlled doorway: programs ask the kernel to open files, send network data or create processes. The **kernel** runs in privileged mode; user programs run unprivileged.

## Worked example

Why can a program crash without taking the whole computer down? Because it runs in its own virtual address space with unprivileged rights. The CPU raises a fault when it touches memory it does not own; the kernel terminates that process and keeps the rest running.

## Practice

1. On Linux, run `ps aux` and `top` and identify one process's PID, memory use and state.
2. Describe a race condition in your own words with a bank-balance example.
3. Explain the difference between a process and a thread to a friend.

## Common mistake

Equating "high memory use" with a problem. The OS deliberately uses spare RAM as a file cache; judge by whether the system is actually swapping or under pressure.
