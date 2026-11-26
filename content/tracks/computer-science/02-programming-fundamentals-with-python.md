---
{
  "id": 2,
  "title": "Programming fundamentals with Python",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does Python use to mark blocks of code?",
      "options": [
        "Curly braces only",
        "Indentation",
        "Semicolons"
      ],
      "answer": 1,
      "explanation": "Consistent indentation defines blocks in Python."
    },
    {
      "question": "Which data type maps keys to values?",
      "options": [
        "Tuple",
        "Set",
        "Dictionary"
      ],
      "answer": 2,
      "explanation": "A dict stores key-value pairs."
    },
    {
      "question": "What does the function in the example return for port 50000?",
      "options": [
        "dynamic",
        "registered",
        "well-known"
      ],
      "answer": 0,
      "explanation": "50000 is at or above 49152."
    },
    {
      "question": "Where do you start reading a Python traceback to find the error type?",
      "options": [
        "At the first line only",
        "At the last line",
        "You cannot"
      ],
      "answer": 1,
      "explanation": "The last line names the exception; earlier lines show the call path."
    },
    {
      "question": "What is a function for?",
      "options": [
        "Storing a number",
        "Drawing a window",
        "Grouping reusable steps under a name"
      ],
      "answer": 2,
      "explanation": "Functions reduce repetition and make code testable."
    },
    {
      "question": "Why use with when opening files in Python?",
      "options": [
        "The file closes even if an error occurs",
        "It makes the file larger",
        "It encrypts the file"
      ],
      "answer": 0,
      "explanation": "Context managers clean up reliably."
    },
    {
      "question": "What does a virtual environment provide?",
      "options": [
        "A faster CPU",
        "Isolated project dependencies",
        "A new operating system"
      ],
      "answer": 1,
      "explanation": "Each project can have its own package versions."
    }
  ]
}
---

## In plain words

A program is a very literal recipe followed by a tireless helper who never guesses. If a step is vague or missing, you get exactly what you wrote, not what you meant.

## Learn

Programming is giving a computer exact instructions. **Python** is a good first language because its syntax is clean and it is used in networking, security, data and AI. The core ideas transfer to every language.

A **variable** names a value: `count = 3`. Core **types**: integers, floats, strings, booleans, lists (ordered, changeable), tuples (ordered, fixed), dictionaries (key to value mapping) and sets (unique items). **Control flow** decides what runs: `if`, `elif`, `else` for decisions, and `for` and `while` for repetition. A **function** groups reusable steps: `def name(args): ... return value`. Python uses **indentation** to show blocks, so spacing is part of the syntax.

Good habits from day one: use clear names, keep functions small and single-purpose, avoid repeating yourself, handle errors you expect with `try` and `except`, and read error messages from the bottom up (the last line names the error, the lines above show where). Run code often in small pieces, and use the interactive prompt to experiment.

## Worked example

```python
def classify_port(port: int) -> str:
    """Return a label for a TCP/UDP port number."""
    if not 0 <= port <= 65535:
        raise ValueError("port must be between 0 and 65535")
    if port < 1024:
        return "well-known"
    if port < 49152:
        return "registered"
    return "dynamic"

for p in (22, 8080, 50000):
    print(p, classify_port(p))
```

Trace it by hand first: 22 is below 1024, so "well-known"; 8080 is below 49152, so "registered"; 50000 is not, so "dynamic". Then run it and compare with your prediction. Predicting before running is the habit that builds real understanding.

## Going deeper: idiomatic Python for real tasks

List and dictionary **comprehensions** build collections concisely: `squares = [n * n for n in range(10) if n % 2 == 0]`. Use `with` to manage files so they close even on error, and the standard library before third-party code. For example, count the busiest addresses in a log:

```python
from collections import Counter

def top_sources(path: str, n: int = 5) -> list[tuple[str, int]]:
    with open(path) as log:
        sources = (line.split()[0] for line in log if line.strip())
        return Counter(sources).most_common(n)
```

Handle expected failures with `try` and `except` for specific exception types, not a bare `except`. Isolate each project with a **virtual environment** (`python -m venv .venv`) and record dependencies in a requirements file. Add **type hints** for documentation and tooling, and write small tests with `pytest` or `unittest` before you trust a function; a test that fails first and passes after your change is proof the change works. Format and lint consistently so reviewers read logic, not style.

## Practice

1. Write `is_private_ipv4(address: str) -> bool` using the private ranges from the networking course (use the standard `ipaddress` module).
2. Write a loop that counts how many words in a sentence start with a vowel.
3. Make your function raise a clear error for bad input and test it.

## Common mistake

Copying code you do not understand. Change one thing at a time and predict the result; if you cannot, you have found what to study next.
