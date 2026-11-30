---
{
  "id": 4,
  "title": "Subqueries, common table expressions and window functions",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is a common table expression?",
      "options": [
        "A permanent table",
        "A named subquery defined with WITH to make a query read in steps",
        "An index"
      ],
      "answer": 1,
      "explanation": "It exists only for the duration of one statement."
    },
    {
      "question": "How do window functions differ from GROUP BY?",
      "options": [
        "They are slower always",
        "They delete rows",
        "They compute over related rows without collapsing them"
      ],
      "answer": 2,
      "explanation": "Each input row still appears in the result."
    },
    {
      "question": "What is the difference between RANK and DENSE_RANK with ties?",
      "options": [
        "RANK leaves gaps after ties, DENSE_RANK does not",
        "They are identical",
        "DENSE_RANK ignores ties"
      ],
      "answer": 0,
      "explanation": "Two rows ranked 1 are followed by 3 for RANK and 2 for DENSE_RANK."
    },
    {
      "question": "Why can NOT IN be dangerous?",
      "options": [
        "It is too slow always",
        "A NULL in the subquery makes the whole condition unknown",
        "It deletes rows"
      ],
      "answer": 1,
      "explanation": "NOT EXISTS handles the case correctly."
    },
    {
      "question": "How do you filter on a window function's result?",
      "options": [
        "Put it in WHERE",
        "Put it in LIMIT",
        "Wrap the query in a CTE or subquery and filter in the outer query"
      ],
      "answer": 2,
      "explanation": "Window functions are evaluated after WHERE."
    },
    {
      "question": "What does SUM(x) OVER (ORDER BY id) compute?",
      "options": [
        "A running total",
        "The grand total on every row only",
        "An average"
      ],
      "answer": 0,
      "explanation": "Each row sums from the first row up to itself."
    },
    {
      "question": "What is a correlated subquery?",
      "options": [
        "A subquery with no FROM",
        "One that refers to the outer query's current row",
        "A subquery that returns many columns"
      ],
      "answer": 1,
      "explanation": "It conceptually runs once per outer row, so check performance."
    }
  ]
}
---

## In plain words

Some questions need an answer to another question first, such as "customers who spent more than average". Subqueries and common table expressions let you build a query in steps, and window functions let you compare each row with its neighbours without collapsing them.

## Learn

A **subquery** is a query inside another. In `WHERE`, `id IN (SELECT customer_id FROM sales WHERE amount > 40)` filters by a set, and `EXISTS (SELECT 1 FROM ...)` tests for the presence of related rows efficiently. A **scalar subquery** returns one value and can be used in a comparison, such as `total > (SELECT AVG(total) FROM totals)`. A **correlated** subquery refers to the outer row and runs conceptually once per row, which can be slow, so check whether a join does the same job. Beware `NOT IN` when the subquery can return NULL: one NULL makes the whole condition unknown and returns no rows; use `NOT EXISTS` instead.

A **common table expression** (CTE) names a subquery with `WITH name AS (...)` so the query reads top to bottom: first define `totals`, then use it. Several CTEs can be chained, and `WITH RECURSIVE` walks hierarchies such as an organisation chart or a category tree. CTEs make long queries understandable; treat them as a readability tool, and remember that whether the database materialises or inlines them differs between systems.

**Window functions** compute over a set of rows related to the current row **without collapsing them** like `GROUP BY` does. The pattern is `function() OVER (PARTITION BY group ORDER BY column)`. `ROW_NUMBER()`, `RANK()` and `DENSE_RANK()` number rows within a partition (the difference matters with ties: RANK leaves gaps, DENSE_RANK does not); `SUM(x) OVER (ORDER BY id)` is a **running total**; `LAG(x)` and `LEAD(x)` read the previous or next row. They run after `WHERE` and `GROUP BY`, so you cannot filter on them directly: wrap the query in a CTE and filter in the outer query. SQLite supports window functions from version 3.25, and PostgreSQL, MySQL 8 and SQL Server support them.

## Worked example

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE sales (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, amount REAL NOT NULL);
INSERT INTO customers (name) VALUES ('Ada'), ('Bo'), ('Cy'), ('Di');
INSERT INTO sales (customer_id, amount) VALUES (1, 45), (1, 89.99), (2, 48), (3, 22.5);

SELECT name FROM customers
WHERE id IN (SELECT customer_id FROM sales WHERE amount > 40) ORDER BY name;

WITH totals AS (
  SELECT customer_id, SUM(amount) AS total FROM sales GROUP BY customer_id
)
SELECT c.name, t.total FROM totals t JOIN customers c ON c.id = t.customer_id
WHERE t.total > (SELECT AVG(total) FROM totals) ORDER BY c.name;

SELECT c.name, s.amount,
  RANK() OVER (ORDER BY s.amount DESC) AS rnk,
  SUM(s.amount) OVER (ORDER BY s.id) AS running
FROM sales s JOIN customers c ON c.id = s.customer_id ORDER BY s.id;

SELECT c.name, s.amount,
  ROW_NUMBER() OVER (PARTITION BY c.id ORDER BY s.amount DESC) AS rn
FROM sales s JOIN customers c ON c.id = s.customer_id ORDER BY c.name, rn;
```

The first query returns Ada and Bo. The second returns only Ada with 134.99, because the average of the three customer totals is about 68.5 and only Ada is above it. The third shows Ada 45.0 rank 3 with running total 45.0, Ada 89.99 rank 1 with 134.99, Bo 48.0 rank 2 with 182.99 and Cy 22.5 rank 4 with 205.49. The last numbers each customer's sales from largest to smallest, so Ada's 89.99 is row 1 and her 45.0 is row 2.

## Going deeper: readability and correctness

Build complex queries incrementally and check the row count at every step. Name CTEs for what they contain (`monthly_totals`, not `t1`). Be careful with window frames: with an `ORDER BY` and no explicit frame, the default frame is "from the start up to the current row, including ties", so a running total over a column with duplicate values jumps by all tied rows at once; add a unique tie-breaker to the `ORDER BY` for a strict running total. Avoid `SELECT *` in production queries, because adding a column later can break consumers. For recursive CTEs always include a termination condition, and test them on a small data set first.

## Practice

1. Find customers whose total spend is above the average using a CTE.
2. Use `NOT EXISTS` to list customers with no sales and explain why `NOT IN` can be unsafe.
3. Use `ROW_NUMBER` with a partition to select each customer's largest sale.
4. Use `LAG` to show each sale's difference from the previous sale.

## Common mistake

Using `NOT IN` against a subquery that may return NULL. It returns nothing; use `NOT EXISTS`.
