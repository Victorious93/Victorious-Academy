---
{
  "id": 2,
  "title": "Functions, expressions and control flow",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does a single-expression function look like?",
      "options": [
        "fun square(x) { x * x }",
        "def square(x: Int) = x * x",
        "fun square(x: Int) = x * x"
      ],
      "answer": 2,
      "explanation": "The equals sign followed by an expression replaces the braces and return."
    },
    {
      "question": "What does `1 until 5` produce?",
      "options": [
        "1, 2, 3, 4",
        "1, 2, 3, 4, 5",
        "0, 1, 2, 3, 4"
      ],
      "answer": 0,
      "explanation": "until excludes the end value, unlike the .. range."
    },
    {
      "question": "What must a `when` used as an expression be?",
      "options": [
        "Written in one line",
        "Exhaustive",
        "Inside a loop"
      ],
      "answer": 1,
      "explanation": "Every possible value must be covered, usually with an else branch."
    },
    {
      "question": "What does an extension function do?",
      "options": [
        "Extends a class file on disk",
        "Makes a function run longer",
        "Adds a function callable on an existing type without subclassing it"
      ],
      "answer": 2,
      "explanation": "It is resolved statically and does not change the original class."
    },
    {
      "question": "What replaces the ternary operator in Kotlin?",
      "options": [
        "if used as an expression",
        "The ?: operator only",
        "when with no branches"
      ],
      "answer": 0,
      "explanation": "`val x = if (a) 1 else 2` produces a value directly."
    },
    {
      "question": "How can callers avoid many overloads of a function?",
      "options": [
        "Global variables",
        "Default parameter values and named arguments",
        "Reflection"
      ],
      "answer": 1,
      "explanation": "Defaults let callers supply only what differs."
    },
    {
      "question": "What does `for (i in 10 downTo 1 step 4)` visit?",
      "options": [
        "10, 7, 4, 1",
        "1, 5, 9",
        "10, 6, 2"
      ],
      "answer": 2,
      "explanation": "It starts at 10 and subtracts four each time while staying at or above 1."
    }
  ]
}
---

## In plain words

In Kotlin, much of what other languages treat as a statement is an expression that produces a value. That makes small functions short and clear.

## Learn

Functions are declared with `fun`. A body can be a block with `return`, or a single **expression body**: `fun square(x: Int) = x * x`. Parameters can have **default values** and callers can use **named arguments**, which removes most need for overloads: `format(value = 3.14159, digits = 2)`. A function with nothing useful to return gives back `Unit`, which you rarely write.

`if` is an expression, so `val label = if (n > 0) "positive" else "not positive"` works without a ternary operator. **`when`** replaces long chains and switch statements: it matches values, ranges, types, or arbitrary conditions, and as an expression it must be **exhaustive**, so the compiler insists on an `else` branch unless the cases cover everything. Loops are `for (i in 1..5)` for an inclusive range, `until` for an exclusive end, `step` and `downTo` for other directions, and `for (item in list)` for collections. `while` and `do while` exist too.

Top-level functions live directly in a file and do not need a class. **Extension functions** add behaviour to an existing type without inheriting from it: `fun String.shout() = uppercase() + "!"` lets you write `"hi".shout()`. They are resolved statically, so they do not really modify the original class, but they make code read naturally.

## Worked example

```kotlin
fun grade(score: Int): String = when {
    score >= 90 -> "A"
    score >= 80 -> "B"
    else -> "C"
}

fun String.shout() = uppercase() + "!"

fun main() {
    for (s in listOf(95, 84, 61)) println("$s ${grade(s)}")
    println("hi".shout())
    for (i in 10 downTo 1 step 4) print("$i ")
}
```

This code has not been compiled here, so build and run it yourself and fix any version differences.

Output: `95 A`, `84 B`, `61 C`, then `HI!`, then `10 6 2 `. The `when` without an argument works as a clean if-else ladder.

## Going deeper: single-expression bodies and readability

Expression bodies are great for one-liners but become hard to read when they grow, so switch to a block body when the function needs a name for an intermediate step. Prefer small functions with clear names over comments. Beware that `when` as a statement does not need to be exhaustive, but when you use it as an expression, or over a sealed type, the compiler checks every case, which turns a forgotten branch into a compile error instead of a bug.

## Practice

1. Write `isLeap(year: Int): Boolean` as a single expression and test three years.
2. Replace an if-else chain with `when` and ranges such as `in 1..9`.
3. Write an extension function `Int.isEven()` and use it.
4. Call a function with named arguments in a different order than declared.

## Common mistake

Forgetting that `1..5` includes 5 while `1 until 5` does not. Off-by-one errors in ranges are common, so say which you mean out loud.
