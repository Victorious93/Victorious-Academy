---
{
  "id": 3,
  "title": "Unions, narrowing and exhaustive checks",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is a discriminated union?",
      "options": [
        "A union of only numbers",
        "A union whose members share a literal-typed property that tells them apart",
        "A union with a default value"
      ],
      "answer": 1,
      "explanation": "Switching on the discriminant narrows the entire object."
    },
    {
      "question": "What does assigning the value to a variable of type never in the default branch do?",
      "options": [
        "Throws at run time",
        "Removes the default case",
        "Fails to compile if a union member is unhandled"
      ],
      "answer": 2,
      "explanation": "It is the standard exhaustiveness check."
    },
    {
      "question": "Which test narrows a value of type string | number?",
      "options": [
        "typeof x === \"string\"",
        "x as string",
        "x.length"
      ],
      "answer": 0,
      "explanation": "typeof checks are understood by the checker."
    },
    {
      "question": "What is a type predicate?",
      "options": [
        "A function that returns a type",
        "A function whose true result narrows its argument's type",
        "A comment about types"
      ],
      "answer": 1,
      "explanation": "For example x is User."
    },
    {
      "question": "Why is a cast with `as` not a check?",
      "options": [
        "It throws if the type is wrong",
        "It converts the value",
        "It tells the compiler to trust you and verifies nothing at run time"
      ],
      "answer": 2,
      "explanation": "If you are wrong, the failure happens later."
    },
    {
      "question": "Why model states as a union instead of several optional fields?",
      "options": [
        "Impossible combinations cannot be represented",
        "It uses less memory",
        "Optional fields are not allowed"
      ],
      "answer": 0,
      "explanation": "Each state carries only the data valid in it."
    },
    {
      "question": "What is a literal type?",
      "options": [
        "A type for literal strings only",
        "A type with exactly one value, such as \"circle\"",
        "A type that cannot be exported"
      ],
      "answer": 1,
      "explanation": "Unions of literals replace many stringly-typed flags."
    }
  ]
}
---

## In plain words

Real values come in several kinds. A union lists the kinds, narrowing lets you use each kind safely, and a final check makes the compiler complain if you forget one.

## Learn

A **union type** (`A | B`) says a value is one of several types. You may only use what is common to all of them until you **narrow** it with a test the checker understands: `typeof x === "string"`, `x instanceof Date`, `"radius" in shape`, an equality check, or a truthiness check. A **literal type** such as `"circle"` or `404` is a type with exactly one value, and unions of literals (`"idle" | "loading" | "error"`) replace stringly-typed flags and many enums.

The most useful pattern is the **discriminated union**: each member has a shared property (the discriminant) with a different literal type, such as `kind`. A `switch` on that property narrows the whole object in each branch. Add a `default` branch that assigns the value to a variable of type `never`: if you later add a new member and forget to handle it, the assignment fails to compile. That is **exhaustiveness checking**, and it turns a forgotten case into a build error.

A **type predicate** (`function isUser(x: unknown): x is User`) is a function that narrows its argument when it returns true; you write the check, and the checker trusts you, so make it complete. Prefer small, well-tested predicates at the edges of your program. Use `unknown` for the input and narrow step by step. Avoid casting with `as` to force a type: a cast is not a check, and it hides errors.

## Worked example

```ts
type Shape =
  | { kind: "circle"; r: number }
  | { kind: "rect"; w: number; h: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "rect": return s.w * s.h;
    default: {
      const _exhaustive: never = s;
      return _exhaustive;
    }
  }
}

function parseAge(input: unknown): number {
  if (typeof input === "number" && Number.isInteger(input) && input >= 0) return input;
  if (typeof input === "string" && /^\d+$/.test(input)) return Number(input);
  throw new Error("invalid age");
}

console.log(area({ kind: "circle", r: 1 }).toFixed(2), area({ kind: "rect", w: 2, h: 3 }));
console.log(parseAge("41"), parseAge(7));
try { parseAge(-1); } catch (e) { console.log(e instanceof Error ? e.message : "?"); }
```

It prints `3.14 6`, then `41 7`, then `invalid age`. Add a third shape to the union and the `default` branch stops compiling until you add its case.

## Going deeper: modelling states

Instead of an object with `loading: boolean`, `error?: string` and `data?: T`, which allows contradictory combinations such as "loading with data and an error", model the states as a union: `{ status: "loading" } | { status: "error"; message: string } | { status: "ok"; data: T }`. Each state carries only the data valid in it, so impossible states cannot be written. The same idea works for results (`{ ok: true; value: T } | { ok: false; error: E }`), which avoids throwing exceptions for expected failures. Keep unions small and named; a union of ten loosely related shapes is usually a design smell.

## Practice

1. Model a payment as a discriminated union of card, cash and transfer and write an `amountDue` function with an exhaustive switch.
2. Add a new member to a union and watch the `never` check fail.
3. Write a type predicate for an object with `id` and `name` and test it with good and bad values.
4. Replace a boolean-flags object in a script with a state union.

## Common mistake

Casting with `as` to silence an error. A cast does not check anything; write a real narrowing check or a predicate.
