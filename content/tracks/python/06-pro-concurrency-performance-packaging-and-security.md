---
{
  "id": 6,
  "title": "Pro: concurrency, performance, packaging and security",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Which tool best suits CPU-heavy pure-Python work on several cores?",
      "options": [
        "Threads",
        "asyncio",
        "Multiple processes"
      ],
      "answer": 2,
      "explanation": "Separate processes avoid the global interpreter lock in standard CPython."
    },
    {
      "question": "What does asyncio do well?",
      "options": [
        "Runs many I/O-bound tasks cooperatively on one thread",
        "Speeds up number crunching",
        "Replaces the need for functions"
      ],
      "answer": 0,
      "explanation": "Tasks yield at await points, so waiting on many connections overlaps."
    },
    {
      "question": "How should you run an external program with user-supplied input?",
      "options": [
        "os.system with string concatenation",
        "subprocess.run with an argument list and no shell",
        "eval"
      ],
      "answer": 1,
      "explanation": "Passing a list avoids the shell interpreting special characters."
    },
    {
      "question": "How do you prevent SQL injection with sqlite3?",
      "options": [
        "Strip all quotes by hand",
        "Use f-strings",
        "Use placeholders and pass values separately"
      ],
      "answer": 2,
      "explanation": "Parameterised queries keep data from being parsed as SQL."
    },
    {
      "question": "Which module should generate password-reset tokens?",
      "options": [
        "secrets",
        "random",
        "time"
      ],
      "answer": 0,
      "explanation": "secrets uses a cryptographically secure source; random is predictable."
    },
    {
      "question": "Why is unpickling untrusted data dangerous?",
      "options": [
        "It is slow",
        "Pickle can execute arbitrary code while loading",
        "It loses data"
      ],
      "answer": 1,
      "explanation": "Only load pickles you created yourself or can verify."
    },
    {
      "question": "What should you do before optimising?",
      "options": [
        "Rewrite everything in a faster language",
        "Add threads",
        "Profile to find the real bottleneck"
      ],
      "answer": 2,
      "explanation": "cProfile and timeit show where time is spent, so effort goes where it pays."
    }
  ]
}
---

## In plain words

Once your code is correct, it has to be fast enough, shareable and safe. This lesson covers doing several things at once, measuring before you optimise, shipping a package, and the handful of Python habits that cause most security problems.

## Learn

**Concurrency.** Python has three tools. **Threads** (`threading`, `ThreadPoolExecutor`) suit waiting on I/O such as network calls. **asyncio** runs many I/O tasks cooperatively on one thread with `async` and `await`, which scales to thousands of connections. **Processes** (`multiprocessing`, `ProcessPoolExecutor`) suit CPU-heavy work because each process has its own interpreter. In the standard CPython build, the **global interpreter lock (GIL)** lets only one thread run Python bytecode at a time, so threads do not speed up pure computation. [Likely] CPython 3.13 added an experimental free-threaded build, but treat it as optional and check your version's documentation.

**Performance.** Measure first: `timeit` for small snippets and `cProfile` for whole programs show where time really goes. Typical wins are a better algorithm or data structure, avoiding repeated work with `functools.cache`, and pushing loops into built-ins or libraries such as NumPy.

**Packaging.** Describe a project in `pyproject.toml`, build a wheel with a build tool, and publish only what you intend to. Pin dependencies for applications, and use ranges for libraries.

**Security.** Never call `eval` or `exec` on untrusted text. Never unpickle data you do not trust, because pickle can run code. Call programs with a list of arguments, `subprocess.run(["ls", path], check=True)`, and avoid `shell=True` with user input. Use parameterised SQL. Generate tokens with the `secrets` module, not `random`. Keep secrets in environment variables or a secret store, never in source control.

## Worked example

```python
import asyncio
import sqlite3
import time


async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} done"


async def main() -> None:
    start = time.perf_counter()
    results = await asyncio.gather(fetch("a", 0.2), fetch("b", 0.2), fetch("c", 0.2))
    print(results, f"{time.perf_counter() - start:.1f}s")


asyncio.run(main())

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT)")
db.execute("INSERT INTO users VALUES (?)", ("Ada",))
hostile = "x' OR '1'='1"
print(db.execute("SELECT * FROM users WHERE name = ?", (hostile,)).fetchall())
```

The three waits overlap, so the total is about 0.2 s, not 0.6 s. The hostile string is treated as data, so the query returns an empty list.

## Going deeper: why the GIL is not the whole story

Threads still help when work is blocked on a socket or disk, because waiting releases the lock. Many C extensions, including NumPy, also release it during heavy numeric work. The practical rule is to identify whether you are I/O-bound or CPU-bound, choose asyncio or threads for the first and processes or native libraries for the second, and prove the gain with a profile rather than a guess. Add logging with the `logging` module instead of print, and fail loudly on bad configuration at start-up.

## Practice

1. Profile a slow function with `cProfile` and fix the top item only.
2. Turn three sequential waits into an `asyncio.gather` and time both versions.
3. Write a `pyproject.toml` for a script with one dependency.
4. Review one of your scripts for `eval`, `shell=True` and string-built SQL.

## Common mistake

Optimising without measuring. The slow part is rarely where you expect, and a clever speed-up in the wrong place only adds complexity.
