---
{
  "id": 2,
  "title": "Swift essentials: optionals, value types, enums and protocols",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does `String?` mean in Swift?",
      "options": [
        "A string that is always empty",
        "A string that may be nil",
        "A mutable string"
      ],
      "answer": 1,
      "explanation": "Optionals make the possibility of a missing value part of the type."
    },
    {
      "question": "What does `guard let x = optional else { return }` do?",
      "options": [
        "Forces the unwrap",
        "Creates a new class",
        "Unwraps x for the rest of the scope or exits early if it is nil"
      ],
      "answer": 2,
      "explanation": "guard keeps the success path flat and unindented."
    },
    {
      "question": "What happens when you assign a struct to another variable?",
      "options": [
        "A copy is made",
        "Both names refer to one instance",
        "Nothing, it is not allowed"
      ],
      "answer": 0,
      "explanation": "Structs are value types."
    },
    {
      "question": "Which is a reference type?",
      "options": [
        "A struct",
        "A class",
        "An enum"
      ],
      "answer": 1,
      "explanation": "Classes are shared by reference, so changes through one name are seen through the other."
    },
    {
      "question": "What is an enum associated value?",
      "options": [
        "The enum's default colour",
        "A property of the compiler",
        "Extra data attached to a particular case"
      ],
      "answer": 2,
      "explanation": "Cases such as loaded([String]) carry the data that fits that state."
    },
    {
      "question": "Why can a closure that captures self create a problem?",
      "options": [
        "A strong reference cycle can leak memory",
        "Closures cannot access self",
        "It always crashes"
      ],
      "answer": 0,
      "explanation": "Use a weak capture where an object owns a closure that refers back to it."
    },
    {
      "question": "What does the nil-coalescing operator ?? do?",
      "options": [
        "Compares two optionals",
        "Supplies a default when the left side is nil",
        "Throws an error"
      ],
      "answer": 1,
      "explanation": "name ?? \"Guest\" uses Guest only when name is nil."
    }
  ]
}
---

## In plain words

Swift is designed to catch mistakes before the app runs. Its main safety ideas are that a value that might be missing must say so, that copying data is safe by default, and that you describe behaviour through small contracts called protocols.

## Learn

Declare constants with `let` and variables with `var`; prefer `let`. Types are inferred but strict, so `let n = 3` is an `Int` and mixing it with a `Double` needs an explicit conversion. Strings interpolate with `"Hello, \(name)"`.

**Optionals** make absence explicit. `String?` is either a string or `nil`; a plain `String` can never be nil. Unwrap safely with `if let name = optionalName { ... }`, `guard let name = optionalName else { return }` (which exits early and keeps the happy path unindented), the nil-coalescing operator `optionalName ?? "Guest"`, or optional chaining `user?.address?.city`. The force-unwrap `!` crashes at runtime if the value is nil, so use it only where nil would be a programming error you can justify.

Swift has **structs** and **classes**. Structs and enums are **value types**: assigning or passing one makes an independent copy. Classes are **reference types**: two variables can point at the same instance. The standard library's `Array`, `Dictionary` and `String` are structs, and SwiftUI views are structs, so default to structs and use a class when you need shared identity or inheritance. **Enums** can carry **associated values**: `enum LoadState { case idle, loading, loaded([String]), failed(String) }`, and a `switch` over one must cover every case.

A **protocol** defines requirements, and types of any kind can conform, so you can write functions over "anything that is `Identifiable`" or `Codable`. **Extensions** add methods to existing types. **Closures** are anonymous functions, as in `names.map { $0.uppercased() }`. **Errors** are values that a function marks with `throws` and callers handle with `do { try ... } catch { ... }`. Memory is managed by **ARC**, which counts references; a closure that captures `self` strongly can create a retain cycle, so use `[weak self]` where an object owns a closure that refers back to it.

## Worked example

```swift
enum LoadState {
    case idle
    case loaded([String])
    case failed(String)
}

func describe(_ state: LoadState) -> String {
    switch state {
    case .idle: return "nothing yet"
    case .loaded(let items): return "\(items.count) items"
    case .failed(let message): return "error: \(message)"
    }
}

struct Point { var x: Int; var y: Int }

let a = Point(x: 1, y: 2)
var b = a
b.x = 9
print(a.x, b.x)

let name: String? = nil
print(name ?? "Guest")
print(describe(.loaded(["a", "b"])))
```

This prints `1 9` (the copy did not change the original), then `Guest`, then `2 items`. This has not been compiled here.

## Going deeper: why value semantics matter

Value types remove a whole class of bugs in which one part of a program changes data another part is using. Swift implements copy-on-write for its collections, so copying a large array is cheap until one copy is changed. When you do need a class, mark it `final` unless you plan to subclass it, which helps the compiler optimise and makes intent clear. Prefer composition and protocols over inheritance hierarchies.

## Practice

1. Write a function that takes a `String?` and returns its trimmed length or zero, using `guard let`.
2. Define an enum with associated values and a `switch` that handles every case.
3. Copy a struct and a class instance, change the copy, and explain the different results.
4. Write a throwing function and call it with `do` and `catch`.

## Common mistake

Using `!` to make a compiler complaint go away. It turns a compile-time reminder into a runtime crash; unwrap with `if let` or `guard let`.
