---
{
  "id": 1,
  "title": "What TypeScript is: types, inference and the compiler",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What happens to TypeScript types when the program runs?",
      "options": [
        "They are enforced by the browser",
        "They are converted to comments",
        "They are erased, so only JavaScript remains"
      ],
      "answer": 2,
      "explanation": "Types exist only at compile time and cannot protect against bad external data."
    },
    {
      "question": "What does `let quantity = 3` give quantity as a type?",
      "options": [
        "number, by inference",
        "any",
        "string"
      ],
      "answer": 0,
      "explanation": "The compiler infers the type from the initial value."
    },
    {
      "question": "Which compiler option is the most valuable part of strict mode?",
      "options": [
        "removeComments",
        "strictNullChecks",
        "sourceMap"
      ],
      "answer": 1,
      "explanation": "It stops null and undefined from appearing where a real value is expected."
    },
    {
      "question": "What does the type `string | number` mean?",
      "options": [
        "A value that is both",
        "A string containing a number",
        "A value that is either a string or a number"
      ],
      "answer": 2,
      "explanation": "It is a union of two types."
    },
    {
      "question": "Why is `any` risky?",
      "options": [
        "It disables checking for that value",
        "It makes code slower to type",
        "It is not valid TypeScript"
      ],
      "answer": 0,
      "explanation": "The mistake the checker would have caught shows up at run time instead."
    },
    {
      "question": "What does structural typing mean?",
      "options": [
        "Types must be declared in one file",
        "Compatibility depends on the shape of a type, not its name",
        "Only classes can be types"
      ],
      "answer": 1,
      "explanation": "Two unrelated declarations with the same properties are interchangeable."
    },
    {
      "question": "Which command type-checks without writing JavaScript?",
      "options": [
        "tsc --erase",
        "node --check",
        "tsc --noEmit"
      ],
      "answer": 2,
      "explanation": "Use it in CI so type errors fail the build."
    }
  ]
}
---

## In plain words

TypeScript is JavaScript plus a checker. You describe what kind of value each variable holds, the checker reads your code before it runs and points out mistakes, and then the types are removed and plain JavaScript is what actually runs.

## Learn

TypeScript is a **superset of JavaScript**: valid JavaScript is valid TypeScript. The compiler `tsc` (installed with `npm install --save-dev typescript`) checks types and can emit JavaScript, and your editor runs the same checker as you type. **Types exist only at compile time.** They are erased, so a type cannot be inspected while the program runs and the checker cannot protect you from data that arrives from outside, such as JSON from a server. We return to that in a later lesson.

The basic types are `string`, `number`, `boolean`, `null`, `undefined`, arrays (`number[]`) and `bigint`. You rarely need to write them because of **type inference**: `let quantity = 3` is already known to be a `number`, and assigning a string to it later is an error. Add an annotation (`const price: number = 19.99`) where the compiler cannot infer, such as function parameters. A **union** `string | number` allows either.

Turn on **strict mode**. It is a bundle of checks (`noImplicitAny`, `strictNullChecks` and others) and the most valuable one is `strictNullChecks`, which stops `null` and `undefined` from sneaking into places that expect a real value. Recent `tsc --init` output enables `strict`, but confirm it in your own `tsconfig.json`. Never use the type `any` as a first resort: it switches the checker off for that value and the error you would have seen appears at run time instead.

## Worked example

Save as `first.ts`. Check it with `tsc --noEmit --strict first.ts`, and run the compiled output with Node.

```ts
const price: number = 19.99;
let quantity = 3;
const label: string = `Total: ${(price * quantity).toFixed(2)}`;
console.log(label);
let id: string | number = "A-1";
id = 42;
console.log(typeof id, typeof null, [1, 2, 3].map((n) => n * 2));
```

It prints `Total: 59.97` and then `number object [ 2, 4, 6 ]`. The surprise `typeof null === "object"` is an old JavaScript quirk the type system does not hide. If you add `quantity = "three";` the checker reports that type `string` is not assignable to type `number`, before anything runs.

## Going deeper: how the checker thinks

The checker is **structural**: a type is compatible with another if it has the needed shape, regardless of its name. It is also **flow-sensitive**: after `if (typeof id === "string")` it knows `id` is a string inside the branch. These two ideas explain most of how TypeScript feels. Also note that the checker is intentionally not **sound**: some unsafe things are allowed for convenience (such as casting with `as`), so the types are strong guidance and not a proof. Treat each `as` and each `any` as a place you are overriding the tool and need a good reason.

## Practice

1. Install TypeScript in a folder, run `tsc --init`, and check that strict mode is on.
2. Write a variable, change its type on purpose, and read the error text.
3. Explain why `typeof null` is "object" and how you would test for null properly.
4. Replace an `any` in a small script with a real type.

## Common mistake

Using `any` to make an error go away. The error was true information; fix the type or narrow the value instead.
