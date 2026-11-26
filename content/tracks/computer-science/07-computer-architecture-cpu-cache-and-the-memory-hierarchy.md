---
{
  "id": 7,
  "title": "Computer architecture: CPU, cache and the memory hierarchy",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is the correct order of the CPU instruction cycle?",
      "options": [
        "Execute, fetch, decode",
        "Fetch, decode, execute",
        "Decode, store, fetch"
      ],
      "answer": 1,
      "explanation": "The CPU fetches an instruction, decodes it and executes it."
    },
    {
      "question": "Which storage level is fastest?",
      "options": [
        "RAM",
        "SSD",
        "CPU registers"
      ],
      "answer": 2,
      "explanation": "Registers sit inside the CPU and have the lowest latency."
    },
    {
      "question": "What is locality of reference?",
      "options": [
        "Using data near recently used data, and reusing data soon",
        "Storing files in one folder",
        "A network design"
      ],
      "answer": 0,
      "explanation": "Good locality makes caches effective."
    },
    {
      "question": "Why are GPUs good at machine learning workloads?",
      "options": [
        "They have more RAM only",
        "They run many parallel arithmetic operations",
        "They need no software"
      ],
      "answer": 1,
      "explanation": "Matrix operations map well to thousands of parallel cores."
    },
    {
      "question": "Does a higher clock speed always mean faster performance?",
      "options": [
        "Yes, always",
        "Only for GPUs",
        "No, architecture and cache matter"
      ],
      "answer": 2,
      "explanation": "Instructions per cycle and memory behaviour matter too."
    },
    {
      "question": "With p = 0.9 and 8 processors, about what speedup does Amdahl's law give?",
      "options": [
        "4.7",
        "8",
        "0.9"
      ],
      "answer": 0,
      "explanation": "1 / (0.1 + 0.9/8) is about 4.7."
    },
    {
      "question": "What is a TLB?",
      "options": [
        "A network protocol",
        "A small cache of virtual-to-physical address translations",
        "A storage drive"
      ],
      "answer": 1,
      "explanation": "A TLB miss makes memory access slower."
    }
  ]
}
---

## In plain words

The CPU is a chef, cache is the chopping board and RAM is the counter. The warehouse (disk) is far away, so a good chef keeps what they need within arm's reach.

## Learn

A **CPU** repeats the **fetch-decode-execute** cycle: fetch an instruction from memory, decode it, execute it, and store the result. Instructions come from an **instruction set architecture (ISA)** such as x86-64 or ARM; software compiled for one ISA does not run on another without translation. **Pipelining** overlaps stages of consecutive instructions to improve throughput, **branch prediction** guesses which way a conditional jump goes to keep the pipeline full, and **multiple cores** run several instruction streams in parallel.

The key performance fact is the **memory hierarchy**. Registers are fastest and tiny; then **L1, L2 and L3 caches**; then main memory (RAM); then SSD; then HDD and network storage. Each step down is larger, cheaper and much slower: roughly nanoseconds for cache, tens to a hundred nanoseconds for RAM, tens of microseconds for an NVMe SSD, and milliseconds for a spinning disk. Programs run well when they exhibit **locality**: using data near recently used data (spatial) and reusing the same data soon (temporal). That is why iterating through an array in order is faster than jumping around memory, even if the algorithm's Big-O is identical.

Clock speed alone does not describe performance. Compare **instructions per cycle**, core counts, cache sizes and memory bandwidth. **GPUs** have thousands of simpler cores built for massively parallel arithmetic, which suits graphics and the matrix maths of machine learning (see the [AI track](#track/ai/4)). **Virtualisation** extensions let a hypervisor run several operating systems, and **hardware security features** such as the TPM, secure boot and memory encryption protect the boot chain and data.

## Worked example

Two loops sum the same 2D array. One walks across rows (matching memory order), the other down columns. The row-order loop is often several times faster because each fetched cache line is fully used. Same algorithm, same Big-O, different hardware behaviour.

## Going deeper: why more cores do not always help

**Amdahl's law** limits parallel speedup: if a fraction p of a task can be parallelised across s processors, the total speedup is 1 / ((1 - p) + p / s). With p = 0.9 and s = 8, the speedup is 1 / (0.1 + 0.1125), about 4.7, and even with infinite processors the limit is 10. The serial portion dominates, so look for it first.

Other ideas explain real behaviour. **Pipeline hazards** occur when an instruction needs a result that a previous one has not finished, or when a branch is mispredicted; the processor must stall or discard work. **SIMD** instructions apply one operation to several values at once, which is how multimedia and numerical code gains speed. **RISC** designs (such as ARM) use simpler instructions, and **CISC** designs (such as x86) use richer ones, though modern processors blur the difference internally. Virtual memory depends on the **TLB**, a small cache of address translations; a TLB miss is slow, so memory access patterns matter. Measure with a profiler before optimising, because intuition about performance is often wrong.

## Practice

1. Rank registers, L1, RAM, SSD and HDD from fastest to slowest and give approximate latencies.
2. Explain why adding more cores does not speed up a single-threaded program.
3. Look up your CPU's cache sizes and core count and record them.

## Common mistake

Assuming higher GHz means faster in every case. A newer design at a lower clock can beat an older one at a higher clock.
