---
{
  "id": 6,
  "title": "Pro: injection, least privilege, migrations and design review",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the correct defence against SQL injection?",
      "options": [
        "Parameterised queries that send values separately from the SQL text",
        "Removing all quotes from input by hand",
        "Using longer passwords"
      ],
      "answer": 0,
      "explanation": "Placeholders prevent values from being parsed as SQL."
    },
    {
      "question": "Why can a table name not be a bound parameter?",
      "options": [
        "Databases forbid names",
        "Identifiers are part of the query structure, not values",
        "It is too slow"
      ],
      "answer": 1,
      "explanation": "Use an allow-list of known-good names instead."
    },
    {
      "question": "What does least privilege mean for an application database account?",
      "options": [
        "It owns the database",
        "It can create users",
        "It can do only what the application needs, on only the objects it needs"
      ],
      "answer": 2,
      "explanation": "A compromised application then limits the damage."
    },
    {
      "question": "Why make migrations backwards compatible?",
      "options": [
        "Old and new code can run together during a deploy",
        "Migrations run faster",
        "Databases require it"
      ],
      "answer": 0,
      "explanation": "Expand first, then contract after all code has switched."
    },
    {
      "question": "What makes a backup trustworthy?",
      "options": [
        "It is stored on the same disk",
        "Restores are tested regularly",
        "It is compressed"
      ],
      "answer": 1,
      "explanation": "An untested backup may not work when needed."
    },
    {
      "question": "Why is an ORM not automatically safe from injection?",
      "options": [
        "ORMs cannot run queries",
        "ORMs always use string formatting",
        "Raw query and string-building escape hatches can reintroduce it"
      ],
      "answer": 2,
      "explanation": "Audit every place that builds SQL text."
    },
    {
      "question": "What should happen to database errors shown to end users?",
      "options": [
        "Show a generic message and log the details privately",
        "Show the full SQL and stack trace",
        "Hide that an error occurred"
      ],
      "answer": 0,
      "explanation": "Detailed errors help attackers."
    }
  ]
}
---

## In plain words

A database holds the most valuable thing in your system, so professionals design for safe queries, minimal permissions, repeatable schema changes and the ability to recover. This lesson is the checklist.

## Learn

**SQL injection.** If you build a query by pasting user text into it, an attacker can supply text that changes the query's meaning and read, change or delete data. The fix is **parameterised queries** (placeholders such as `?` or `$1`), which send the SQL text and the values separately so values can never become code. Use them for every value, in every language. You cannot parameterise identifiers (table or column names) or keywords, so for those use an allow-list of known-good names, never raw input. Escaping by hand is fragile and an ORM is not automatically safe (raw-query escape hatches reintroduce the problem), so audit those calls.

**Least privilege.** The account your application uses should be able to do only what it needs: typically `SELECT`, `INSERT`, `UPDATE` and `DELETE` on specific tables, not create or drop tables or read other databases. Use separate accounts for migrations, the application, reporting and humans; give read replicas to analysts; never use an administrator account in application code. Keep credentials out of source control, encrypt connections with TLS, and encrypt backups.

**Migrations.** Change the schema with versioned, repeatable scripts kept in version control and run by a tool (Flyway, Liquibase, Alembic, or your framework's migrations), not by hand on production. Make changes **backwards compatible** where possible so old and new code can both run during a deploy: add a column before using it, backfill, switch code, and only later drop the old column (expand and contract). Test migrations on a copy of production-sized data, because a change that is instant on 100 rows can lock a table for minutes on 100 million.

**Reliability and design review.** Take **backups** and, more importantly, **test restores** on a schedule; a backup you have never restored is a hope, not a backup. Decide your recovery targets (how much data you can lose and how long you can be down). Choose the right tool: a relational database for structured, consistent data, and a document, key-value, search or analytics store only when you have a concrete need. Note the dialect differences you will meet (identifier quoting, `LIMIT` versus `TOP`, date functions, `AUTOINCREMENT` versus sequences or identity columns, boolean types).

## Worked example

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE users (name TEXT, role TEXT);
INSERT INTO users VALUES ('ada', 'admin'), ('bo', 'user');
""")
hostile = "x' OR '1'='1"
unsafe = f"SELECT name FROM users WHERE name = '{hostile}'"
print(len(db.execute(unsafe).fetchall()))
print(len(db.execute("SELECT name FROM users WHERE name = ?", (hostile,)).fetchall()))
```

It prints `2` and then `0`. In the unsafe version the quote in the input closes the string and `OR '1'='1'` makes every row match, so both users, including the admin, are returned. In the safe version the entire hostile text is treated as one value that matches no name.

An expand-and-contract migration, as a plain list of steps:

```text
1. Add the new nullable column (fast, compatible with old code)
2. Deploy code that writes both the old and new columns
3. Backfill existing rows in small batches
4. Deploy code that reads only the new column
5. Later, drop the old column in a separate release
```

## Going deeper: thinking like an attacker and an operator

Ask three questions of every query. Who controls each value in it, can any of them change the query's structure, and what is the worst thing the account running it could do? Add defence in depth: validate input types and lengths before they reach the database, return generic error messages to users while logging details privately, and log access to sensitive tables. As an operator, monitor slow queries, connection counts, replication lag and disk space, and rehearse a restore. Plan for **data protection obligations** too: know which columns hold personal data, minimise what you store, and have a process to delete it, because laws and contracts may require this. [Guessing] The exact requirements depend on where you operate, so check with someone qualified.

## Practice

1. Run the injection example and then fix every query in a small program to use placeholders.
2. Write a list of permissions for an application account and a separate migration account.
3. Plan an expand-and-contract migration to rename a column without downtime.
4. Restore a backup of a practice database into a fresh one and check row counts.

## Common mistake

Building SQL with string formatting "just for the table name" and then forgetting to restrict it. Allow-list identifiers; never paste raw input into SQL.
