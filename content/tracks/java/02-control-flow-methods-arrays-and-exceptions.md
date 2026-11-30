---
{
  "id": 2,
  "title": "Control flow, methods, arrays and exceptions",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is special about a switch expression using the arrow form?",
      "options": [
        "It must always use break",
        "It only works on integers",
        "It produces a value and does not fall through"
      ],
      "answer": 2,
      "explanation": "Arrow cases are independent, and the switch can be assigned to a variable."
    },
    {
      "question": "How does Java pass an object argument to a method?",
      "options": [
        "By value, where the value is a copy of the reference",
        "By reference to the caller's variable",
        "By deep copy of the object"
      ],
      "answer": 0,
      "explanation": "The method can change the object but cannot repoint the caller's variable."
    },
    {
      "question": "What does reading `scores[5]` on a three-element array do?",
      "options": [
        "Returns 0",
        "Throws ArrayIndexOutOfBoundsException",
        "Grows the array"
      ],
      "answer": 1,
      "explanation": "Arrays have a fixed length and are bounds-checked."
    },
    {
      "question": "Which kind of exception must be caught or declared with throws?",
      "options": [
        "NullPointerException",
        "IllegalArgumentException",
        "A checked exception such as IOException"
      ],
      "answer": 2,
      "explanation": "Unchecked exceptions are subclasses of RuntimeException and need no declaration."
    },
    {
      "question": "Why pass the original exception as a cause when rethrowing?",
      "options": [
        "The stack trace then shows the root problem",
        "It makes the program faster",
        "It silences the error"
      ],
      "answer": 0,
      "explanation": "Chaining preserves the underlying failure for whoever debugs it."
    },
    {
      "question": "What is wrong with an empty catch block?",
      "options": [
        "It does not compile",
        "It silently hides real failures",
        "It runs slowly"
      ],
      "answer": 1,
      "explanation": "At minimum log the exception."
    },
    {
      "question": "What does `finally` guarantee?",
      "options": [
        "The program never crashes",
        "The exception is ignored",
        "The block runs whether or not an exception was thrown"
      ],
      "answer": 2,
      "explanation": "It is used for cleanup, though try-with-resources is usually better."
    }
  ]
}
---

## In plain words

Programs decide, repeat and reuse. Java also makes you say what can go wrong: when something fails, the program throws an exception, and your code can catch it or let it travel up to someone who can.

## Learn

Decisions use `if`, `else if` and `else`, and the modern **switch expression** (final since Java 14) produces a value: `String kind = switch (day) { case "SAT", "SUN" -> "weekend"; default -> "weekday"; };`. The arrow form does not fall through, unlike the old `case:` form that needed `break`. Loops are `for (int i = 0; i < n; i++)`, the **enhanced for** `for (int s : scores)`, `while` and `do while`.

A **method** has a return type, a name and parameters: `static int parse(String text)`. Arguments are **passed by value**: for objects, the value is a copy of the reference, so a method can change an object's contents but cannot make the caller's variable point somewhere else. **Overloading** lets several methods share a name with different parameter lists. Arrays are fixed-size and zero-indexed (`int[] scores = {95, 84, 61};`), their length is the field `scores.length`, and reading outside the range throws `ArrayIndexOutOfBoundsException`.

**Exceptions** are objects. `try` runs code, `catch` handles a specific type, and `finally` runs regardless. **Checked exceptions** (such as `IOException`) must be caught or declared with `throws`; **unchecked** ones (subclasses of `RuntimeException`, such as `NullPointerException` and `IllegalArgumentException`) usually signal programmer mistakes. Catch the narrowest type you can handle, never an empty `catch` block, and throw with a message that says what was wrong and with which value. Prefer `try`-with-resources for anything that must be closed.

## Worked example

```java
import java.util.Arrays;

public class Basics {
    static String grade(int score) {
        if (score >= 90) return "A";
        else if (score >= 80) return "B";
        return "C";
    }

    static int parse(String text) {
        try {
            return Integer.parseInt(text.trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    public static void main(String[] args) {
        int[] scores = {95, 84, 61};
        for (int s : scores) System.out.println(s + " " + grade(s));
        System.out.println(Arrays.toString(scores) + " " + scores.length);
        System.out.println(parse(" 42 ") + " " + parse("x"));
        String day = "SAT";
        String kind = switch (day) {
            case "SAT", "SUN" -> "weekend";
            default -> "weekday";
        };
        System.out.println(kind);
    }
}
```

The output is `95 A`, `84 B`, `61 C`, then `[95, 84, 61] 3`, then `42 -1`, then `weekend`. Returning -1 for bad input is a simplification; a real program would decide whether bad input is an error to report.

## Going deeper: exceptions as part of the design

Use exceptions for exceptional conditions, not ordinary control flow, because creating one captures a stack trace and costs time. When you catch one and throw another, pass the original as the cause (`throw new IllegalStateException("config unreadable", e)`) so the stack trace shows the root problem. Never return `null` to mean "nothing found" in new APIs where you can use `Optional` or an empty collection, because the caller who forgets to check gets a `NullPointerException` far from the cause. Validate arguments at the start of public methods and fail with `IllegalArgumentException`.

## Practice

1. Write `isLeap(int year)` and test 1900, 2000 and 2024.
2. Rewrite an if-else chain as a switch expression.
3. Cause an `ArrayIndexOutOfBoundsException` on purpose, read the stack trace, and fix it.
4. Replace the -1 in the example with an exception and handle it in `main`.

## Common mistake

An empty `catch (Exception e) {}`. It hides real failures; at minimum log the error with its stack trace, and usually let it propagate.
