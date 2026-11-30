---
{
  "id": 2,
  "title": "Aggregating, grouping and CASE",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which clause filters groups after aggregation?",
      "options": [
        "WHERE",
        "LIMIT",
        "HAVING"
      ],
      "answer": 2,
      "explanation": "WHERE runs before grouping and cannot use aggregates."
    },
    {
      "question": "What does `COUNT(DISTINCT customer)` return?",
      "options": [
        "The number of different customers",
        "The number of rows",
        "The largest customer name"
      ],
      "answer": 0,
      "explanation": "DISTINCT removes duplicates before counting."
    },
    {
      "question": "What is the conceptual order of evaluation?",
      "options": [
        "SELECT, FROM, WHERE, ORDER BY",
        "FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY",
        "ORDER BY, FROM, WHERE"
      ],
      "answer": 1,
      "explanation": "Knowing it explains why aliases are not available in WHERE."
    },
    {
      "question": "What must every non-aggregated SELECT column do when using GROUP BY?",
      "options": [
        "Be unique",
        "Be numeric",
        "Appear in the GROUP BY clause"
      ],
      "answer": 2,
      "explanation": "Strict databases reject queries that break this rule."
    },
    {
      "question": "What does 7 / 2 return in SQLite with two integer operands?",
      "options": [
        "3",
        "3.5",
        "4"
      ],
      "answer": 0,
      "explanation": "Cast one side to a real number to get a fraction."
    },
    {
      "question": "What is CASE used for?",
      "options": [
        "Creating tables",
        "Conditional logic inside an expression",
        "Locking rows"
      ],
      "answer": 1,
      "explanation": "It works like an if-else in any part of a query."
    },
    {
      "question": "Why can a join distort a SUM?",
      "options": [
        "Joins delete rows",
        "SUM ignores joined tables",
        "Rows can be duplicated by the join, so values are counted more than once"
      ],
      "answer": 2,
      "explanation": "Aggregate first or count distinct keys."
    }
  ]
}
---

## In plain words

Often you do not want rows, you want answers: how many, how much, which group is biggest. Grouping collapses many rows into one row per group and lets you calculate on each.

## Learn

**Aggregate functions** reduce rows to a value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. With **GROUP BY** they compute one result per group: `SELECT customer, SUM(qty * unit_price) FROM orders GROUP BY customer`. A rule to remember: every column in the `SELECT` list must either appear in `GROUP BY` or be wrapped in an aggregate. SQLite is lenient and lets you break it (returning an arbitrary row's value), while PostgreSQL and MySQL in strict mode reject it, so write the strict form always.

`WHERE` filters rows **before** grouping and `HAVING` filters groups **after** aggregation. You cannot use an aggregate in `WHERE`; use `HAVING SUM(...) > 30`. The order of evaluation is conceptually `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`, which explains most surprises: for instance, a column alias defined in `SELECT` is available in `ORDER BY` but not in `WHERE`. `DISTINCT` removes duplicate rows, and `COUNT(DISTINCT customer)` counts unique values.

**CASE** is SQL's if-else and works inside any expression: `CASE WHEN total >= 100 THEN 'large' WHEN total >= 40 THEN 'medium' ELSE 'small' END`. Use it to bucket values, build conditional sums, or turn codes into labels. Remember that aggregates ignore NULL, so an average over a column with missing values averages only the known ones, which may not be what the question means.

## Worked example

```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer TEXT,
  product TEXT,
  qty INTEGER,
  unit_price REAL
);
INSERT INTO orders (customer, product, qty, unit_price) VALUES
  ('Ada', 'Cable', 10, 4.5), ('Bo', 'Switch', 1, 39), ('Ada', 'Router', 1, 89.99),
  ('Cy', 'Cable', 5, 4.5), ('Bo', 'Cable', 2, 4.5);

SELECT customer, COUNT(*) AS n, SUM(qty * unit_price) AS spent
FROM orders GROUP BY customer
HAVING SUM(qty * unit_price) > 30 ORDER BY spent DESC;

SELECT product, SUM(qty) FROM orders GROUP BY product ORDER BY SUM(qty) DESC;

SELECT customer,
  CASE WHEN SUM(qty * unit_price) >= 100 THEN 'large'
       WHEN SUM(qty * unit_price) >= 40 THEN 'medium'
       ELSE 'small' END AS tier
FROM orders GROUP BY customer ORDER BY customer;

SELECT COUNT(DISTINCT customer) FROM orders;
```

The first query returns Ada with 2 orders and 134.99 spent, then Bo with 2 orders and 48.0; Cy's 22.5 is removed by `HAVING`. The second returns Cable 17, then Switch 1 and Router 1 (their relative order is a tie, which is why you add a second sort key when you need determinism). The third labels Ada large, Bo medium and Cy small. The last returns 3.

## Going deeper: common aggregation errors

**Double counting** is the classic mistake: if you join orders to a table with several rows per order and then `SUM` an order column, each order is counted once per matching row. Aggregate first in a subquery and then join, or count distinct keys. Another trap is **integer division**: in SQLite and PostgreSQL `7 / 2` is `3` when both are integers, so cast one side (`7 * 1.0 / 2`) when you want a fraction. Averages of averages are not the overall average unless group sizes are equal. When a number looks wrong, check the row count at each step before trusting the total.

## Practice

1. Using the orders table, find total quantity per product and the product with the most.
2. Write a `HAVING` query that lists customers with more than one order.
3. Use `CASE` to label each order as bulk (qty at least 5) or single, then count each.
4. Show a case where `AVG(column)` differs from `SUM(column) / COUNT(*)` because of NULLs.

## Common mistake

Putting an aggregate in `WHERE`. Filter rows with `WHERE` and filter groups with `HAVING`.
