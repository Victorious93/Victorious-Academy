---
{
  "title": "Lab: an order summary service with tests",
  "minutes": 120
}
---

## Goal

Build a small command-line Java program that reads a fictional orders file, summarises it with records and streams, runs part of the work concurrently, and has JUnit-style checks and a security review.

## Safety and scope

Use **your own** computer and **fictional** data you create yourself. Use a JDK 17 or newer. Do not read real customer files, do not put secrets in the source, and keep everything in a folder you can delete afterwards. A plain `main` method with assertions is acceptable if you cannot install JUnit.

## Steps

1. **Setup.** Check `java -version` and `javac -version`. Create a folder and a file `orders.csv` with a header and eight fictional rows such as `Ada,Cable,10,4.50`.
2. **Model.** Write a `record Order(String customer, String product, int qty, double unitPrice)` with a method `total()` and a static `parse(String line)` that throws `IllegalArgumentException` with a clear message for a malformed row.
3. **Read.** Use `Files.lines` inside try-with-resources, skip the header, and collect the orders.
4. **Summarise.** Use `groupingBy` and `summingDouble` to print total spend per customer in sorted order, and find the product with the highest quantity using `Optional`.
5. **Sealed result.** Introduce `sealed interface ParseResult permits Ok, Bad` with records for each case, so bad rows are reported and counted instead of crashing the run. Use a pattern-matching `switch` with no default.
6. **Concurrency.** Process the rows with a virtual-thread executor, simulating a 100 ms lookup per row, and compare the time with a sequential loop.
7. **Tests.** Write at least four checks: a valid row, a malformed row, an empty file and the per-customer totals. Use JUnit if you can, or assertions in `main`.
8. **Security review.** List where input enters the program, what you validate, and what would be dangerous if you added a database later (and how a `PreparedStatement` fixes it).

## Check your result

- The per-customer totals match arithmetic you did by hand.
- Removing the `Bad` case from the switch produces a compile error.
- The concurrent run takes roughly one lookup time per batch, not eight times that, and the checks pass.

## Clean up

Delete the compiled `.class` files and the sample data, and keep only the source and tests.
