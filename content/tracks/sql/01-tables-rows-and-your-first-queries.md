---
{
  "id": 1,
  "title": "Tables, rows and your first queries",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does `WHERE stock = NULL` return?",
      "options": [
        "Every row with a missing stock",
        "No rows, because comparing with NULL is never true",
        "An error"
      ],
      "answer": 1,
      "explanation": "Use IS NULL to find missing values."
    },
    {
      "question": "What does COUNT(stock) count?",
      "options": [
        "All rows",
        "Distinct values",
        "Only rows where stock is not NULL"
      ],
      "answer": 2,
      "explanation": "COUNT(*) counts rows, while COUNT(column) skips NULLs."
    },
    {
      "question": "What is guaranteed about row order without ORDER BY?",
      "options": [
        "Nothing",
        "Rows are in insertion order",
        "Rows are sorted by primary key"
      ],
      "answer": 0,
      "explanation": "Always add ORDER BY when order matters."
    },
    {
      "question": "What is a primary key?",
      "options": [
        "The first column of a table",
        "A column or set of columns that uniquely identifies each row",
        "A password for the table"
      ],
      "answer": 1,
      "explanation": "It cannot be duplicated or NULL in a proper design."
    },
    {
      "question": "Which function substitutes a default for NULL?",
      "options": [
        "ISNULL always",
        "DEFAULT",
        "COALESCE"
      ],
      "answer": 2,
      "explanation": "COALESCE(stock, 0) returns 0 when stock is NULL."
    },
    {
      "question": "Why is REAL a poor choice for money?",
      "options": [
        "Binary floating point cannot represent most decimal fractions exactly",
        "It is too small",
        "SQL forbids it"
      ],
      "answer": 0,
      "explanation": "Use integer cents or a DECIMAL type where available."
    },
    {
      "question": "Which clause limits the number of rows returned?",
      "options": [
        "TOP in SQLite",
        "LIMIT",
        "ROWNUM in every database"
      ],
      "answer": 1,
      "explanation": "LIMIT is used by SQLite, PostgreSQL and MySQL, while other databases use different syntax."
    }
  ]
}
---

## In plain words

A relational database stores data in tables, like spreadsheets with strict columns. SQL is the language for asking questions about those tables: which rows match, in what order, and how many.

## Learn

A **table** has named, typed **columns** and holds **rows**. A **primary key** is a column (or set of columns) that uniquely identifies each row. SQL has statements to define structure (`CREATE TABLE`), change data (`INSERT`, `UPDATE`, `DELETE`) and ask questions (`SELECT`). This track uses **SQLite**, a small database that lives in a single file or in memory, because it runs everywhere with no server. The core SQL you learn here transfers to PostgreSQL, MySQL and SQL Server, and we flag the places where dialects differ. Keywords are not case sensitive, but writing them in capitals and ending each statement with a semicolon keeps queries readable.

A basic query reads: `SELECT columns FROM table WHERE condition ORDER BY column LIMIT n;`. **WHERE** filters rows with comparisons (`=`, `<>` or `!=`, `<`, `>`), `AND`, `OR`, `NOT`, `IN (...)`, `BETWEEN` and `LIKE` for patterns (`%` matches any run of characters). **ORDER BY** sorts, ascending by default, `DESC` for descending. Without `ORDER BY` the order of rows is **not guaranteed**, even if it looks stable today.

The concept that trips up almost everyone is **NULL**, which means "unknown or missing", not zero and not an empty string. Any comparison with NULL, including `stock = NULL` and `stock != 0`, yields **unknown**, and `WHERE` keeps only rows where the condition is true, so rows with NULL silently drop out. Test for it with `IS NULL` and `IS NOT NULL`, and substitute a default with `COALESCE(stock, 0)`. Aggregates ignore NULLs: `COUNT(*)` counts rows, but `COUNT(stock)` counts non-null values.

## Worked example

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER
);
INSERT INTO products (name, price, stock) VALUES
  ('Cable', 4.50, 100), ('Switch', 39.00, 12), ('Router', 89.99, NULL), ('Adapter', 7.25, 0);

SELECT name, price FROM products WHERE price < 40 ORDER BY price DESC;
SELECT name FROM products WHERE stock > 0;
SELECT name FROM products WHERE stock IS NULL;
SELECT COUNT(*), COUNT(stock), SUM(stock) FROM products;
SELECT name, COALESCE(stock, 0) FROM products ORDER BY name LIMIT 2;
```

The first query returns Switch (39.0), Adapter (7.25) and Cable (4.5). The second returns only Cable and Switch: Adapter has stock 0 and Router has an unknown stock, so neither is "greater than 0". The third returns Router. The counts are `4, 3, 112`, because one stock value is NULL. The last returns Adapter 0 and Cable 100.

## Going deeper: types and the dialect trap

SQLite uses **flexible typing**: a column's declared type is a preference, and it will store a text value in an integer column without complaint unless you add a `CHECK` constraint or use a `STRICT` table. PostgreSQL and MySQL enforce column types strictly, so SQL that works in SQLite can fail elsewhere. Do not store money in `REAL`, because binary floating point cannot represent most decimal fractions exactly; store whole cents as integers or use a `NUMERIC` or `DECIMAL` type where the database offers one. Likewise dates: SQLite has no date type, so decide on a format (ISO 8601 text such as `2026-11-30`) and stick to it.

## Practice

1. Create a table for books with a title, an author, a year and a nullable rating, and insert six rows.
2. Write a query for books from before 2000 sorted by title, and another for books with no rating.
3. Predict, then run, what `WHERE rating != 5` returns when some ratings are NULL.
4. Use `LIKE` to find titles beginning with a given letter.

## Common mistake

Writing `WHERE stock = NULL`. It never matches; use `IS NULL`.
