---
{
  "id": 1,
  "title": "The JVM, compiling and running, types and strings",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does the command `javac Hello.java` produce?",
      "options": [
        "A native Windows executable",
        "A Hello.class file containing bytecode",
        "A running program"
      ],
      "answer": 1,
      "explanation": "The compiler produces bytecode that the JVM runs with the java command."
    },
    {
      "question": "What does `7 / 2` evaluate to when both operands are int?",
      "options": [
        "3.5",
        "4",
        "3"
      ],
      "answer": 2,
      "explanation": "Integer division discards the fractional part."
    },
    {
      "question": "Which comparison correctly tests whether two strings have the same text?",
      "options": [
        "a.equals(b)",
        "a == b",
        "a = b"
      ],
      "answer": 0,
      "explanation": "The == operator compares references, not content."
    },
    {
      "question": "What happens on `Integer.MAX_VALUE + 1` in an int expression?",
      "options": [
        "It throws an exception",
        "It wraps around to a large negative number",
        "It becomes a long automatically"
      ],
      "answer": 1,
      "explanation": "Use long or Math.addExact when overflow matters."
    },
    {
      "question": "What is the role of the JIT compiler?",
      "options": [
        "Check spelling in source files",
        "Download libraries",
        "Compile frequently used bytecode to machine code while the program runs"
      ],
      "answer": 2,
      "explanation": "This is why Java programs often speed up after a warm-up period."
    },
    {
      "question": "What does the `var` keyword do for a local variable?",
      "options": [
        "Lets the compiler infer the static type",
        "Makes the variable dynamically typed",
        "Makes the variable constant"
      ],
      "answer": 0,
      "explanation": "The type is still fixed at compile time."
    },
    {
      "question": "Which Java version policy is best for a new project?",
      "options": [
        "Always the oldest available",
        "A long-term support release such as 17 or 21",
        "Whatever the first search result recommends"
      ],
      "answer": 1,
      "explanation": "LTS releases receive updates for years, which suits applications."
    }
  ]
}
---

## In plain words

You write Java source, a compiler turns it into bytecode, and a program called the Java Virtual Machine runs that bytecode. The same compiled program runs on any computer that has a JVM, and the language is strict about types so many mistakes are caught before the program starts.

## Learn

Install a **JDK** (Java Development Kit), which contains the compiler `javac`, the launcher `java` and the standard library. Check it with `java -version` and `javac -version`. The classic cycle is `javac Hello.java` (produces `Hello.class`) then `java Hello`. Since Java 11 you can also run a single source file directly with `java Hello.java`, which is perfect for learning. Long-term support (LTS) releases such as 17 and 21 are what most projects use, so prefer one of those.

Java is **statically typed**. The **primitive** types are `int`, `long`, `double`, `boolean`, `char`, `byte`, `short` and `float`; everything else is an **object** (a reference type), including `String`. Primitives hold the value itself and objects hold a reference to it. `var` lets the compiler infer a local variable's type (`var total = count * price;`) but the variable is still strongly typed. Integer arithmetic **wraps silently** on overflow: `Integer.MAX_VALUE + 1` becomes a large negative number, so use `long` or `Math.addExact` when overflow matters. Division of two ints discards the fraction, so `7 / 2` is `3`.

A `String` is **immutable**: methods such as `toUpperCase()` return a new string. The most famous beginner trap is comparing strings with `==`, which asks whether two references point at the same object, not whether the text is equal. Use `a.equals(b)`. Every Java program starts at `public static void main(String[] args)`.

## Worked example

Save this as `Hello.java` and run `java Hello.java`.

```java
public class Hello {
    public static void main(String[] args) {
        int count = 3;
        double price = 19.99;
        String name = "Ada";
        var total = count * price;
        System.out.printf("%s owes %.2f%n", name, total);
        String a = new String("hi");
        String b = "hi";
        System.out.println((a == b) + " " + a.equals(b));
        System.out.println(7 / 2 + " " + 7 % 2 + " " + 7 / 2.0);
        long big = Integer.MAX_VALUE + 1L;
        int wrapped = Integer.MAX_VALUE + 1;
        System.out.println(big + " " + wrapped);
    }
}
```

This prints `Ada owes 59.97`, then `false true`, then `3 1 3.5`, then `2147483648 -2147483648`. The `1L` makes the first addition happen in `long`, so it does not wrap.

## Going deeper: what the JVM does for you

The JVM loads classes, checks bytecode for safety, and then **interprets** hot code and compiles it to machine code at run time with a just-in-time (JIT) compiler, which is why a Java program is often slow for its first moments and fast later. Memory is managed by a **garbage collector**: you create objects with `new` and the JVM reclaims the ones nothing references. You cannot free memory by hand, but you can still leak it by keeping references you no longer need, such as an ever-growing static list. The standard library is large, so before writing a utility, check `java.util`, `java.time` and `java.nio.file`. Always use `java.time` for dates; the old `Date` and `Calendar` classes are error-prone.

## Practice

1. Compile a program with `javac`, then run it with `java`, and look at the `.class` file that appears.
2. Show the difference between `==` and `equals` on two strings built in different ways.
3. Predict, then check, the value of `Integer.MAX_VALUE + 1`, `7 / 2` and `-7 % 3`.
4. Use `Math.addExact` to make an overflow throw instead of wrapping.

## Common mistake

Comparing strings or boxed numbers with `==`. It may seem to work for short literals because of caching and then fail in real data; always use `equals`.
