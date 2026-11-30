---
{
  "title": "Lab: an inventory model with sealed results and coroutines",
  "minutes": 90
}
---

## Goal

Build a small inventory program in Kotlin that models results with sealed types, summarises data with collection operations, and fetches two fictional prices concurrently with coroutines, with at least three tests.

## Safety and scope

Use your **own** computer and fictional data only. Any editor or IDE with a Kotlin setup works, or the online Kotlin Playground for the first steps. Coroutines and tests need the `kotlinx-coroutines` dependencies, so use a Gradle or IntelliJ project rather than the playground for those steps. Do not call real services; simulate network delay with `delay`.

## Steps

1. **Project.** Create a new Kotlin JVM project in IntelliJ IDEA (or a Gradle project) and confirm `println("ready")` runs.
2. **Data.** Declare `data class Item(val sku: String, val name: String, val qty: Int, val price: Double)` and a list of five fictional items.
3. **Null safety.** Write `fun findItem(sku: String): Item?` and a caller that uses `?:` to produce a friendly message when it is missing. Use no `!!`.
4. **Sealed result.** Define `sealed interface StockResult` with `InStock(item)`, `LowStock(item)` and `OutOfStock(sku)` and a `when` that reports each, with no `else` branch.
5. **Collections.** Use `groupBy`, `sumOf` and `filter` to print total stock value and the names of items with quantity below three.
6. **Coroutines.** Write two `suspend` functions that `delay` for 200 ms and return a price. Run them with `async` inside `runBlocking` and time the pair.
7. **Flow.** Emit the item names as a `flow`, apply `map { it.uppercase() }`, and collect them.
8. **Tests.** Write three tests with `kotlin.test` for the sealed classification, an empty list and the total value. Use `runTest` for one suspend function.

## Check your result

- The total stock value matches a calculation done by hand.
- The pair of 200 ms fetches takes roughly 200 ms, not 400 ms.
- Removing a case from the `when` over `StockResult` produces a compile error, which proves the exhaustiveness check.

## Clean up

Remove any build output folders from version control, keep the source and tests, and delete the project if it was a throwaway exercise.
