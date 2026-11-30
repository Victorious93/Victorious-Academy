---
{
  "title": "Lab: a typed, validated task tracker",
  "minutes": 120
}
---

## Goal

Build a small command-line style TypeScript module that models items with unions and generics, validates JSON from outside, runs async work in parallel, and passes a strict type check and a handful of tests.

## Safety and scope

Use **your own** computer and **fictional** data you create. Install TypeScript locally in a project folder (`npm install --save-dev typescript`) rather than globally. Do not call real services or use real credentials; simulate network calls with a delay function. Keep everything in a folder you can delete.

## Steps

1. **Project.** Create a folder, run `npm init -y`, install TypeScript, run `npx tsc --init`, and confirm `strict` is on. Add `noUncheckedIndexedAccess`.
2. **Model.** Define `interface Item { id: number; title: string; status: Status }` where `Status` is a union of the literals `"open"`, `"doing"` and `"done"`.
3. **Pure functions.** Write `advance(item)` that moves an item to the next status using a `switch` with an exhaustive `never` check, and a generic `update<T extends { id: number }>` that patches one element of a list.
4. **Validation.** Write `isItem(x: unknown): x is Item` and a `parseItems(json: string): Item[]` that throws a clear error for malformed input.
5. **Async.** Write `loadAll` that simulates three 150 ms loads with a delay function and runs them with `Promise.all`; time it and compare with running them sequentially.
6. **Branded id.** Add a branded `ItemId` with a validating constructor and show that passing a plain number is a compile error.
7. **Checks.** Run `npx tsc --noEmit` until clean. Write at least five assertions (a valid item, three malformed inputs, and exhaustive `advance`) as a plain script that exits with an error if any fails.
8. **Review.** Count your `any`, `as` and `!` uses, justify each remaining one, and list where outside data enters the program.

## Check your result

- `tsc --noEmit` reports no errors with strict options on.
- Adding a fourth status to the union makes `advance` fail to compile until you handle it.
- The parallel load takes about 150 ms and every malformed input is rejected with a readable message.

## Clean up

Delete `node_modules` and any compiled output, and keep the source, `tsconfig.json` and the lockfile.
