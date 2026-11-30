---
{
  "id": 3,
  "title": "Lists, dictionaries, sets and comprehensions",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which container gives the fastest membership test for large data?",
      "options": [
        "A list",
        "A tuple",
        "A set"
      ],
      "answer": 2,
      "explanation": "Sets and dicts use hashing, so membership is roughly constant time, while lists scan."
    },
    {
      "question": "What happens after `a = [1, 2]; b = a; b.append(3)`?",
      "options": [
        "Both a and b show [1, 2, 3]",
        "Only b changes",
        "Python raises an error"
      ],
      "answer": 0,
      "explanation": "Both names refer to the same list object."
    },
    {
      "question": "Which of these can be a dict key?",
      "options": [
        "A list",
        "A tuple of numbers",
        "A set"
      ],
      "answer": 1,
      "explanation": "Keys must be hashable, which requires an immutable object; lists and sets are mutable."
    },
    {
      "question": "What does `[n * n for n in range(4)]` produce?",
      "options": [
        "[1, 4, 9, 16]",
        "[0, 2, 4, 6]",
        "[0, 1, 4, 9]"
      ],
      "answer": 2,
      "explanation": "range(4) yields 0 to 3 and each is squared."
    },
    {
      "question": "How do you read a dict key that might be missing without an error?",
      "options": [
        "d.get(key, default)",
        "d[key] always",
        "d.find(key)"
      ],
      "answer": 0,
      "explanation": "The get method returns the default instead of raising KeyError."
    },
    {
      "question": "What does `sorted(data, key=len)` do to `data`?",
      "options": [
        "Sorts data in place",
        "Returns a new list ordered by length and leaves data unchanged",
        "Deletes short items"
      ],
      "answer": 1,
      "explanation": "sorted always returns a new list; the list method sort() is the in-place one."
    },
    {
      "question": "Why is a shallow copy not enough for a list of lists?",
      "options": [
        "Python cannot copy nested data",
        "It copies only the first element",
        "The inner lists are still shared between the copy and the original"
      ],
      "answer": 2,
      "explanation": "Use copy.deepcopy when nested mutable objects must be independent."
    }
  ]
}
---

## In plain words

Real programs hold many values at once. Python has four main containers, and picking the right one makes code shorter and much faster.

## Learn

A **list** is an ordered, changeable sequence: `items = [3, 1, 2]`. A **tuple** is ordered and fixed: `point = (4, 7)`. A **dict** maps keys to values, and since Python 3.7 it remembers insertion order: `ages = {"Ada": 36}`. A **set** holds unique values with no order: `{1, 2, 3}`. Slicing works on sequences, so `items[1:]` gives everything after the first element and `items[::-1]` reverses it.

Choose by the question you ask most. Need to look something up by name? A dict. Need to ask "have I seen this?" A set. Both answer in roughly constant time, while testing `x in some_list` scans every element, which is slow for big lists. Use `dict.get(key, default)` to read a key that may be missing, and `collections.Counter` or `defaultdict` to count and group.

A **comprehension** builds a new container in one readable expression: `[n * n for n in range(10) if n % 2 == 0]`. There are dict and set versions too. Use `sorted(data, key=...)` to order by a rule without changing the original, and prefer iterating directly (`for x in items`) over indexing with `range(len(items))`.

## Worked example

```python
from collections import Counter

words = "to be or not to be that is the question".split()
counts = Counter(words)
print(counts.most_common(2))
unique = sorted(set(words))
print(unique)
lengths = {w: len(w) for w in unique if len(w) > 2}
print(lengths)
squares = [n * n for n in range(6) if n % 2 == 0]
print(squares)
```

This prints `[('to', 2), ('be', 2)]`, then the sorted unique words, then a dict of words longer than two letters, and finally `[0, 4, 16]`.

## Going deeper: aliasing and copies

Because names point at objects, `b = a` for a list makes **one list with two names**. Appending through `b` changes what `a` shows. Make a shallow copy with `a.copy()` or `list(a)` or `a[:]`. A shallow copy still shares nested lists, so for nested structures use `copy.deepcopy`. Also never change a list while looping over it; build a new one with a comprehension instead. Dict keys must be **hashable**, which means immutable types such as strings, numbers and tuples work, but lists do not.

## Practice

1. Count the letters in a sentence with `Counter` and print the top three.
2. Remove duplicates from a list while keeping the first appearance order.
3. Invert a dict that maps names to ages into one that maps ages to lists of names.
4. Show that `b = a` aliases a list and then fix it with a copy.

## Common mistake

Using a list when you keep asking "is this in here?". Switch to a set or dict and the loop that took seconds takes milliseconds.
