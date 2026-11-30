---
{
  "id": 3,
  "title": "Joins, keys and schema design",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does an INNER JOIN return?",
      "options": [
        "Only rows that match on both sides",
        "All rows from the left table",
        "All rows from both tables"
      ],
      "answer": 0,
      "explanation": "Unmatched rows on either side are dropped."
    },
    {
      "question": "How do you find customers with no sales?",
      "options": [
        "INNER JOIN and filter by NULL",
        "LEFT JOIN sales and filter WHERE the sales id IS NULL",
        "Use DISTINCT"
      ],
      "answer": 1,
      "explanation": "Unmatched left rows have NULL right columns."
    },
    {
      "question": "What is a foreign key?",
      "options": [
        "A key used to encrypt data",
        "A second primary key",
        "A column that refers to another table's primary key"
      ],
      "answer": 2,
      "explanation": "It lets the database enforce valid relationships."
    },
    {
      "question": "What does a CHECK constraint do?",
      "options": [
        "Rejects rows that break a condition such as amount > 0",
        "Speeds up queries",
        "Copies a table"
      ],
      "answer": 0,
      "explanation": "Constraints move data rules into the database."
    },
    {
      "question": "What is needed for a many-to-many relationship?",
      "options": [
        "A column holding a comma-separated list",
        "A junction table with two foreign keys",
        "A larger primary key"
      ],
      "answer": 1,
      "explanation": "Each pairing is one row in the junction table."
    },
    {
      "question": "Why is a comma-separated list in one column a poor design?",
      "options": [
        "SQL forbids text",
        "It uses too much memory",
        "It cannot be indexed, constrained or joined properly"
      ],
      "answer": 2,
      "explanation": "Use a related table instead."
    },
    {
      "question": "What does a join without a matching condition produce?",
      "options": [
        "A cross product of every row pairing",
        "An empty result",
        "An error always"
      ],
      "answer": 0,
      "explanation": "Missing conditions can create enormous results."
    }
  ]
}
---

## In plain words

Good databases store each fact once and connect tables by keys. A join puts related rows side by side so you can ask questions across tables.

## Learn

Instead of repeating a customer's name and city on every order, store customers in one table and refer to them by id. This is **normalisation**: each fact lives in one place, so you update it once and cannot create contradictions. A column that points at another table's primary key is a **foreign key**. Declare it with `REFERENCES`, and add constraints that make bad data impossible: `NOT NULL`, `UNIQUE`, `CHECK (amount > 0)` and `DEFAULT`. Note that SQLite enforces foreign keys only when you turn them on with `PRAGMA foreign_keys = ON` for each connection, whereas PostgreSQL and MySQL's InnoDB enforce them by default.

A **join** combines tables on a condition. An `INNER JOIN` keeps only rows that match on both sides. A `LEFT JOIN` keeps every row from the left table and fills the right side with NULLs when nothing matches, which is how you find the things that have no related rows: `LEFT JOIN ... WHERE right.id IS NULL`. `RIGHT` and `FULL OUTER` joins exist in most databases (SQLite added them in recent versions), but you can always rewrite them as left joins. A join with no matching condition produces a **cross product** of every pairing, which is almost never what you intended and can be enormous.

Put the **join condition in `ON`** and the row filter in `WHERE`, but note that for a left join a filter on the right table written in `WHERE` turns it back into an inner join, because NULL rows are dropped; put that filter in the `ON` clause instead. Use table aliases (`customers c`) and qualify column names (`c.name`) to avoid ambiguity. Choose between one-to-many (a customer has many sales, with the foreign key on the "many" side) and many-to-many (students and courses, which needs a junction table with two foreign keys).

## Worked example

```sql
PRAGMA foreign_keys = ON;
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, city TEXT);
CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  amount REAL NOT NULL CHECK (amount > 0)
);
INSERT INTO customers (name, city) VALUES ('Ada','Oslo'), ('Bo','Rome'), ('Cy','Oslo'), ('Di','Lima');
INSERT INTO sales (customer_id, amount) VALUES (1, 45), (1, 89.99), (2, 48), (3, 22.5);

SELECT c.name, s.amount FROM customers c
INNER JOIN sales s ON s.customer_id = c.id ORDER BY c.name, s.amount;

SELECT c.name, COUNT(s.id) AS n, COALESCE(SUM(s.amount), 0) AS total
FROM customers c LEFT JOIN sales s ON s.customer_id = c.id
GROUP BY c.id ORDER BY c.name;

SELECT c.name FROM customers c
LEFT JOIN sales s ON s.customer_id = c.id WHERE s.id IS NULL;
```

The inner join lists Ada 45.0, Ada 89.99, Bo 48.0 and Cy 22.5, with no row for Di. The left join with grouping lists all four customers, with Di at 0 sales and 0 total. The third query returns Di, the customer with no sales. Inserting a sale for customer 99 would fail with a foreign key error because the pragma is on.

## Going deeper: choosing keys and avoiding design traps

Prefer a **surrogate key** (an integer id) as the primary key, and keep natural identifiers such as email as `UNIQUE` columns, since natural keys change. Avoid storing lists in one column (`'red,green,blue'`): you cannot index, constrain or join them, so use a related table. Avoid the "one big table" with repeated groups of columns (`phone1`, `phone2`, `phone3`). Do not over-normalise either: a read-heavy reporting table can be deliberately denormalised, but do it knowingly and keep a single source of truth. Add indexes on foreign key columns you join or filter on, which the next lessons explain. Always give constraints meaningful names in migrations so errors are readable.

## Practice

1. Design tables for students, courses and enrolments (a junction table) with sensible constraints.
2. Write a query that lists each course with its number of students, including courses with none.
3. Find students who are not enrolled in anything using a left join.
4. Try to insert a row that breaks a `CHECK` and a foreign key, and read the errors.

## Common mistake

Filtering the right table of a `LEFT JOIN` in `WHERE`. It removes the unmatched rows and silently changes the join into an inner join; move that condition into `ON`.
