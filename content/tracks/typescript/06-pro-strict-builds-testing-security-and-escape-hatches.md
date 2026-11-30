---
{
  "id": 6,
  "title": "Pro: strict builds, testing, security and escape hatches",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does noUncheckedIndexedAccess change?",
      "options": [
        "It makes arrays immutable",
        "Index lookups can be undefined, so you must handle them",
        "It speeds up compilation"
      ],
      "answer": 1,
      "explanation": "It catches out-of-range reads that the default allows."
    },
    {
      "question": "Why prefer @ts-expect-error over @ts-ignore?",
      "options": [
        "It is faster",
        "It hides more errors",
        "It reports an error when the suppressed error no longer exists"
      ],
      "answer": 2,
      "explanation": "A stale suppression is flagged instead of lingering."
    },
    {
      "question": "What is a branded type for?",
      "options": [
        "Making values with the same representation, such as ids, non-interchangeable",
        "Adding colours to output",
        "Speeding up checks"
      ],
      "answer": 0,
      "explanation": "Only the validating constructor can produce the brand."
    },
    {
      "question": "Which is the safe way to put untrusted text on a web page?",
      "options": [
        "innerHTML with the string",
        "textContent or a vetted sanitiser",
        "eval"
      ],
      "answer": 1,
      "explanation": "Types do not prevent injection."
    },
    {
      "question": "What should a CI pipeline run for type safety?",
      "options": [
        "Only the unit tests",
        "Nothing, the editor checks it",
        "tsc --noEmit as a required step"
      ],
      "answer": 2,
      "explanation": "Type errors should block merges."
    },
    {
      "question": "What is prototype pollution?",
      "options": [
        "Untrusted keys modifying an object's prototype and affecting the whole program",
        "Compiling slowly",
        "A type error"
      ],
      "answer": 0,
      "explanation": "Validate keys and prefer Map or Object.create(null) for arbitrary keys."
    },
    {
      "question": "Why generate types from a schema when possible?",
      "options": [
        "Schemas run faster than code",
        "There is one source of truth instead of hand-copied shapes",
        "It removes the need for validation"
      ],
      "answer": 1,
      "explanation": "The type and the data check cannot drift apart."
    }
  ]
}
---

## In plain words

Professional TypeScript is configured to be strict, checked in CI, tested, and careful about the few places where types stop protecting you. This lesson is the checklist.

## Learn

**Configuration.** `tsconfig.json` decides how strict the checker is and how code is emitted. Beyond `strict`, consider `noUncheckedIndexedAccess` (array and record lookups may be `undefined`), `exactOptionalPropertyTypes`, `noImplicitOverride` and `noFallthroughCasesInSwitch`. Use **project references** or one config per package in a large repository, and keep `skipLibCheck` as an informed trade-off rather than a reflex. Make `tsc --noEmit` a required CI step so type errors block merges, and pair it with a linter (typescript-eslint) for rules the compiler does not enforce, such as floating promises.

**Testing.** Test behaviour with a runner such as Vitest, Jest or Node's built-in test runner, and test the types too where it matters (tools such as `expectTypeOf` or `tsd` assert that a type is what you intended). Test the validation functions with hostile and malformed inputs, since they guard the boundary.

**Escape hatches.** Count and review every `any`, `as`, `!` and `@ts-ignore`. Prefer `@ts-expect-error` with a comment, because it fails when the error disappears and the comment goes stale. Branded types give extra safety for values that share a representation, such as two kinds of id.

**Security.** Types do not stop injection. Never put untrusted text into `innerHTML`; use `textContent`, or sanitise with a vetted library. Never build SQL or shell commands by joining strings. Treat `JSON.parse` output as hostile until validated. Beware of merging untrusted objects into your own (prototype pollution): validate keys and prefer `Object.create(null)` or a `Map` for arbitrary keys. Audit dependencies (`npm audit`), pin versions with a lockfile, and remember that a compromised package runs with your privileges.

## Worked example

A branded type makes ids of different kinds impossible to mix up:

```ts
type UserId = string & { readonly __brand: "UserId" };

function toUserId(s: string): UserId {
  if (!/^u_\d+$/.test(s)) throw new Error("bad id");
  return s as UserId;
}

function load(id: UserId): string {
  return `loading ${id}`;
}

console.log(load(toUserId("u_7")));
try { toUserId("7; DROP TABLE"); } catch (e) { console.log(e instanceof Error && e.message); }
// load("u_7"); // error: Argument of type 'string' is not assignable to parameter of type 'UserId'.
```

It prints `loading u_7` and then `bad id`. The only place that creates a `UserId` is the validating function, so every `UserId` in the program has passed the check.

A starting `tsconfig.json` for a strict project (check your tool's documentation for the module settings that fit your runtime):

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "target": "ES2022",
    "skipLibCheck": true
  }
}
```

## Going deeper: migrating a JavaScript codebase

Migrate gradually. Add `allowJs` and `checkJs`, rename files one at a time, and begin with the leaves of the dependency graph. Tighten the config in steps and record the remaining `any` count so progress is visible. Give the types a home near the data they describe, and generate types from a single source (an OpenAPI document, a database schema or a validation schema) where one exists, instead of hand-copying. Resist large type-level programs; they are hard to debug and slow the editor, and the next person must read them.

## Practice

1. Turn on `noUncheckedIndexedAccess` in a small project and fix what it finds.
2. Replace one `as` cast with a real validation function.
3. Write a branded type for an email address with a validating constructor.
4. Search a project for `innerHTML` and string-built queries and decide what to replace.

## Common mistake

Suppressing an error with `@ts-ignore` and moving on. Use `@ts-expect-error` with an explanation, and plan to remove it.
