---
{
  "id": 3,
  "title": "Classes, interfaces, records, enums and sealed types",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does a record generate automatically?",
      "options": [
        "Constructor, accessors, equals, hashCode and toString",
        "A database table",
        "A graphical user interface"
      ],
      "answer": 0,
      "explanation": "Records are compact immutable data carriers."
    },
    {
      "question": "Why use a sealed interface with a switch?",
      "options": [
        "It makes the program run faster",
        "The compiler checks that all permitted subtypes are handled",
        "It allows unlimited subclasses"
      ],
      "answer": 1,
      "explanation": "A missing case becomes a compile error."
    },
    {
      "question": "What must you do if you override equals?",
      "options": [
        "Make the class abstract",
        "Add a finalizer",
        "Override hashCode consistently"
      ],
      "answer": 2,
      "explanation": "Hash-based collections rely on equal objects having equal hash codes."
    },
    {
      "question": "Which approach is preferred over deep inheritance?",
      "options": [
        "Composition and interfaces",
        "Copying code",
        "Global variables"
      ],
      "answer": 0,
      "explanation": "Objects that hold other objects are easier to test and change."
    },
    {
      "question": "What is encapsulation?",
      "options": [
        "Compressing a class file",
        "Keeping fields private and exposing behaviour through methods",
        "Encrypting a class"
      ],
      "answer": 1,
      "explanation": "The inside can change without breaking callers."
    },
    {
      "question": "A record contains a mutable List field. Is it fully immutable?",
      "options": [
        "Yes, records are always deeply immutable",
        "Only if the list is empty",
        "No, only the reference is fixed; copy the list defensively"
      ],
      "answer": 2,
      "explanation": "Use List.copyOf in the constructor to make a safe copy."
    },
    {
      "question": "What can an enum have besides its constants?",
      "options": [
        "Fields and methods",
        "Nothing",
        "Only static imports"
      ],
      "answer": 0,
      "explanation": "Enums are full classes with a fixed set of instances."
    }
  ]
}
---

## In plain words

You describe the things in your program with classes. Modern Java adds short ways to write plain data, a fixed set of choices and a closed family of alternatives, and the compiler checks that you handled every one.

## Learn

A **class** bundles fields and methods. Keep fields `private` and expose behaviour through methods; this is **encapsulation**, and it lets you change the inside later without breaking callers. A **constructor** initialises an object, and `this` refers to the current one. **Inheritance** (`extends`) reuses a parent class, but prefer **composition** and **interfaces**: an interface (`interface Shape { double area(); }`) defines a contract that unrelated classes can implement, and interfaces can contain `default` methods.

A **record** (final since Java 16) is a compact immutable data carrier: `record Point(int x, int y) {}` generates the constructor, accessors (`p.x()`), `equals`, `hashCode` and `toString`. An **enum** is a fixed set of named constants and can have fields and methods. A **sealed** interface or class (final since Java 17) lists exactly which types may implement it with `permits`. Since Java 21, **pattern matching for `switch`** lets you switch over the type and the compiler insists that every permitted subtype is covered, so adding a new case makes the incomplete switch fail to compile instead of failing in production.

Every class inherits `equals`, `hashCode` and `toString` from `Object`. If you override `equals`, you must override `hashCode` consistently or hash-based collections break. Records and enums handle this for you. Use `final` on fields and classes wherever you can, because immutable objects are easy to share safely between threads.

## Worked example

```java
public class Shapes {
    sealed interface Shape permits Circle, Rect {}
    record Circle(double r) implements Shape {}
    record Rect(double w, double h) implements Shape {}

    static double area(Shape s) {
        return switch (s) {
            case Circle c -> Math.PI * c.r() * c.r();
            case Rect r -> r.w() * r.h();
        };
    }

    enum Level { LOW, HIGH }

    public static void main(String[] args) {
        Shape c = new Circle(1);
        Shape r = new Rect(2, 3);
        System.out.printf("%.2f %.1f%n", area(c), area(r));
        System.out.println(new Rect(2, 3).equals(r) + " " + r);
        System.out.println(Level.valueOf("HIGH").ordinal());
    }
}
```

It prints `3.14 6.0`, then `true Rect[w=2.0, h=3.0]`, then `1`. Delete the `Rect` case from the switch and the file no longer compiles, which is the point.

## Going deeper: designing for change

Prefer **immutable** types: a record whose components are themselves immutable cannot change after construction, so you can pass it anywhere. Be careful that a record holding a mutable `List` is only shallowly immutable; copy defensively with `List.copyOf`. Use interfaces for dependencies so tests can substitute fakes. Avoid deep hierarchies, and mark a class `final` unless you have designed it for extension, as Effective Java advises. Keep `public` surface small; package-private (no modifier) is a good default.

## Practice

1. Model a payment as a sealed interface with `Card`, `Cash` and `Transfer` records and write a switch over it.
2. Turn a class with four getters and `equals` into a record.
3. Write an enum with a field and a method, such as planets with a mass.
4. Show a bug caused by overriding `equals` without `hashCode`, using a `HashSet`.

## Common mistake

Making every field public or generating a getter and setter for each, which exposes the inside. Expose behaviour, not storage.
