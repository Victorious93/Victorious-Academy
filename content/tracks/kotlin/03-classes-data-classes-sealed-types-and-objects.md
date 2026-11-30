---
{
  "id": 3,
  "title": "Classes, data classes, sealed types and objects",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is true of Kotlin classes by default?",
      "options": [
        "They are final and cannot be inherited",
        "They are open",
        "They are abstract"
      ],
      "answer": 0,
      "explanation": "Use the open keyword to allow subclasses."
    },
    {
      "question": "Which members does a data class generate?",
      "options": [
        "Only a constructor",
        "equals, hashCode, toString, copy and component functions",
        "A database schema"
      ],
      "answer": 1,
      "explanation": "These make value-style objects easy to compare, print and duplicate."
    },
    {
      "question": "Why use a sealed interface for a UI state?",
      "options": [
        "It makes the app start faster",
        "It stores state on disk",
        "The compiler can check that every case is handled in when"
      ],
      "answer": 2,
      "explanation": "Closed hierarchies enable exhaustive checking."
    },
    {
      "question": "What does `object Config { ... }` declare?",
      "options": [
        "A singleton with exactly one instance",
        "A template class",
        "A function"
      ],
      "answer": 0,
      "explanation": "The object keyword creates and names a single instance."
    },
    {
      "question": "What does `p.copy(x = 5)` do?",
      "options": [
        "Mutates p in place",
        "Creates a new instance with x changed and other fields the same",
        "Deletes p"
      ],
      "answer": 1,
      "explanation": "Copy builds a modified duplicate, which suits immutable data."
    },
    {
      "question": "What is a companion object used for?",
      "options": [
        "Giving a class a second constructor name",
        "Making a class final",
        "Holding members that belong to the class rather than an instance"
      ],
      "answer": 2,
      "explanation": "It plays the role static members play in some other languages."
    },
    {
      "question": "Why is `copy` on a data class only a shallow copy?",
      "options": [
        "Nested mutable objects are shared with the original",
        "It copies only the first field",
        "It cannot copy strings"
      ],
      "answer": 0,
      "explanation": "Prefer immutable collections inside data classes."
    }
  ]
}
---

## In plain words

You describe your program's things with classes. Kotlin gives you short ways to describe plain data, a closed set of alternatives, and one-of-a-kind objects.

## Learn

A class declares its constructor in the header: `class User(val name: String, var age: Int)`. Properties declared with `val` or `var` in the primary constructor become fields. Kotlin classes are **final by default**; mark a class `open` to allow inheritance, and prefer composition and interfaces anyway. Visibility defaults to public, and `private`, `protected` and `internal` (module-wide) narrow it.

A **data class** is for holding values: `data class Point(val x: Int, val y: Int)`. The compiler generates `equals`, `hashCode`, `toString`, `copy` and destructuring, so `p.copy(x = 5)` makes a modified duplicate and two points with equal fields are equal. Prefer immutable data classes with `val` properties, since sharing immutable data is safe.

A **sealed class or interface** restricts the set of subtypes to those declared together, so `when` over it is checked for completeness. It models "one of these cases" such as a screen state or a result. An **object** declaration creates a single instance (a singleton), and a **companion object** holds members that belong to the class itself, such as factory functions. An **enum class** lists a fixed set of constants, but sealed types are better when cases carry different data. An **interface** can contain default implementations, and delegation with `by` forwards an interface to another object.

## Worked example

```kotlin
sealed interface Outcome<out T> {
    data class Success<T>(val value: T) : Outcome<T>
    data class Failure(val message: String) : Outcome<Nothing>
}

fun describe(r: Outcome<Int>): String = when (r) {
    is Outcome.Success -> "got ${r.value}"
    is Outcome.Failure -> "failed: ${r.message}"
}

data class Point(val x: Int, val y: Int)

fun main() {
    println(describe(Outcome.Success(42)))
    println(describe(Outcome.Failure("timeout")))
    val p = Point(1, 2)
    println(p.copy(x = 5))
    println(p == Point(1, 2))
}
```

This code has not been compiled here, so build and run it yourself and fix any version differences.

This prints `got 42`, `failed: timeout`, `Point(x=5, y=2)` and `true`. If you added a third subtype and forgot to handle it, `describe` would no longer compile.

## Going deeper: designing with sealed types

Sealed hierarchies let you make illegal states unrepresentable. Instead of a class with `isLoading`, `error` and `data` fields that can contradict each other, use `Loading`, `Error` and `Content` subtypes so each state carries only the data that makes sense. Keep data classes small and avoid putting logic that depends on mutable state in them. Remember that `copy` is shallow, so a data class holding a mutable list shares that list with the copy.

## Practice

1. Model a payment as a sealed type with `Card`, `Cash` and `Transfer` cases and write a `when` over it.
2. Create a data class, copy it with one field changed, and print both.
3. Write an `object` that holds application constants.
4. Add a companion factory function `fromString` to a class.

## Common mistake

Using one class with many nullable fields to represent several states. A sealed type removes the impossible combinations and lets the compiler check your handling.
