---
{
  "id": 1,
  "title": "Why Kotlin: val, var, types and null safety",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the difference between `val` and `var`?",
      "options": [
        "val is for numbers and var is for text",
        "val is a read-only reference and var can be reassigned",
        "val is faster than var"
      ],
      "answer": 1,
      "explanation": "Prefer val and use var only when the reference must change."
    },
    {
      "question": "Which type can hold null?",
      "options": [
        "String",
        "Int",
        "String?"
      ],
      "answer": 2,
      "explanation": "A question mark makes a type nullable; non-null types can never hold null."
    },
    {
      "question": "What does `s?.length ?: 0` return when s is null?",
      "options": [
        "0",
        "null",
        "It throws an exception"
      ],
      "answer": 0,
      "explanation": "The safe call yields null and the Elvis operator replaces it with the fallback."
    },
    {
      "question": "What does `s!!` do when s is null?",
      "options": [
        "Returns an empty string",
        "Throws an exception",
        "Skips the line"
      ],
      "answer": 1,
      "explanation": "The not-null assertion converts a missing value into a runtime failure."
    },
    {
      "question": "Which template prints the size of a list called items inside a string?",
      "options": [
        "\"$items.size()\"",
        "\"{items.size}\"",
        "\"${items.size}\""
      ],
      "answer": 2,
      "explanation": "Braces after the dollar sign allow any expression, not just a name."
    },
    {
      "question": "What are platform types?",
      "options": [
        "Types from Java whose nullability the compiler does not know",
        "Types that only exist on Android",
        "Types that are always null"
      ],
      "answer": 0,
      "explanation": "Values returned from Java carry no null information, so the programmer takes responsibility."
    },
    {
      "question": "Does Kotlin automatically widen an Int to a Long in arithmetic assignments?",
      "options": [
        "Yes, always",
        "No, you convert explicitly",
        "Only for Double"
      ],
      "answer": 1,
      "explanation": "Explicit conversions avoid hidden precision and overflow surprises."
    }
  ]
}
---

## In plain words

Kotlin is a modern language that runs on the Java virtual machine (and elsewhere). Its best idea for a beginner is that the language makes you say, in the type, whether a value can be missing, so a whole family of crashes cannot happen.

## Learn

Kotlin is **statically typed with type inference**: the compiler knows every type, but you rarely write them. Declare a read-only reference with `val` and a changeable one with `var`; prefer `val` and let the compiler tell you when you truly need `var`. Basic types are `Int`, `Long`, `Double`, `Boolean`, `Char` and `String`, and there is no implicit widening, so convert deliberately with `toLong()` or `toDouble()`. Strings support **templates**: `"Hello, $name, you have ${items.size} items"`.

The headline feature is **null safety**. A type like `String` can never hold null; a type like `String?` can. To use a nullable value you must deal with the null case: the safe call `s?.length` gives null if `s` is null, the **Elvis operator** `s?.length ?: 0` supplies a fallback, and `if (s != null)` smart-casts `s` to non-null inside the branch. The not-null assertion `s!!` throws if the value is null, so treat each `!!` as a code smell and use it only when you can prove the value exists.

Kotlin is mostly written in **Kotlin files** with a `main` function as the entry point. You can practise without installing anything by using the Kotlin Playground in a browser, or install IntelliJ IDEA, which includes Kotlin support (check JetBrains' current pages for which edition is free). [Likely] Android Studio is built on the same platform and also supports Kotlin out of the box.

## Worked example

```kotlin
fun main() {
    val name: String = "Ada"
    var visits = 0
    visits += 1
    val nickname: String? = null
    println("Hello, $name, visit $visits")
    println(nickname?.length ?: 0)
}
```

This code has not been compiled here, so build and run it yourself and fix any version differences.

This prints `Hello, Ada, visit 1` and then `0`. The compiler would reject `name = "Grace"` because `name` is a `val`, and would reject `nickname.length` because `nickname` may be null.

## Going deeper: platform types and the billion-dollar mistake

When Kotlin calls Java, the Java side has no null information, so values arrive as **platform types**, written `String!` in tooling. The compiler lets you treat them either way, which moves the risk back to you. Add a nullable type at the boundary (`val s: String? = javaCall()`) when a value might be null, and annotate your own Java with `@Nullable` and `@NonNull` where you can. Null safety is only as strong as its weakest boundary, so look at every place data enters your program from Java, JSON or a database.

## Practice

1. Write a function that takes a `String?` and returns its trimmed length or zero.
2. Change a `var` to a `val` and fix any errors that appear.
3. Show what the compiler says when you call a method on a nullable value without a check.
4. Convert an `Int` to a `Double` and divide, explaining why Kotlin needs the explicit conversion.

## Common mistake

Sprinkling `!!` to silence the compiler. It converts a compile-time safety net back into a runtime crash; use `?.`, `?:` or an explicit check instead.
