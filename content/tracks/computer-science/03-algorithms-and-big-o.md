---
{
  "id": 3,
  "title": "Algorithms and Big-O",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is the Big-O time of binary search?",
      "options": [
        "O(n)",
        "O(n^2)",
        "O(log n)"
      ],
      "answer": 2,
      "explanation": "It halves the search space each step."
    },
    {
      "question": "What must be true to use binary search?",
      "options": [
        "The data is sorted",
        "The data has no duplicates",
        "The data is text"
      ],
      "answer": 0,
      "explanation": "Sorting lets you discard half the data per comparison."
    },
    {
      "question": "If n doubles, how does an O(n^2) algorithm's work change?",
      "options": [
        "It doubles",
        "It becomes about four times larger",
        "It stays the same"
      ],
      "answer": 1,
      "explanation": "Quadratic growth squares the input factor."
    },
    {
      "question": "Which operation is typically O(1) on average?",
      "options": [
        "Scanning an unsorted list",
        "Sorting a list",
        "Hash table lookup"
      ],
      "answer": 2,
      "explanation": "Hash tables give average constant-time lookups."
    },
    {
      "question": "What does a recursive function require to terminate?",
      "options": [
        "A base case",
        "A global variable",
        "A loop"
      ],
      "answer": 0,
      "explanation": "The base case ends the chain of self-calls."
    },
    {
      "question": "What does memoisation do?",
      "options": [
        "Sorts a list",
        "Caches results to avoid recomputing the same subproblem",
        "Encrypts data"
      ],
      "answer": 1,
      "explanation": "It turns exponential recursion into linear time for overlapping subproblems."
    },
    {
      "question": "For coins {1, 3, 4} and amount 6, what does a greedy method give?",
      "options": [
        "2 coins",
        "6 coins",
        "3 coins (4+1+1), while the optimum is 2 (3+3)"
      ],
      "answer": 2,
      "explanation": "Greedy choices are not always optimal."
    }
  ]
}
---

## In plain words

An algorithm is a method, and Big-O tells you how the method copes when the job gets bigger. Finding a name in a phone book by flipping to the middle each time beats reading every page.

## Learn

An **algorithm** is a precise procedure for solving a problem. Two correct algorithms can differ enormously in how the work grows as the input grows, and that difference is what **Big-O notation** describes. It states how the number of steps grows with input size n, ignoring constants and small terms.

Common classes, from fastest-growing-slowest to worst: **O(1)** constant (look up an item in a hash table), **O(log n)** logarithmic (binary search: halve the problem each step), **O(n)** linear (scan a list once), **O(n log n)** (good sorting, such as merge sort), **O(n²)** quadratic (comparing every pair, nested loops), and **O(2ⁿ)** exponential (trying every subset). The difference becomes huge: for n = 1,000,000, an O(log n) search needs about 20 steps, O(n) needs a million, and O(n²) needs a trillion.

Binary search is the classic example. It requires a **sorted** list. Compare the target to the middle element; if smaller, discard the upper half; if larger, discard the lower half; repeat. Searching 1,000,000 sorted items takes at most 20 comparisons.

Other core ideas: **sorting** (and that built-in sorts are better than your own), **recursion** (a function calling itself with a smaller problem, which needs a base case), **greedy** versus **dynamic programming** approaches, and the trade-off between **time and memory**. Always ask what the worst case is, and what the typical case is.

## Worked example

```python
def binary_search(items: list[int], target: int) -> int:
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

Each loop halves the remaining range, so the loop runs about log2(n) times. Try it on a list of 16 numbers and count the iterations for the worst case: 4 or 5.

## Going deeper: sorting, memoisation and when greedy fails

**Merge sort** splits a list in half, sorts each half recursively and merges the sorted halves, giving O(n log n) time at the cost of extra memory; Python's built-in `sorted` uses an adaptive algorithm that is almost always better than writing your own. A sort is **stable** if equal items keep their original order, which matters when sorting by several keys in turn.

Naive recursion can explode: the textbook Fibonacci function recomputes the same values and takes exponential time. **Memoisation** caches results, so `@functools.lru_cache` turns it into linear time with one line. That is the heart of **dynamic programming**: store solutions to overlapping subproblems. Compare it with **greedy** methods, which take the best local choice. For coins {1, 3, 4} and an amount of 6, greedy picks 4 + 1 + 1 (three coins), but the optimum is 3 + 3 (two coins), so a greedy choice is not always optimal. Also consider **space complexity**: an algorithm that is fast but needs enormous memory may not be usable.

## Practice

1. Classify these by Big-O: finding the maximum of a list; checking whether any two items in a list are equal using two nested loops; looking up a dictionary key.
2. Predict how running time changes if n doubles for O(n) and O(n²).
3. Implement a linear search and time it against binary search on 1,000,000 sorted items.

## Common mistake

Optimising before measuring. Big-O guides design, but profile real code before rewriting it, because constants and memory effects matter at small sizes.
