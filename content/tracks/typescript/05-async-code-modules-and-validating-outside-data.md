---
{
  "id": 5,
  "title": "Async code, modules and validating outside data",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does an async function always return?",
      "options": [
        "A Promise",
        "The raw value",
        "undefined"
      ],
      "answer": 0,
      "explanation": "await is how the caller reads the value out of it."
    },
    {
      "question": "How do you run two independent async calls in parallel and wait for both?",
      "options": [
        "await a(); await b();",
        "await Promise.all([a(), b()])",
        "a(); b();"
      ],
      "answer": 1,
      "explanation": "Awaiting in sequence runs them one after the other."
    },
    {
      "question": "What does fetch do on an HTTP 404 response?",
      "options": [
        "Rejects with an error",
        "Retries automatically",
        "Resolves normally, so check response.ok"
      ],
      "answer": 2,
      "explanation": "fetch rejects only on network failure."
    },
    {
      "question": "Why is `const user: User = await res.json()` unsafe?",
      "options": [
        "The annotation does not check the data's real shape",
        "json() is slow",
        "User is a reserved word"
      ],
      "answer": 0,
      "explanation": "Validate external data before relying on its type."
    },
    {
      "question": "What is the type of the catch variable in strict mode?",
      "options": [
        "Error",
        "unknown",
        "string"
      ],
      "answer": 1,
      "explanation": "Narrow with instanceof Error before using message."
    },
    {
      "question": "What does Promise.allSettled return?",
      "options": [
        "Only the first result",
        "Only the errors",
        "Every outcome, fulfilled or rejected, without failing early"
      ],
      "answer": 2,
      "explanation": "Use it when each result matters independently."
    },
    {
      "question": "What is a floating Promise?",
      "options": [
        "A promise that is neither awaited nor handled",
        "A promise with no value",
        "A promise created in a loop"
      ],
      "answer": 0,
      "explanation": "Its failure would go unnoticed."
    }
  ]
}
---

## In plain words

Programs wait for networks and files. Promises and `async` functions let you write that waiting in order, and a validation step at the edge makes sure that what arrives really matches your types.

## Learn

A **Promise** represents a value that will exist later. An `async` function always returns a Promise, and `await` pauses that function (not the whole program) until the Promise settles. Type the result as `Promise<T>`. Failures are exceptions inside `await`, so use `try`/`catch`, and a rejected Promise that nobody handles becomes an unhandled-rejection error. To run independent work in parallel, start it first and then await together: `Promise.all([a(), b()])` resolves with all results or rejects on the first failure, while `Promise.allSettled` waits for everything and reports each outcome. Awaiting inside a loop runs steps one after another, which is a common accidental slowdown.

TypeScript uses standard **ES modules**: `export` and `import`, with `import type` for imports used only as types. Module settings in `tsconfig.json` must match how your code actually runs (a bundler, Node ESM or CommonJS), because a mismatch produces errors that look like missing files; check your tool's documentation for the right pair of `module` and `moduleResolution` values.

The most important rule of this lesson is **never trust the type of outside data**. `JSON.parse` returns `any`, and `await response.json()` does the same. Treat it as `unknown`, then validate: write a type predicate for simple shapes or use a schema library for larger ones (Zod, Valibot and others), which can also produce the TypeScript type from the schema so the two never drift apart. Validate at the boundary, once, and the rest of the program can rely on real types. Handle HTTP errors too: `fetch` only rejects on network failure, so check `response.ok` before reading the body.

## Worked example

```ts
async function delay<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

interface ApiUser { id: number; name: string }

function isApiUser(x: unknown): x is ApiUser {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.name === "string";
}

async function main(): Promise<void> {
  const start = Date.now();
  const [a, b] = await Promise.all([delay(200, "a"), delay(200, "b")]);
  console.log(a + b, Date.now() - start < 350);
  const raw: unknown = JSON.parse('{"id": 1, "name": "Ada"}');
  if (isApiUser(raw)) console.log(raw.name);
  const bad: unknown = JSON.parse('{"id": "1"}');
  console.log(isApiUser(bad));
  const results = await Promise.allSettled([delay(10, 1), Promise.reject(new Error("boom"))]);
  console.log(results.map((r) => r.status));
}

main();
```

It prints `ab true`, then `Ada`, then `false`, then `[ 'fulfilled', 'rejected' ]`. The two 200 ms delays overlap, so the pair takes about 200 ms. The predicate rejects the object whose `id` is a string, which an interface alone would never have caught.

## Going deeper: error handling and cancellation

Decide what your functions do on expected failure: throw, or return a result union (`{ ok: true; value: T } | { ok: false; error: string }`). Mixing both styles confuses callers. Remember that `catch (e)` gives an `unknown` in strict mode, so narrow it (`e instanceof Error`) before reading `.message`. For network calls add a **timeout** with `AbortController`, and make retries bounded with back-off. Never leave a floating Promise (a call you neither await nor catch); a lint rule such as `no-floating-promises` finds them, and a silent failure is worse than a loud one.

## Practice

1. Fetch the same data twice in sequence and then in parallel with `Promise.all`, and time both.
2. Write a predicate for an object with an array field and test it with five bad inputs.
3. Use `allSettled` to run three calls where one fails and report each result.
4. Add a response.ok check and a timeout to a fetch wrapper.

## Common mistake

Writing `const data: User = await response.json()`. The annotation is a promise you made, not a check; validate the data first.
