---
{
  "title": "Lab: a tested log summariser",
  "minutes": 90
}
---

## Goal

Build a small command-line tool that summarises a web-server-style log, with unit tests, type hints and a virtual environment, then review it for safe habits.

## Safety and scope

Use **synthetic** data that you create yourself and your own computer. Do not run the script on logs that belong to someone else, and do not install packages system-wide. Everything here runs in a virtual environment you can delete afterwards.

## Steps

1. **Environment.** Create a folder, then run `python3 -m venv .venv` and activate it. Check that `python --version` shows Python 3.
2. **Make data.** Create `access.log` with ten fictional lines such as `203.0.113.5 GET /home 200`, `203.0.113.9 GET /missing 404` and `203.0.113.5 POST /login 500`. Use the documentation address range 203.0.113.0/24 so nothing real is involved.
3. **Parser.** Write `parse_line(line: str) -> dict` that returns the ip, method, path and status as a dataclass, raising `ValueError` for malformed lines.
4. **Summary.** Write `summarise(lines)` that uses `Counter` to report requests per status code, the top path and the number of distinct clients, returning a dict rather than printing.
5. **Command line.** Use `argparse` to take a file path, print the summary as JSON, and exit with a friendly message if the file is missing.
6. **Tests.** Write at least four `unittest` tests: a valid line, a malformed line, an empty file and the counts for your sample file.
7. **Review.** Search your code for `eval`, `shell=True`, bare `except:` and mutable defaults. Fix anything you find.
8. **Optional.** Time the summary on 100,000 generated lines with `timeit` and note the result.

## Check your result

- `python -m unittest` reports all tests passing.
- The tool prints valid JSON for the sample file and a clear message, not a traceback, for a missing file.
- Counts match what you worked out by hand from your ten lines.

## Clean up

Deactivate the environment with `deactivate`, delete the `.venv` folder, and keep the source and tests in version control.
