---
{
  "id": 1,
  "title": "Running Python: values, types and expressions",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does `7 // 2` evaluate to?",
      "options": [
        "3",
        "3.5",
        "4"
      ],
      "answer": 0,
      "explanation": "The `//` operator is floor division, so 7 divided by 2 floors to 3."
    },
    {
      "question": "Why is `0.1 + 0.2 == 0.3` False in Python?",
      "options": [
        "Python has a bug in addition",
        "Floats are binary approximations, so the sum is a hair off 0.3",
        "The numbers are stored as text"
      ],
      "answer": 1,
      "explanation": "Most decimal fractions cannot be represented exactly in binary floating point; use `math.isclose` or `Decimal`."
    },
    {
      "question": "Which type is best for storing money amounts exactly?",
      "options": [
        "float",
        "bool",
        "decimal.Decimal"
      ],
      "answer": 2,
      "explanation": "Decimal does exact base-10 arithmetic, which avoids binary rounding surprises in currency."
    },
    {
      "question": "Which comparison is correct for checking whether `x` holds no value?",
      "options": [
        "x is None",
        "x == \"None\"",
        "x = None"
      ],
      "answer": 0,
      "explanation": "`None` is a singleton, so identity comparison with `is` is the idiomatic test."
    },
    {
      "question": "What does `type(None).__name__` return?",
      "options": [
        "null",
        "NoneType",
        "void"
      ],
      "answer": 1,
      "explanation": "None is the only value of the class NoneType."
    },
    {
      "question": "Which of these values is falsy in an `if` test?",
      "options": [
        "The string \"False\"",
        "The number 0.5",
        "An empty list"
      ],
      "answer": 2,
      "explanation": "Empty containers, zero, empty strings and None are false; a non-empty string is true even if it says \"False\"."
    },
    {
      "question": "How do you run a file called tool.py with Python 3 on Linux or macOS?",
      "options": [
        "python3 tool.py",
        "tool.py --run",
        "compile tool.py"
      ],
      "answer": 0,
      "explanation": "The interpreter takes the script path as an argument."
    }
  ]
}
---

## In plain words

Python reads your instructions one line at a time and does what each says. Every piece of data has a type, such as a whole number or a piece of text, and the type decides what you are allowed to do with it.

## Learn

Python is an **interpreted, dynamically typed** language: you run source files directly and variables do not declare a type, but each *value* carries one, and Python refuses nonsense such as adding a number to text. Check your install with `python3 --version`, open the interactive prompt (the REPL) with `python3`, and run a file with `python3 hello.py`. On Windows the launcher is usually `py`.

The core types are `int` (arbitrary size, so large factorials never overflow), `float` (a 64-bit binary approximation), `str` (immutable Unicode text), `bool` (`True` or `False`) and `None` (the deliberate absence of a value). Use `type(x)` to inspect a value. Strings are built nicely with **f-strings**: `f"{name} has {count:,} items"`. Arithmetic has two divisions: `/` always gives a float and `//` gives the floor result; `%` is the remainder and `**` is the power.

Floats are binary fractions, so `0.1 + 0.2` is not exactly `0.3`. Compare floats with `math.isclose`, and use `decimal.Decimal` for money. Truthiness matters too: `0`, `0.0`, `""`, `[]`, `{}` and `None` are false in conditions, everything else is true.

## Worked example

Save this as `order.py` and run it.

```python
price = 19.99
quantity = 3
total = price * quantity
print(f"Total: {total:.2f}")
print(type(total).__name__, type(quantity).__name__, type(None).__name__)
print(0.1 + 0.2 == 0.3)
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)
```

It prints `Total: 59.97`, then `float int NoneType`, then `False`, then `3.5 3 1 1024`. The third line is the classic float surprise, not a bug in Python.

## Going deeper: names point at objects

A variable is a **name bound to an object**, not a box holding a value. `a = b` makes both names refer to the same object. For immutable types such as numbers and strings this is invisible, because "changing" one makes a new object. It matters for lists later. Use `==` to ask whether two values are equal and `is` to ask whether they are the very same object; reserve `is` for `None` (`if x is None`). Python also caches some small objects, so `is` on numbers can seem to work by accident and then fail, which is why you never use it for values.

## Practice

1. Print the type of `3`, `3.0`, `"3"`, `True` and `None`.
2. Compute the average of 12, 18 and 31, printed to one decimal place with an f-string.
3. Predict, then check, the result of `10 // 3`, `-10 // 3` and `10 % 3`.
4. Explain why `"5" + 5` fails but `"5" * 5` works.

## Common mistake

Using `=` where you meant `==`, or using `is` to compare values. Assignment binds a name, `==` compares values, and `is` compares identity.
