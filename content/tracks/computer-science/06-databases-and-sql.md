---
{
  "id": 6,
  "title": "Databases and SQL",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does the A in ACID stand for?",
      "options": [
        "Atomicity",
        "Availability",
        "Authentication"
      ],
      "answer": 0,
      "explanation": "Atomicity means a transaction either fully succeeds or has no effect."
    },
    {
      "question": "What prevents SQL injection in application code?",
      "options": [
        "Longer passwords",
        "Parameterised queries",
        "Bigger servers"
      ],
      "answer": 1,
      "explanation": "Parameters keep data from being executed as SQL."
    },
    {
      "question": "What does an index do?",
      "options": [
        "Encrypts the table",
        "Deletes duplicates",
        "Speeds up lookups at the cost of storage and write speed"
      ],
      "answer": 2,
      "explanation": "Indexes trade write cost and space for read speed."
    },
    {
      "question": "Which join keeps customers who have no orders?",
      "options": [
        "LEFT JOIN from customers to orders",
        "INNER JOIN",
        "CROSS JOIN only"
      ],
      "answer": 0,
      "explanation": "LEFT JOIN preserves rows from the left table with no match."
    },
    {
      "question": "What links tables in a relational database?",
      "options": [
        "Fonts",
        "Foreign keys",
        "Cables"
      ],
      "answer": 1,
      "explanation": "A foreign key refers to a primary key in another table."
    },
    {
      "question": "What is the N+1 query problem?",
      "options": [
        "A database with N+1 tables",
        "A failed backup",
        "One query for a list followed by one per item"
      ],
      "answer": 2,
      "explanation": "Joins or batching fix it."
    },
    {
      "question": "Which isolation level behaves as if transactions ran one after another?",
      "options": [
        "Serializable",
        "Read committed",
        "Read uncommitted"
      ],
      "answer": 0,
      "explanation": "It is the strictest and most expensive level."
    }
  ]
}
---

## In plain words

A database is a very organised, very strict filing cabinet that many people can use at once without losing or mixing up the papers.

## Learn

A **database** stores data so that many programs can read and change it safely and quickly. **Relational** databases (PostgreSQL, MySQL, SQLite) organise data in **tables** of rows and columns, with **primary keys** identifying rows and **foreign keys** linking tables. **SQL** is the language to query them. **NoSQL** systems (document, key-value, graph, column) trade some relational features for flexibility or scale. There is no universal winner: choose by the shape of your data and the guarantees you need.

Core SQL you should be able to read and write:

```sql
SELECT customers.name, COUNT(orders.id) AS orders
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
WHERE customers.country = 'DE'
GROUP BY customers.id
ORDER BY orders DESC
LIMIT 10;
```

This lists up to ten German customers with their order counts, including customers with zero orders because of the `LEFT JOIN`.

**Transactions** group changes so they succeed or fail together. The **ACID** properties describe their guarantees: **atomicity** (all or nothing), **consistency** (rules preserved), **isolation** (concurrent transactions do not see each other's half-done work) and **durability** (committed data survives crashes). **Indexes** speed lookups at the cost of extra storage and slower writes; a query without a useful index may scan the whole table.

**Security** matters: never build SQL by concatenating user input. Use **parameterised queries** so input can never be interpreted as SQL. Back up and test restores, and give applications least-privilege database accounts.

## Worked example

```python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE hosts (ip TEXT PRIMARY KEY, name TEXT)")
con.execute("INSERT INTO hosts VALUES (?, ?)", ("192.0.2.10", "lab-web"))
for row in con.execute("SELECT * FROM hosts WHERE ip = ?", ("192.0.2.10",)):
    print(row)
```

The `?` placeholders keep data separate from the SQL text.

## Going deeper: design, isolation and performance

**Normalisation** removes redundancy. In first normal form each field holds a single value; in second, every non-key column depends on the whole key; in third, columns depend only on the key and nothing else. A table that repeats a customer's address on every order should be split so the address lives in one place and orders reference the customer. Over-normalising has costs, and read-heavy systems sometimes denormalise deliberately.

Most indexes are **B-trees**, which keep data sorted and find rows in logarithmic time. Check that a query uses an index with `EXPLAIN`. **Isolation levels** define what concurrent transactions can see: *read committed* avoids reading uncommitted data, *repeatable read* keeps a stable view of rows read, and *serializable* behaves as if transactions ran one after another, at the highest cost. A common application bug is the **N+1 query**, where code runs one query to get a list and then one more per item; fix it with a join or a batched query.

Use the right store for the job: key-value for caches, document stores for flexible records, graph databases for relationships, relational databases for consistent structured data. Always back up, test restores, and never grant applications more database privilege than they need.

## Practice

1. Create two tables in SQLite and join them.
2. Add an index and use `EXPLAIN QUERY PLAN` to see the difference.
3. Describe what could go wrong if two bank transfers ran without transactions.

## Common mistake

Building queries with string formatting. This is how SQL injection happens; always parameterise.
