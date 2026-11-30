---
{
  "id": 4,
  "title": "Collections, lambdas and scope functions",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does `listOf(1, 2, 3).map { it * 2 }` return?",
      "options": [
        "The same list changed in place",
        "A new list [2, 4, 6]",
        "A set"
      ],
      "answer": 1,
      "explanation": "Collection operations create new collections."
    },
    {
      "question": "When is `asSequence()` most useful?",
      "options": [
        "Always, for every list",
        "Only for strings",
        "Long pipelines over large data where intermediate lists would be wasteful"
      ],
      "answer": 2,
      "explanation": "Sequences process items lazily, one at a time through the whole chain."
    },
    {
      "question": "What does `?.let { ... }` do?",
      "options": [
        "Runs the block only if the value is not null",
        "Throws if the value is null",
        "Converts null to zero"
      ],
      "answer": 0,
      "explanation": "It combines the safe call with a scoped use of the value."
    },
    {
      "question": "Which scope function returns the receiver object itself after configuring it?",
      "options": [
        "let",
        "apply",
        "run"
      ],
      "answer": 1,
      "explanation": "apply uses this and returns the object, which suits builder-style setup."
    },
    {
      "question": "What does a read-only `List<T>` reference guarantee?",
      "options": [
        "The list can never change anywhere",
        "The list is sorted",
        "This reference cannot modify the list"
      ],
      "answer": 2,
      "explanation": "Another mutable reference to the same list may still change it."
    },
    {
      "question": "What does `groupBy { it.customer }` return?",
      "options": [
        "A map from each key to the list of items with that key",
        "A sorted list",
        "A set of strings"
      ],
      "answer": 0,
      "explanation": "It partitions the collection by the lambda's result."
    },
    {
      "question": "Why are many standard-library higher-order functions inline?",
      "options": [
        "To make code longer",
        "The lambda is copied into the call site, avoiding an object allocation",
        "To hide the source"
      ],
      "answer": 1,
      "explanation": "Inlining removes the overhead of creating a function object."
    }
  ]
}
---

## In plain words

Kotlin lets you describe what you want done to a collection, such as keep these, convert those and group the rest, in a few readable lines with small inline functions called lambdas.

## Learn

Kotlin separates **read-only** and **mutable** collections in the type: `List<T>`, `Set<T>` and `Map<K, V>` cannot be changed through that reference, while `MutableList<T>` and friends can. Build them with `listOf`, `mutableListOf`, `mapOf` and `setOf`. A read-only reference may still view a list that someone else mutates, so it is a restriction on the reference, not a deep guarantee.

A **lambda** is a function written inline: `{ x -> x * 2 }`, or `{ it * 2 }` when it has a single parameter. The standard library offers dozens of operations that take lambdas: `filter`, `map`, `flatMap`, `groupBy`, `associateBy`, `sortedBy`, `fold`, `sumOf`, `any`, `all`, `firstOrNull`, `take`, `distinct`. Chains read like a pipeline. For very large data or many steps, convert to a **Sequence** (`asSequence()`) so items flow through lazily instead of building a full list at every stage.

**Scope functions** run a block on an object: `let` (use it as `it`, returns the block result, great with `?.let { }` for non-null work), `apply` (configure `this`, returns the object), `also` (side effect, returns the object), `run` and `with` (compute a result using `this`). Choose the one that makes the intent clear, and do not nest them deeply because readers lose track of what `this` and `it` mean.

## Worked example

```kotlin
data class Order(val customer: String, val total: Double)

fun main() {
    val orders = listOf(Order("Ada", 30.0), Order("Bo", 12.5), Order("Ada", 20.0))
    val byCustomer = orders.groupBy { it.customer }.mapValues { (_, os) -> os.sumOf { it.total } }
    println(byCustomer)
    val big = orders.filter { it.total > 15 }.map { it.customer }.distinct()
    println(big)
    val text: String? = "  kotlin  "
    println(text?.let { it.trim().uppercase() } ?: "none")
}
```

This code has not been compiled here, so build and run it yourself and fix any version differences.

The output is `{Ada=50.0, Bo=12.5}`, then `[Ada]`, then `KOTLIN`. Each step returns a new collection and leaves `orders` unchanged.

## Going deeper: laziness, allocation and inline

Each eager operation on a `List` creates a new list, which is fine for hundreds of items and wasteful for millions. Sequences avoid the intermediates but add overhead for small inputs, so measure before switching. Higher-order functions such as `map` are declared `inline` in the standard library, so the lambda body is copied into the call site and costs no extra object. Your own higher-order functions can use `inline` for the same reason, with `noinline` and `crossinline` for the rarer cases.

## Practice

1. Given a list of words, produce a map from first letter to the words that start with it.
2. Compute the average of numbers above a threshold using `filter` and `average`.
3. Rewrite a loop that builds a list as a `map`/`filter` chain.
4. Use `apply` to configure a `StringBuilder` and `also` to log an intermediate value.

## Common mistake

Casting a `List` to a `MutableList` to change it. If you need to mutate, declare a mutable collection and expose only a read-only view.
