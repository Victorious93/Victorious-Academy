---
{
  "id": 5,
  "title": "Coroutines and Flow",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does the `suspend` keyword mean?",
      "options": [
        "The function runs on a new thread",
        "The function is private",
        "The function can pause without blocking its thread"
      ],
      "answer": 2,
      "explanation": "Suspension frees the thread to do other work while waiting."
    },
    {
      "question": "What is structured concurrency?",
      "options": [
        "Child coroutines are tied to a parent scope that waits for and cancels them",
        "Coroutines run in a fixed order",
        "Coroutines are written in a single file"
      ],
      "answer": 0,
      "explanation": "Scopes prevent leaked work and propagate failures predictably."
    },
    {
      "question": "Which dispatcher suits blocking disk or network calls?",
      "options": [
        "Dispatchers.Main",
        "Dispatchers.IO",
        "Dispatchers.Unconfined"
      ],
      "answer": 1,
      "explanation": "IO has a larger pool intended for blocking operations."
    },
    {
      "question": "How is cancellation delivered to a coroutine?",
      "options": [
        "Instantly killing its thread",
        "Only when the app exits",
        "Cooperatively, at suspension points"
      ],
      "answer": 2,
      "explanation": "Long loops without suspension points must check for cancellation."
    },
    {
      "question": "What does `async { ... }.await()` give you?",
      "options": [
        "The block's result, computed concurrently",
        "A thread",
        "Nothing, it only logs"
      ],
      "answer": 0,
      "explanation": "async returns a Deferred whose await suspends until the value is ready."
    },
    {
      "question": "What best describes a cold Flow?",
      "options": [
        "It is always running",
        "It does no work until collected, and each collector triggers it again",
        "It stores values on disk"
      ],
      "answer": 1,
      "explanation": "Cold streams are recipes executed per collector."
    },
    {
      "question": "Why avoid swallowing CancellationException?",
      "options": [
        "It slows the compiler",
        "It deletes the scope",
        "It would stop the coroutine from cancelling properly"
      ],
      "answer": 2,
      "explanation": "Cancellation travels as an exception, so rethrow it."
    }
  ]
}
---

## In plain words

Waiting for a network or a database should not freeze your program. Coroutines let you write code that pauses without blocking a thread, and Flow lets a stream of values arrive over time.

## Learn

A **coroutine** is a lightweight task that can **suspend**, giving up its thread while it waits and resuming later. You mark a function `suspend` and it can call other suspending functions. Coroutines come from the `kotlinx.coroutines` library, which you add as a dependency; the `suspend` keyword itself is part of the language. Start coroutines with **builders**: `launch` runs a job that returns nothing, `async` returns a `Deferred` whose `await()` gives a result, and `runBlocking` bridges blocking code such as `main` and tests into the coroutine world.

Every coroutine lives in a **scope**, and this is **structured concurrency**: a parent waits for its children, cancelling the parent cancels them all, and an uncaught failure in a child propagates up. That prevents leaks, so avoid `GlobalScope`. A **dispatcher** chooses the threads: `Dispatchers.Default` for CPU work, `Dispatchers.IO` for blocking I/O, and `Dispatchers.Main` on UI platforms. Switch with `withContext(Dispatchers.IO) { ... }`.

**Cancellation is cooperative**: a coroutine stops at its next suspension point, so long loops should call `ensureActive()` or `yield()`. Never swallow `CancellationException`, which is how cancellation travels. A **Flow** is a cold asynchronous stream: it runs when collected, can emit many values, and supports operators like `map`, `filter` and `catch`. `StateFlow` holds a current value that collectors always receive, and `SharedFlow` broadcasts events.

## Worked example

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun fetch(name: String, ms: Long): String {
    delay(ms)
    return "$name done"
}

fun main() = runBlocking {
    val a = async { fetch("a", 200) }
    val b = async { fetch("b", 200) }
    println(listOf(a.await(), b.await()))

    flow { for (i in 1..3) { delay(50); emit(i) } }
        .map { it * it }
        .collect { println(it) }
}
```

Both fetches run concurrently, so the first line appears after about 200 ms, not 400 ms: `[a done, b done]`. The flow then prints `1`, `4` and `9`. This needs the `kotlinx-coroutines-core` dependency, and it has not been compiled here.

## Going deeper: exceptions, supervisors and pitfalls

In a normal scope a failing child cancels its siblings. A `supervisorScope` or `SupervisorJob` lets children fail independently, which suits unrelated tasks. Catch exceptions where you can recover, and use `try`/`finally` for cleanup even on cancellation. Do not call blocking functions on `Dispatchers.Default`, because you can starve it. Prefer `StateFlow` for state and `SharedFlow` (or a channel) for one-off events, since a replayed event such as a snackbar can show twice after a screen rotation.

## Practice

1. Write two suspending functions that each delay and run them with `async`, timing the pair.
2. Cancel a long-running `launch` after one second and show its `finally` block running.
3. Turn a callback API into a `Flow` or suspend function.
4. Explain why `GlobalScope.launch` is discouraged.

## Common mistake

Catching `Exception` around a suspend call and swallowing `CancellationException`. The coroutine then refuses to stop; rethrow it or catch narrower types.
