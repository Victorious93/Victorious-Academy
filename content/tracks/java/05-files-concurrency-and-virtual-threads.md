---
{
  "id": 5,
  "title": "Files, concurrency and virtual threads",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why use try-with-resources?",
      "options": [
        "It makes files faster",
        "It avoids all exceptions",
        "Resources are closed even if an exception is thrown"
      ],
      "answer": 2,
      "explanation": "Anything AutoCloseable should be opened this way."
    },
    {
      "question": "What are virtual threads best for?",
      "options": [
        "Handling many waiting I/O tasks with simple blocking code",
        "Making CPU-bound loops faster",
        "Replacing the garbage collector"
      ],
      "answer": 0,
      "explanation": "They are cheap to create and park while blocked."
    },
    {
      "question": "What goes wrong with a plain int counter incremented by four threads?",
      "options": [
        "The JVM refuses to start",
        "Updates can be lost, giving a wrong total",
        "It always counts correctly"
      ],
      "answer": 1,
      "explanation": "Increment is a read, add and write, which threads can interleave."
    },
    {
      "question": "What does Future.get do?",
      "options": [
        "Cancels the task",
        "Starts the task",
        "Waits for the task and returns its result or throws its failure"
      ],
      "answer": 2,
      "explanation": "Use the timed version to avoid waiting forever."
    },
    {
      "question": "Which class gives a thread-safe counter without a lock?",
      "options": [
        "AtomicInteger",
        "Integer",
        "StringBuilder"
      ],
      "answer": 0,
      "explanation": "It uses atomic hardware operations."
    },
    {
      "question": "What should you do after catching InterruptedException you cannot handle?",
      "options": [
        "Ignore it completely",
        "Restore the interrupt flag or exit cleanly",
        "Retry in an endless loop"
      ],
      "answer": 1,
      "explanation": "Swallowing it breaks cooperative cancellation."
    },
    {
      "question": "Which feature of ExecutorService since Java 19 lets try-with-resources wait for tasks?",
      "options": [
        "It is static",
        "It is generic",
        "It is AutoCloseable"
      ],
      "answer": 2,
      "explanation": "Closing the executor waits for submitted work to complete."
    }
  ]
}
---

## In plain words

Real programs read and write files and do several things at once. Java has safe tools for both, and recent versions made waiting on many things at once far cheaper to write.

## Learn

For files use **`java.nio.file`**: `Path`, `Files.readString`, `Files.write`, `Files.lines` and `Files.walk`. Anything that holds an operating-system resource (a file, a stream, a socket, a database connection) is `AutoCloseable` and belongs in **try-with-resources**, which closes it even when an exception is thrown: `try (var lines = Files.lines(file)) { ... }`. State the charset (`StandardCharsets.UTF_8`) when it matters; recent JDKs default to UTF-8 but older ones followed the platform.

**Concurrency.** A `Thread` runs code in parallel, but you rarely create threads by hand. Submit tasks to an **`ExecutorService`**, which returns a `Future` whose `get()` waits for the result. `CompletableFuture` chains asynchronous steps (`supplyAsync(...).thenApply(...)`). The hard part is **shared mutable state**: two threads incrementing a plain `int` lose updates. Prefer immutable objects, thread-confined data and the classes in `java.util.concurrent` such as `ConcurrentHashMap` and `AtomicInteger`; use `synchronized` or locks only when you must, and keep critical sections tiny. Visibility matters too: without `volatile`, synchronisation or an atomic, one thread may never see another's write.

Since **Java 21**, **virtual threads** are final: `Executors.newVirtualThreadPerTaskExecutor()` gives each task its own lightweight thread that costs little memory, so a server can write simple blocking code and still handle many thousands of waiting requests. They help with waiting on I/O and do not make CPU-bound code faster. `ExecutorService` is `AutoCloseable` from Java 19, so try-with-resources waits for submitted tasks to finish.

## Worked example

```java
import java.nio.file.*;
import java.util.List;
import java.util.concurrent.*;

public class Work {
    public static void main(String[] args) throws Exception {
        Path file = Files.createTempFile("demo", ".txt");
        try {
            Files.write(file, List.of("alpha", "beta"));
            try (var lines = Files.lines(file)) {
                System.out.println(lines.count());
            }
        } finally {
            Files.deleteIfExists(file);
        }

        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> a = pool.submit(() -> { Thread.sleep(200); return "a"; });
            Future<String> b = pool.submit(() -> { Thread.sleep(200); return "b"; });
            System.out.println(a.get() + b.get());
        }
        CompletableFuture<Integer> f = CompletableFuture.supplyAsync(() -> 20).thenApply(x -> x + 22);
        System.out.println(f.get());
    }
}
```

It prints `2`, then `ab`, then `42`. The two 200 ms sleeps overlap, so that part takes about 200 ms, not 400.

A second block shows why shared state needs care:

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Counter {
    static int unsafe = 0;

    public static void main(String[] args) throws Exception {
        AtomicInteger safe = new AtomicInteger();
        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            for (int t = 0; t < 4; t++) {
                pool.submit(() -> {
                    for (int i = 0; i < 100_000; i++) safe.incrementAndGet();
                });
            }
        }
        System.out.println(safe.get());
    }
}
```

The atomic counter always prints `400000`. A plain `int` incremented from four threads would usually print less, and the result would differ from run to run.

## Going deeper: choosing a model

Use a fixed or work-stealing pool for CPU-bound work sized near the number of cores, and virtual threads for I/O-bound work with many waits. Avoid `synchronized` blocks that hold a lock while doing slow I/O, and avoid thread-local caches of large objects with virtual threads. Always give tasks timeouts (`future.get(2, TimeUnit.SECONDS)`), handle `InterruptedException` by restoring the interrupt flag (`Thread.currentThread().interrupt()`) or exiting, and name your threads so a thread dump is readable. Test concurrent code by running it many times; a test that passes once proves little.

## Practice

1. Read a text file and count its lines with `Files.lines` and try-with-resources.
2. Run three simulated 300 ms jobs on a pool and time them against running them in sequence.
3. Reproduce a lost update with a plain `int` counter, then fix it with `AtomicInteger`.
4. Add a timeout to a `Future.get` and handle `TimeoutException`.

## Common mistake

Sharing a mutable object between threads without synchronisation. The bug may not show up on your machine and then appear under load.
