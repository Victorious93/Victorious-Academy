---
{
  "id": 2,
  "title": "Control flow, functions and scope",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does a function return if it has no return statement?",
      "options": [
        "0",
        "None",
        "An empty string"
      ],
      "answer": 1,
      "explanation": "Falling off the end of a function returns None."
    },
    {
      "question": "When is a default parameter value evaluated?",
      "options": [
        "On every call",
        "Only when the argument is missing and the function is first imported twice",
        "Once, when the function is defined"
      ],
      "answer": 2,
      "explanation": "That single evaluation is why mutable defaults leak state between calls."
    },
    {
      "question": "What is the safest default for a parameter that should start as an empty list?",
      "options": [
        "None, then create the list inside the function",
        "[]",
        "list"
      ],
      "answer": 0,
      "explanation": "Using None as a sentinel and creating the list inside gives each call its own list."
    },
    {
      "question": "In the LEGB rule, what does the L stand for?",
      "options": [
        "Library",
        "Local",
        "Last"
      ],
      "answer": 1,
      "explanation": "Python searches Local, Enclosing, Global, then Built-in scopes in that order."
    },
    {
      "question": "What do `*args` and `**kwargs` collect?",
      "options": [
        "Two lists of integers",
        "Global and local variables",
        "Extra positional arguments and extra named arguments"
      ],
      "answer": 2,
      "explanation": "`*args` becomes a tuple of positional arguments and `**kwargs` becomes a dict of keyword arguments."
    },
    {
      "question": "What defines a block of code in Python?",
      "options": [
        "Indentation",
        "Curly braces",
        "The end keyword"
      ],
      "answer": 0,
      "explanation": "Consistent indentation is part of the syntax."
    },
    {
      "question": "Why is a function that both computes and prints hard to test?",
      "options": [
        "Print is slower",
        "A test cannot easily check a printed result, but it can check a returned one",
        "Python forbids it"
      ],
      "answer": 1,
      "explanation": "Returning values separates logic from presentation, so tests can assert on the result."
    }
  ]
}
---

## In plain words

A program decides, repeats and reuses. Conditions choose a path, loops repeat work, and functions give a block of work a name so you can use it again without copying it.

## Learn

Blocks in Python are defined by **indentation** (four spaces by convention), not braces. Decisions use `if`, `elif` and `else`. Loops are `for item in iterable:` for walking over a collection or `range(n)`, and `while condition:` for repeating until something changes; `break` leaves a loop and `continue` skips to the next pass. Python 3.10 added `match` for pattern matching, handy for shapes of data, but plain `if` chains cover most needs.

A **function** is defined with `def`, takes parameters, and returns a value with `return` (without one it returns `None`). Parameters can have **default values**, and callers can pass arguments by name for clarity. `*args` collects extra positional arguments and `**kwargs` collects extra named ones. Write a one-line docstring first so tools and teammates know the purpose. Keep functions small and give each one a single job; a function that both calculates and prints is hard to test.

**Scope** follows the LEGB rule: Python looks for a name in the Local function, then any Enclosing function, then the Global module, then Built-ins. Assigning to a name inside a function creates a new local unless you declare `global` or `nonlocal`, which you should rarely need. Prefer passing values in and returning results out.

## Worked example

```python
def classify(score: int) -> str:
    """Return a letter grade for a score from 0 to 100."""
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    return "C"


def average(*scores: int) -> float:
    return sum(scores) / len(scores) if scores else 0.0


for s in (95, 84, 61):
    print(s, classify(s))
print(f"{average(95, 84, 61):.1f}")
```

This prints `95 A`, `84 B`, `61 C` and then `80.0`. Notice the function returns data and the loop does the printing.

## Going deeper: the mutable default trap

Default values are evaluated **once, when the function is defined**, not on each call. `def add(item, bucket=[])` therefore reuses the same list for every call that omits `bucket`, and your data leaks between calls. The safe pattern is `def add(item, bucket=None):` followed by `if bucket is None: bucket = []` inside. Remember this rule: never use a list, dict or set as a default.

## Practice

1. Write `is_leap(year)` and test 1900, 2000 and 2024.
2. Write `fizzbuzz(n)` that returns a list instead of printing, then print it.
3. Rewrite a function that uses a global counter so it takes and returns the count.
4. Demonstrate the mutable default trap, then fix it.

## Common mistake

Putting the work and the printing in the same function. Return values instead; printing is a decision for the caller.
