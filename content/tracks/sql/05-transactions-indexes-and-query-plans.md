---
{
  "id": 5,
  "title": "Transactions, indexes and query plans",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does atomicity guarantee?",
      "options": [
        "Queries run faster",
        "Data is encrypted",
        "A transaction's changes all happen or none do"
      ],
      "answer": 2,
      "explanation": "A failure part-way through rolls back the earlier steps."
    },
    {
      "question": "Why keep transactions short?",
      "options": [
        "Long ones hold locks and block other users",
        "SQL limits transaction length",
        "They use more disk"
      ],
      "answer": 0,
      "explanation": "Do the work, commit and release."
    },
    {
      "question": "What does an index do?",
      "options": [
        "Copies the table for backup",
        "Lets the database find matching rows without scanning the whole table",
        "Encrypts a column"
      ],
      "answer": 1,
      "explanation": "The price is extra space and slower writes."
    },
    {
      "question": "Which plan wording suggests an index is used in SQLite?",
      "options": [
        "SCAN table",
        "CREATE",
        "SEARCH using an index"
      ],
      "answer": 2,
      "explanation": "SCAN means the whole table is read."
    },
    {
      "question": "Why can `WHERE lower(name) = 'ada'` fail to use an index on name?",
      "options": [
        "The function hides the indexed column from the index",
        "lower is not valid",
        "Indexes only work on numbers"
      ],
      "answer": 0,
      "explanation": "Use an expression index or store a normalised column."
    },
    {
      "question": "What is the safest way to subtract from a balance concurrently?",
      "options": [
        "Select the balance, compute in code, then update",
        "One atomic UPDATE with a condition on the balance",
        "Update twice"
      ],
      "answer": 1,
      "explanation": "The database applies the change and checks the condition in one step."
    },
    {
      "question": "What does a composite index on (a, b) help with?",
      "options": [
        "Queries filtering only on b",
        "Queries with no filter",
        "Queries filtering on a, or on a and b"
      ],
      "answer": 2,
      "explanation": "The leading column matters."
    }
  ]
}
---

## In plain words

A database must keep your data correct when things go wrong halfway through and when many people use it at once, and it must answer quickly as data grows. Transactions handle the first and indexes handle the second.

## Learn

A **transaction** groups statements so they succeed or fail together. The guarantees are summarised as **ACID**: **atomicity** (all or nothing), **consistency** (constraints hold), **isolation** (concurrent transactions do not see each other's half-finished work) and **durability** (committed data survives a crash). Wrap related changes, such as taking money from one account and adding it to another, in a transaction and use `COMMIT` or `ROLLBACK`. Keep transactions short: a long one holds locks and blocks others. Constraints such as `CHECK (balance >= 0)` let the database reject an invalid result and abort the whole transaction.

**Isolation levels** control what concurrent transactions can observe. The default differs by system: [Certain] PostgreSQL uses READ COMMITTED and MySQL's InnoDB uses REPEATABLE READ, and SQLite serialises writers, so only one write transaction runs at a time. Higher isolation prevents anomalies (such as two transactions both reading a balance and both spending it) at the cost of conflicts you must be ready to retry. For "read, decide, write" logic, either use an atomic statement (`UPDATE ... SET balance = balance - 30 WHERE id = 1 AND balance >= 30`) or lock the row (`SELECT ... FOR UPDATE` in PostgreSQL and MySQL).

An **index** is a separate sorted structure (usually a B-tree) that lets the database jump to matching rows instead of scanning the whole table. Without a useful index a filter on a large table must read every row. Create one on columns you filter, join or sort by: `CREATE INDEX idx_events_user ON events(user_id)`. Indexes are not free: each one slows writes and uses space, so index for real queries, not everything. A **composite index** on `(a, b)` helps queries on `a` or on `a` and `b` but not on `b` alone. Wrapping an indexed column in a function (`WHERE lower(name) = 'ada'`) usually prevents its use. Read plans with `EXPLAIN` (`EXPLAIN QUERY PLAN` in SQLite): `SCAN` means reading the whole table and `SEARCH ... USING INDEX` means the index is used.

## Worked example

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0));
INSERT INTO accounts VALUES (1, 'Ada', 100), (2, 'Bo', 50);
""")


def transfer(src, dst, amount):
    with db:
        db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, dst))
        db.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, src))


transfer(1, 2, 30)
print(db.execute("SELECT balance FROM accounts ORDER BY id").fetchall())
try:
    transfer(1, 2, 500)
except sqlite3.IntegrityError as err:
    print("rolled back:", err)
print(db.execute("SELECT balance FROM accounts ORDER BY id").fetchall())
```

The first print shows `[(70,), (80,)]`. The failed transfer credits Bo first and then fails the `CHECK` when debiting Ada, so the `with db` block rolls everything back: the message names the failed check and the final balances are still `[(70,), (80,)]`. If the credit had been kept, money would have appeared from nowhere.

A second example reads a query plan before and after adding an index:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER, kind TEXT)")
db.executemany("INSERT INTO events (user_id, kind) VALUES (?, ?)", [(i % 1000, "click") for i in range(50000)])


def plan(sql):
    return " | ".join(row[3] for row in db.execute("EXPLAIN QUERY PLAN " + sql, (7,)))


query = "SELECT COUNT(*) FROM events WHERE user_id = ?"
print(plan(query))
db.execute("CREATE INDEX idx_events_user ON events(user_id)")
print(plan(query))
```

The first plan begins with `SCAN` (every row is read) and the second begins with `SEARCH` and mentions `idx_events_user`. The exact wording can vary between SQLite versions.

## Going deeper: measuring instead of guessing

Do not add indexes on a hunch: capture the slow query, read its plan, change one thing, and compare. On large tables look at the **estimated versus actual** row counts in the plan (`EXPLAIN ANALYZE` in PostgreSQL) because stale statistics produce bad plans, and run the database's analyse or vacuum maintenance. Selective columns (many distinct values) benefit most from an index; a boolean column with two values rarely does. Remember that an index can also **enforce uniqueness**, which is why a `UNIQUE` constraint is also a lookup structure. Watch for the **N+1** pattern in application code, where a loop issues one query per row; one join or an `IN` list is far faster.

## Practice

1. Run the transfer example, then change it to debit first and explain what differs when it fails.
2. Create a table with 100,000 rows, time a filter query, add an index, and time it again.
3. Show that a function on an indexed column changes the plan from `SEARCH` to `SCAN`.
4. Rewrite a read-then-write balance update as one atomic `UPDATE` with a condition.

## Common mistake

Reading a value in one statement and writing it back in another with no transaction or lock. Two users can both read the old value; do the arithmetic in one statement.
