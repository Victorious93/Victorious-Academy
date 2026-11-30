---
{
  "title": "Lab: a small shop database, queries, performance and injection",
  "minutes": 120
}
---

## Goal

Design a small shop database in SQLite, query it with joins, aggregates and window functions, prove transactions roll back, measure the effect of an index, and show how parameterised queries stop injection.

## Safety and scope

Use **your own** computer and a **fictional** shop dataset you create, in an in-memory or throwaway SQLite database. Python 3 with its built-in `sqlite3` module is enough. Never run the injection exercise against a real or shared system; it is only for the practice database you create. Do not load real customer data.

## Steps

1. **Schema.** Create `customers`, `products`, `orders` and `order_items` (a junction table) with primary keys, foreign keys, `NOT NULL`, `UNIQUE` and a `CHECK` that quantities are positive. Turn on foreign keys with `PRAGMA foreign_keys = ON`.
2. **Data.** Insert at least 6 customers, 8 products and 15 orders with items. Include one customer with no orders and one product never sold.
3. **Questions.** Write queries for: revenue per customer (including customers with none, shown as 0), the top three products by quantity, customers above average spend, and each customer's largest order using `ROW_NUMBER`.
4. **NULL traps.** Add a nullable `discount` column, then show a query that wrongly drops NULL rows with `!=` and fix it with `IS NOT` or `COALESCE`.
5. **Transaction.** In Python, write a function that places an order (insert the order and its items and reduce stock) inside `with db:`. Force a failure on the last step and show that nothing was saved.
6. **Index.** Generate 100,000 rows in an `events` table, time a filter on an unindexed column, read the plan, add an index, and time it again. Record both times.
7. **Injection.** Write a lookup by customer name that builds SQL with an f-string and show that a hostile input returns everyone. Then rewrite it with a placeholder and show it returns nothing.
8. **Review.** List the permissions an application account would need for this shop and which operations it must not have.

## Check your result

- The revenue query lists the customer with no orders as 0, and totals match a hand calculation on a few rows.
- The forced failure leaves the stock and order tables unchanged.
- The plan changes from `SCAN` to `SEARCH`, the indexed query is faster, and the parameterised version returns zero rows for the hostile input.

## Clean up

Close the connections, delete the database file if you created one, and keep only the schema and query scripts.
