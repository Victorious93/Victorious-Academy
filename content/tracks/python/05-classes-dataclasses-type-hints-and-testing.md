---
{
  "id": 5,
  "title": "Classes, dataclasses, type hints and testing",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does the `@dataclass` decorator generate?",
      "options": [
        "A database table",
        "Methods such as __init__, __repr__ and __eq__",
        "A web form"
      ],
      "answer": 1,
      "explanation": "It removes boilerplate for classes that mostly hold data."
    },
    {
      "question": "How should you give each dataclass instance its own empty list?",
      "options": [
        "items: list = []",
        "items = list",
        "field(default_factory=list)"
      ],
      "answer": 2,
      "explanation": "A shared mutable default would leak between instances; the factory creates a fresh list each time."
    },
    {
      "question": "Are type hints enforced when the program runs?",
      "options": [
        "No, they are checked by external tools such as mypy",
        "Yes, always",
        "Only inside classes"
      ],
      "answer": 0,
      "explanation": "Python ignores annotations at runtime unless a library chooses to read them."
    },
    {
      "question": "What does `frozen=True` do on a dataclass?",
      "options": [
        "Stops the program",
        "Makes instances immutable and hashable",
        "Saves the object to disk"
      ],
      "answer": 1,
      "explanation": "Frozen instances cannot be changed after creation, which also lets them be used as dict keys."
    },
    {
      "question": "What is a good unit test property?",
      "options": [
        "It depends on the previous test",
        "It needs the internet",
        "It is fast, independent and checks one behaviour"
      ],
      "answer": 2,
      "explanation": "Isolated fast tests are trusted and run often."
    },
    {
      "question": "Which tool style describes \"any object with these methods\" without inheritance?",
      "options": [
        "typing.Protocol",
        "global",
        "lambda"
      ],
      "answer": 0,
      "explanation": "Protocols give structural typing, so unrelated classes can satisfy an interface."
    },
    {
      "question": "Why prefer composition over deep inheritance?",
      "options": [
        "Inheritance is not allowed",
        "It keeps coupling low and behaviour easier to change",
        "It is always faster"
      ],
      "answer": 1,
      "explanation": "Objects that hold other objects are easier to test and swap than tall class hierarchies."
    }
  ]
}
---

## In plain words

When data and the rules about it belong together, a class bundles them. Type hints document what your code expects, and tests prove it still works after every change.

## Learn

A **class** defines a new kind of object with attributes (data) and methods (behaviour). `__init__` sets up a new instance, and `self` is the instance. For classes that mainly carry data, use **`@dataclass`**: it generates `__init__`, `__repr__` and `__eq__` for you, `frozen=True` makes instances immutable, and `field(default_factory=list)` is the safe way to give each instance its own list. Prefer **composition** (an object that holds another) over deep inheritance, and use `@property` to expose a computed value without making callers use brackets.

**Type hints** such as `def total(items: list[float]) -> float` are not enforced at runtime. They are documentation that tools can check: run `mypy` or `pyright` and your editor will catch mismatched calls before the program runs. Use `X | None` for optional values and `typing.Protocol` to describe "anything with these methods" without forcing inheritance.

**Testing** turns "it seems to work" into evidence. The standard library has `unittest`, and `pytest` is a popular third-party runner with plainer syntax. Test behaviour, including edge cases such as empty input, and keep tests fast and independent. Name them for what they prove.

## Worked example

```python
import unittest
from dataclasses import dataclass, field


@dataclass
class Cart:
    items: list[tuple[str, float]] = field(default_factory=list)

    def add(self, name: str, price: float) -> None:
        if price < 0:
            raise ValueError("price cannot be negative")
        self.items.append((name, price))

    @property
    def total(self) -> float:
        return round(sum(p for _, p in self.items), 2)


class CartTests(unittest.TestCase):
    def test_total(self):
        cart = Cart()
        cart.add("pen", 1.10)
        cart.add("book", 12.40)
        self.assertEqual(cart.total, 13.5)

    def test_negative_price_rejected(self):
        with self.assertRaises(ValueError):
            Cart().add("bad", -1)


if __name__ == "__main__":
    unittest.main()
```

Run it with `python3 cart_test.py`; both tests pass. Note each `Cart()` gets its own list thanks to `default_factory`.

## Going deeper: equality, hashing and design

Dataclass equality compares fields, so two carts with the same items are equal. A class that defines `__eq__` without `__hash__` becomes unhashable, so it cannot be a dict key or set member; `frozen=True` dataclasses are hashable. Keep classes small, and ask whether a plain function and a dict would do. Python is multi-paradigm, and not everything needs to be a class. When a test is hard to write, treat that as design feedback: the code probably does too much.

## Practice

1. Turn a dict-based record in one of your scripts into a dataclass.
2. Add type hints to three functions and run a type checker if you have one.
3. Write a test for an empty cart and one for an item with price zero.
4. Add a `@property` that returns the average item price, guarding against division by zero.

## Common mistake

Writing tests that only repeat the implementation. A good test states the expected answer independently, so a wrong implementation actually fails it.
