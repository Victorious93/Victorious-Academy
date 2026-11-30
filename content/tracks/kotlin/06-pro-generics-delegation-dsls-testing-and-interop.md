---
{
  "id": 6,
  "title": "Pro: generics, delegation, DSLs, testing and interop",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does `out T` mean on a type parameter?",
      "options": [
        "The type is only produced, so the type is covariant",
        "The type is only consumed",
        "The type is erased"
      ],
      "answer": 0,
      "explanation": "Producers like List<out T> let a List<Dog> be used as a List<Animal>."
    },
    {
      "question": "What does `by lazy` do?",
      "options": [
        "Delays the whole program",
        "Computes the value once on first access and caches it",
        "Makes a property mutable"
      ],
      "answer": 1,
      "explanation": "The initializer runs only when needed and only once."
    },
    {
      "question": "What does a lambda with receiver enable?",
      "options": [
        "Faster loops",
        "Private functions",
        "DSL-style builders where the block runs with a specific this"
      ],
      "answer": 2,
      "explanation": "It lets configuration code read like a small language."
    },
    {
      "question": "Which function runs coroutine tests without real delays?",
      "options": [
        "runTest from kotlinx-coroutines-test",
        "runBlocking with Thread.sleep",
        "async"
      ],
      "answer": 0,
      "explanation": "runTest uses virtual time, so a ten-second delay finishes instantly."
    },
    {
      "question": "What does a reified type parameter allow?",
      "options": [
        "Making a class final",
        "Using the type at runtime inside an inline function",
        "Skipping null checks"
      ],
      "answer": 1,
      "explanation": "Inlining keeps the concrete type available instead of erasing it."
    },
    {
      "question": "What is Kotlin Multiplatform for?",
      "options": [
        "Running Kotlin only on phones",
        "Replacing Gradle",
        "Sharing code across Android, iOS, server and other targets"
      ],
      "answer": 2,
      "explanation": "Common code is shared, and expect and actual declarations cover platform differences."
    },
    {
      "question": "What does class delegation with `by` do?",
      "options": [
        "Forwards an interface's methods to another object",
        "Deletes the interface",
        "Makes the class abstract"
      ],
      "answer": 0,
      "explanation": "You override only the members that need different behaviour."
    }
  ]
}
---

## In plain words

At the top level you write code others build on: generic and type-safe, concise through delegation and small domain languages, tested, and friendly to Java and other platforms.

## Learn

**Generics and variance.** `List<out T>` is **covariant**: a `List<Dog>` can be used where a `List<Animal>` is expected because it only produces `T`. `Comparator<in T>` is **contravariant** because it only consumes `T`. Mutable containers are invariant. Use `out` on a type parameter you only return and `in` on one you only accept; this is the declaration-site variance that replaces much of Java's wildcard syntax. **Reified type parameters** on `inline` functions keep the type at runtime: `inline fun <reified T> parse(json: String): T`, which avoids passing a class object.

**Delegation.** `by lazy { ... }` computes a property once on first use, `Delegates.observable` reacts to changes, and class delegation `class Logged(repo: Repo) : Repo by repo` forwards an interface to another object so you override only what differs.

**DSLs.** Lambdas with receivers (`T.() -> Unit`) let you write builders that read like configuration: `html { body { p("hi") } }`. Use `@DslMarker` to stop inner blocks from calling outer-scope functions by accident.

**Testing.** Use `kotlin.test` with JUnit and write small, fast tests. For coroutines, the `kotlinx-coroutines-test` library provides `runTest`, which skips real delays so tests run instantly.

**Interop and platforms.** Kotlin and Java call each other in one project. `@JvmStatic`, `@JvmOverloads` and `@JvmField` control how Kotlin appears to Java, and nullability annotations help the other direction. **Kotlin Multiplatform** shares code between Android, iOS, the server and the browser, with `expect` and `actual` declarations for platform-specific pieces. [Likely] The K2 compiler is the default in current Kotlin releases, so check your project's version when reading older tutorials.

## Worked example

```kotlin
class Settings {
    val heavy: List<Int> by lazy { println("computing"); (1..5).toList() }
}

class Dsl {
    private val lines = mutableListOf<String>()
    fun line(s: String) { lines += s }
    fun build() = lines.joinToString("\n")
}

fun text(init: Dsl.() -> Unit): String = Dsl().apply(init).build()

fun main() {
    val s = Settings()
    println("before")
    println(s.heavy.sum())
    println(s.heavy.sum())
    println(text { line("a"); line("b") })
}
```

The output is `before`, then `computing` once, then `15` twice, then two lines `a` and `b`. The lazy block runs only on first access. This has not been compiled here.

## Going deeper: API design

Public APIs are promises. Prefer immutable types, make invalid states unrepresentable, and keep default arguments stable because they are part of the contract (and with `@JvmOverloads` they affect Java callers). Use `internal` for module-private code, and consider `explicit API mode` for libraries so every public declaration states its visibility and type. Avoid overusing extension functions and operator overloading: if a reader cannot guess what `a + b` does for your types, name a function instead.

## Practice

1. Write a generic `Stack<T>` and explain which type parameter variance fits a read-only view.
2. Replace a lazily initialised nullable property with `by lazy`.
3. Build a tiny DSL that produces a list of HTML list items.
4. Write a `runTest` test for a suspend function that calls `delay(10_000)`.

## Common mistake

Building a clever DSL or operator set that only its author understands. Clarity for the next reader beats brevity.
