---
{
  "id": 4,
  "title": "Generics, utility types and mapped types",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does a generic type parameter allow?",
      "options": [
        "Skipping type checks",
        "Faster compilation",
        "One function to work with many types while keeping each use checked"
      ],
      "answer": 2,
      "explanation": "The compiler infers the parameter from the call."
    },
    {
      "question": "What does Partial<T> do?",
      "options": [
        "Makes every property of T optional",
        "Removes all properties",
        "Makes the type read-only"
      ],
      "answer": 0,
      "explanation": "It is useful for patch or draft objects."
    },
    {
      "question": "What does `T extends { id: number }` mean?",
      "options": [
        "T is exactly an object with id",
        "T must have at least an id property of type number",
        "T is a number"
      ],
      "answer": 1,
      "explanation": "The constraint lets you use id inside the function."
    },
    {
      "question": "What does `as const` do to an object literal?",
      "options": [
        "Makes it a class",
        "Compiles it to a constant",
        "Gives it the narrowest readonly literal types"
      ],
      "answer": 2,
      "explanation": "A value like mode: \"fast\" keeps the literal type."
    },
    {
      "question": "What does keyof T produce?",
      "options": [
        "A union of the property names of T",
        "An array of values",
        "A string"
      ],
      "answer": 0,
      "explanation": "It is the basis of many mapped types."
    },
    {
      "question": "Why derive related types from one source of truth?",
      "options": [
        "It makes the build faster",
        "A change in one place updates every dependent type",
        "It removes the need for tests"
      ],
      "answer": 1,
      "explanation": "The compiler then flags every place that needs attention."
    },
    {
      "question": "What does satisfies do?",
      "options": [
        "Casts the value",
        "Skips checking",
        "Checks a value against a type without widening it"
      ],
      "answer": 2,
      "explanation": "It keeps precise inferred types and still catches mistakes."
    }
  ]
}
---

## In plain words

Generics let one function or type work for many kinds of data while keeping each use fully checked. Utility types build new shapes from existing ones, so you describe a change once instead of copying a type.

## Learn

A **generic** takes a type parameter, written in angle brackets: `function first<T>(items: readonly T[]): T | undefined`. The compiler infers `T` from the call, so `first([10, 20])` is `number | undefined`. A **constraint** limits what `T` may be: `<T extends { id: number }>` allows any type that has an `id`, and inside the function you can use `id` safely. Generic **interfaces** and **aliases** (`type Box<T> = { value: T }`) work the same way. Give type parameters meaningful names beyond `T` when there are several, such as `TItem` and `TKey`.

The standard library provides **utility types**. `Partial<T>` makes every property optional, `Required<T>` the reverse, `Readonly<T>` freezes the type, `Pick<T, K>` and `Omit<T, K>` choose or drop properties, `Record<K, V>` describes a map from keys to values, and `ReturnType<typeof fn>` extracts a function's result type. A **mapped type** transforms every property of a type: `{ [K in keyof T]: string }`. The operator `keyof T` gives the union of property names and `typeof value` gives the type of an existing value, which together let you derive types from data so there is a single source of truth.

`as const` freezes a literal into its narrowest readonly type, so `{ retries: 3, mode: "fast" } as const` has `mode: "fast"` (not `string`). The `satisfies` operator checks a value against a type without widening it, which keeps precise types while still catching mistakes. Do not over-engineer: if a generic signature takes more than a minute to read, a simpler overload or a concrete type is usually better.

## Worked example

```ts
interface Item { id: number; title: string; done: boolean }

type Draft = Partial<Item>;
type Summary = Pick<Item, "id" | "title">;

function update<T extends { id: number }>(list: T[], id: number, patch: Partial<T>): T[] {
  return list.map((x) => (x.id === id ? { ...x, ...patch } : x));
}

function first<T>(items: readonly T[]): T | undefined {
  return items[0];
}

const items: Item[] = [
  { id: 1, title: "Read", done: false },
  { id: 2, title: "Write", done: false },
];
const updated = update(items, 2, { done: true });
console.log(updated.map((i) => i.done));

const config = { retries: 3, mode: "fast" } as const;
type Mode = typeof config.mode;
const m: Mode = "fast";
const sum: Summary = { id: 1, title: "x" };
const empty: Draft = {};
const byId: Record<number, Item> = { 1: items[0]! };
console.log(first([10, 20]), first([] as number[]), m, sum.title, Object.keys(empty).length, byId[1]?.title);
```

It prints `[ false, true ]`, then `10 undefined fast x 0 Read`. `update` keeps the exact element type because `T` is inferred as `Item`, so the patch can only contain properties of `Item`.

## Going deeper: deriving types from one source

A common maintenance trap is writing the same shape three times: an interface, a validation list and a form model. Derive instead: define the data once (as a value with `as const`, or as one interface) and compute the rest with `keyof`, `typeof` and utility types. When a field changes, the derived types change with it and the compiler points at every place that needs updating. Be cautious with deeply recursive conditional types: they slow the checker and produce unreadable errors, and a few clear lines of code beat a clever type.

## Practice

1. Write a generic `groupBy` and use it on an array of items.
2. Use `Omit` to create a type for a new item without its `id`.
3. Use `keyof` to write `getProp<T, K extends keyof T>(obj: T, key: K)` and call it with a wrong key.
4. Replace three copies of a list of statuses with one `as const` array and a derived union.

## Common mistake

Reaching for `any` inside a generic function because the constraint is awkward. Add a constraint, or accept `unknown` and narrow.
