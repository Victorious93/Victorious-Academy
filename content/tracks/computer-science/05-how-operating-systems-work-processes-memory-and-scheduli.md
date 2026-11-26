---
{
  "id": 5,
  "title": "How operating systems work: processes, memory and scheduling",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is virtual memory?",
      "options": [
        "A faster hard drive",
        "Memory that exists only in the cloud",
        "A private address space per process mapped to physical memory by the OS and hardware"
      ],
      "answer": 2,
      "explanation": "It provides isolation and flexible use of RAM."
    },
    {
      "question": "What is a race condition?",
      "options": [
        "A bug that depends on the unlucky timing of concurrent operations",
        "A fast network",
        "A type of loop"
      ],
      "answer": 0,
      "explanation": "Concurrent access without synchronisation yields unpredictable results."
    },
    {
      "question": "What is a system call?",
      "options": [
        "A phone call",
        "A controlled request from a program to the kernel",
        "A cable type"
      ],
      "answer": 1,
      "explanation": "It lets unprivileged code request privileged services."
    },
    {
      "question": "What causes a deadlock?",
      "options": [
        "Too much RAM",
        "A slow disk",
        "Tasks each waiting for a resource held by another"
      ],
      "answer": 2,
      "explanation": "Circular waiting prevents progress."
    },
    {
      "question": "What does the scheduler do?",
      "options": [
        "Decides which process runs on which CPU and for how long",
        "Prints documents",
        "Encrypts data"
      ],
      "answer": 0,
      "explanation": "Scheduling shares CPU time among tasks."
    },
    {
      "question": "What do namespaces and cgroups provide for containers?",
      "options": [
        "A separate kernel for each container",
        "Isolated views and resource limits on a shared kernel",
        "Faster disks"
      ],
      "answer": 1,
      "explanation": "Containers share the host kernel."
    },
    {
      "question": "What does fork do on Unix-like systems?",
      "options": [
        "Deletes a process",
        "Mounts a disk",
        "Creates a copy of the current process"
      ],
      "answer": 2,
      "explanation": "exec then replaces the copy with another program."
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

## Going deeper: files, scheduling and isolation

A filesystem stores each file's metadata in an **inode** and its data in blocks; a directory maps names to inodes, which is why hard links are cheap and why a file can have several names. **Scheduling algorithms** trade fairness against responsiveness: **round robin** gives each process a turn of a fixed time slice, while **priority scheduling** favours important work and risks starving the rest unless it ages priorities.

Memory is divided into **pages**, commonly 4 KiB, translated by the memory management unit and cached by the **TLB**. A process's **stack** holds function calls and local variables, while its **heap** holds dynamically allocated data; overflowing the stack or corrupting the heap are classic bug and security classes. On Unix-like systems, `fork` creates a copy of a process and `exec` replaces it with a new program. **Pipes and sockets** let processes exchange data. Modern isolation builds on kernel features: **namespaces** give a process its own view of processes, network and mounts, and **cgroups** limit resources, which together are what containers use. A container is not a small virtual machine; it shares the host kernel.

## Practice

1. On Linux, run `ps aux` and `top` and identify one process's PID, memory use and state.
2. Describe a race condition in your own words with a bank-balance example.
3. Explain the difference between a process and a thread to a friend.

## Common mistake

Equating "high memory use" with a problem. The OS deliberately uses spare RAM as a file cache; judge by whether the system is actually swapping or under pressure.
