---
{
  "title": "Lab: build a tested log analyser in Python",
  "minutes": 120
}
---

## Goal

Write a small program that reads a log file, counts and ranks sources, stores results in SQLite, and has automated tests. You use binary thinking, Big-O reasoning, data structures and databases together.

## Safety and scope

Use **made-up log data** that you generate yourself. Do not use real logs containing other people's information.

## Steps

1. **Create a project** with `python -m venv .venv` and activate it.
2. **Generate data.** Write `make_log.py` that writes 10,000 lines such as `192.0.2.15 GET /index.html 200` using random addresses from 192.0.2.0/24.
3. **Count.** Write `top_sources(path, n)` using `collections.Counter` and return the top n pairs.
4. **Reason about cost.** In a comment, state the time complexity and why a dictionary beats scanning a list for each line.
5. **Store.** Create an SQLite table `hits(ip TEXT PRIMARY KEY, count INTEGER)`, insert the counts with parameterised queries (never string formatting), and query the top five with SQL.
6. **Test.** Write `test_log.py` with `unittest`: a small known file gives known counts; an empty file gives an empty result; a malformed line is handled without crashing.
7. **Subnet check.** Add a function that uses `ipaddress` to tell whether each address is inside 192.0.2.0/25, and test it with the bitwise AND idea from lesson 1.
8. **Profile.** Time the program on 10,000 and 100,000 lines and write down how the time grew.

## Check your result

- `python -m unittest` passes.
- The SQL result matches the Python result.
- Your timing notes agree with your complexity claim, or you explain why not.

## Clean up

Keep the repository. Delete the generated log files if they are large.
