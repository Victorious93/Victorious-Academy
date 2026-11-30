---
{
  "id": 4,
  "title": "Collections, generics, lambdas and streams",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which Map implementation keeps its keys sorted?",
      "options": [
        "HashMap",
        "TreeMap",
        "Map.of"
      ],
      "answer": 1,
      "explanation": "TreeMap orders keys by their natural order or a comparator."
    },
    {
      "question": "What happens when you call add on a list created by List.of?",
      "options": [
        "The element is added",
        "The list grows silently",
        "UnsupportedOperationException"
      ],
      "answer": 2,
      "explanation": "Those collections are immutable."
    },
    {
      "question": "When does a stream pipeline actually run?",
      "options": [
        "When a terminal operation such as toList or count is called",
        "When each intermediate operation is written",
        "At compile time"
      ],
      "answer": 0,
      "explanation": "Intermediate operations are lazy."
    },
    {
      "question": "What does generics type erasure mean?",
      "options": [
        "Generics are slower",
        "Type arguments are not available at run time",
        "Lists cannot hold objects"
      ],
      "answer": 1,
      "explanation": "The compiler checks the types and then removes them."
    },
    {
      "question": "Why avoid side effects in stream lambdas?",
      "options": [
        "Lambdas cannot have statements",
        "The compiler forbids them",
        "They cause bugs, especially with parallel streams"
      ],
      "answer": 2,
      "explanation": "Streams are meant to be pure transformations."
    },
    {
      "question": "What does Optional help you avoid?",
      "options": [
        "Unchecked null returns",
        "Compile errors",
        "All exceptions"
      ],
      "answer": 0,
      "explanation": "It makes a possibly missing result explicit."
    },
    {
      "question": "What goes wrong if you mutate a HashMap key after inserting it?",
      "options": [
        "The map becomes immutable",
        "The entry may become unfindable",
        "Nothing, hashing is dynamic"
      ],
      "answer": 1,
      "explanation": "The hash code that placed it no longer matches the key."
    }
  ]
}
---

## In plain words

Almost every program keeps groups of things. Java's collections hold them, generics keep their types straight, and streams let you describe what to do to a group in a few readable lines.

## Learn

The main interfaces are `List` (ordered, duplicates allowed), `Set` (no duplicates) and `Map` (keys to values). The usual implementations are `ArrayList`, `HashSet`, `TreeSet` (sorted) and `HashMap`/`TreeMap`. A `HashMap` gives roughly constant-time lookup but no order; use `LinkedHashMap` to keep insertion order or `TreeMap` for sorted keys. `List.of(...)` and `Map.of(...)` create **immutable** collections, and trying to add to one throws `UnsupportedOperationException`. Choose the interface in declarations (`List<String> names = new ArrayList<>();`) so you can change the implementation later.

**Generics** attach a type to a container, so `List<String>` cannot receive an `Integer` and needs no cast on the way out. They are **erased** at run time, so you cannot ask a `List<String>` its element type while the program runs, and primitives cannot be type arguments (use `Integer`, `Double`). Wildcards (`List<? extends Number>`) express read-only flexibility.

A **lambda** is a short function, `(a, b) -> a + b`, usable wherever an interface with one abstract method is expected, and a **method reference** (`Order::customer`) is shorthand. **Streams** process a collection as a pipeline: `filter`, `map`, `sorted`, `distinct`, then a **terminal** operation such as `toList()`, `collect(...)`, `count()` or `findFirst()`. Nothing runs until the terminal operation. `Collectors.groupingBy` builds maps from a stream. `Optional<T>` represents a maybe-missing result and offers `map`, `orElse` and `ifPresent` instead of null checks.

## Worked example

```java
import java.util.*;
import java.util.stream.*;

public class Collect {
    record Order(String customer, double total) {}

    public static void main(String[] args) {
        List<Order> orders = List.of(new Order("Ada", 30), new Order("Bo", 12.5), new Order("Ada", 20));
        Map<String, Double> byCustomer = orders.stream()
            .collect(Collectors.groupingBy(Order::customer, TreeMap::new, Collectors.summingDouble(Order::total)));
        System.out.println(byCustomer);
        List<String> big = orders.stream().filter(o -> o.total() > 15).map(Order::customer).distinct().toList();
        System.out.println(big);
        Optional<Order> none = orders.stream().filter(o -> o.total() > 100).findFirst();
        System.out.println(none.map(Order::customer).orElse("nobody"));
        Map<String, Integer> counts = new HashMap<>();
        for (String w : "to be or not to be".split(" ")) counts.merge(w, 1, Integer::sum);
        System.out.println(new TreeMap<>(counts));
    }
}
```

The output is `{Ada=50.0, Bo=12.5}`, then `[Ada]`, then `nobody`, then `{be=2, not=1, or=1, to=2}`. The last map is copied into a `TreeMap` only so the printed order is predictable.

## Going deeper: streams are not always the answer

A stream is excellent for transformations and poor for code that needs complex control flow or mutation; a plain loop is often clearer. Never modify the source collection while streaming it, and keep lambdas free of side effects, especially with parallel streams, whose shared mutable state causes bugs. Boxing (`Integer` instead of `int`) costs memory and time, so for large numeric data use `IntStream` and primitive arrays. Remember that `HashMap` needs correct `hashCode` and `equals` on keys, and that mutating a key after inserting it loses the entry.

## Practice

1. Count word frequencies in a sentence with `merge`, then print the top two.
2. Group a list of strings by length with `groupingBy`.
3. Rewrite a loop that filters and transforms a list as a stream, then decide which reads better.
4. Make an immutable list and handle the exception when you try to add to it.

## Common mistake

Calling `get` on an `Optional` without checking, or returning `null` from a method that returns a collection. Return an empty collection or an `Optional`.
