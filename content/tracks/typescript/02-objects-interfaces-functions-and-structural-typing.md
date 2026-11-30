---
{
  "id": 2,
  "title": "Objects, interfaces, functions and structural typing",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does a question mark after a property name mean in an interface?",
      "options": [
        "The property is optional and may be undefined",
        "The property is private",
        "The property is a string"
      ],
      "answer": 0,
      "explanation": "You must handle the undefined case when you read it."
    },
    {
      "question": "Why is a variable with extra properties accepted where an interface is expected?",
      "options": [
        "Extra properties are removed automatically",
        "TypeScript is structural and only requires the needed shape",
        "The checker is turned off for variables"
      ],
      "answer": 1,
      "explanation": "Fresh object literals are the exception, to catch typos."
    },
    {
      "question": "What is the difference between unknown and any?",
      "options": [
        "unknown is faster",
        "They are identical",
        "unknown forces you to narrow the value before use"
      ],
      "answer": 2,
      "explanation": "unknown keeps the checker on while any switches it off."
    },
    {
      "question": "What does the non-null assertion `x!` do?",
      "options": [
        "Tells the compiler to treat x as not null or undefined, without checking",
        "Throws if x is null",
        "Converts x to a boolean"
      ],
      "answer": 0,
      "explanation": "It overrides the checker, so you take responsibility for being right."
    },
    {
      "question": "What does `u.email ?? \"none\"` return when email is undefined?",
      "options": [
        "undefined",
        "\"none\"",
        "An empty string"
      ],
      "answer": 1,
      "explanation": "The nullish coalescing operator supplies a fallback only for null or undefined."
    },
    {
      "question": "Does readonly make an object immutable at run time?",
      "options": [
        "Yes, always",
        "Only in strict mode",
        "No, it is checked only at compile time"
      ],
      "answer": 2,
      "explanation": "Use Object.freeze for run-time protection."
    },
    {
      "question": "What is a tuple type?",
      "options": [
        "A fixed-length array with a known type at each position",
        "A type with no members",
        "A class with two methods"
      ],
      "answer": 0,
      "explanation": "For example [number, string]."
    }
  ]
}
---

## In plain words

Most real data is a bundle of named fields. Interfaces and type aliases let you name the shape once, and functions that accept it will tell you exactly what is missing when you pass something wrong.

## Learn

An **interface** describes an object's shape: `interface User { readonly id: number; name: string; email?: string }`. A `?` marks an **optional** property (its type becomes `string | undefined`) and `readonly` stops reassignment. A **type alias** (`type Point = { x: number; y: number }`) can name objects, unions, tuples and function types. Interfaces can be extended and merged, while aliases can name unions; for object shapes either works, so pick one style per project and keep to it.

Because typing is **structural**, a function that expects a `User` accepts any object that has the needed properties, even one created elsewhere with extra properties. The one exception is a **fresh object literal** passed directly, where extra properties are flagged as probable typos (excess property checking). Functions annotate parameter and return types; the return type can usually be inferred but writing it on exported functions documents your intent and keeps accidental changes from leaking out. **Default values** and optional parameters (`greeting = "Hello"`) are supported, and a **tuple** (`[number, string]`) is a fixed-length array with known types per position.

Use `unknown` for values whose type you do not know yet; unlike `any`, the checker forces you to **narrow** them before use. Remember that with `strictNullChecks` an optional field must be handled: `u.email ?? "no email"` supplies a fallback, and `u.email?.length` stops at `undefined`. Prefer `const` and `readonly` to show what does not change, and use `as const` to freeze a literal into its exact narrow type.

## Worked example

```ts
interface User {
  readonly id: number;
  name: string;
  email?: string;
}

type Point = { x: number; y: number };

function describe(u: User): string {
  return `${u.name} <${u.email ?? "no email"}>`;
}

const ada = { id: 1, name: "Ada", extra: true };
console.log(describe(ada));
const pts: Point[] = [{ x: 1, y: 2 }, { x: 3, y: 4 }];
const [first, second]: [Point, Point] = [pts[0]!, pts[1]!];
console.log(first.x + second.y);
function greet(name: string, greeting = "Hello"): string {
  return `${greeting}, ${name}`;
}
console.log(greet("Bo"));
```

The output is `Ada <no email>`, then `5`, then `Hello, Bo`. The `ada` variable has an extra property but is accepted because it is not a fresh literal at the call site. The `!` after `pts[0]` tells the checker you know the element exists; use it sparingly, because it is another place you override the tool.

## Going deeper: interfaces describe, they do not validate

An interface only describes what you believe the object looks like. If a server sends `{"id": "7"}` where you declared `id: number`, nothing stops the wrong type from flowing through your program until it breaks something far away. For data from outside (network, files, user input, `JSON.parse`) accept it as `unknown` and check it at the boundary, as the async lesson shows. Also remember `readonly` is only checked at compile time: it does not make the object immutable at run time unless you also use `Object.freeze`.

## Practice

1. Define an interface for a product with an optional discount and write a function that returns its final price.
2. Pass a fresh object literal with a misspelled property and read the excess property error.
3. Write a tuple type for a coordinate pair and a function that returns one.
4. Replace an `any` parameter with `unknown` and make the code compile again by narrowing.

## Common mistake

Declaring an interface for data that arrives from outside and then trusting it. The declaration documents your expectation; it does not check the data.
