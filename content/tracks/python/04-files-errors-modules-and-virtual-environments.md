---
{
  "id": 4,
  "title": "Files, errors, modules and virtual environments",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Why use `with open(...) as f`?",
      "options": [
        "The file is closed automatically even if an error occurs",
        "It makes the file read faster",
        "It encrypts the file"
      ],
      "answer": 0,
      "explanation": "A context manager guarantees cleanup on exit from the block."
    },
    {
      "question": "Why is a bare `except:` a bad habit?",
      "options": [
        "It is a syntax error",
        "It hides unrelated bugs and even keyboard interrupts",
        "It runs slower"
      ],
      "answer": 1,
      "explanation": "Catch the specific exception you can actually handle."
    },
    {
      "question": "What does `python3 -m venv .venv` create?",
      "options": [
        "A new Python version",
        "A compressed backup",
        "An isolated environment for one project's packages"
      ],
      "answer": 2,
      "explanation": "Virtual environments keep dependencies for different projects from conflicting."
    },
    {
      "question": "Why add `if __name__ == \"__main__\":` to a script?",
      "options": [
        "So importing the module does not run the script's main code",
        "To make Python start faster",
        "To hide the code"
      ],
      "answer": 0,
      "explanation": "The condition is true only when the file is run directly."
    },
    {
      "question": "Why should you pass `encoding=\"utf-8\"` when opening text files?",
      "options": [
        "It makes files smaller",
        "The default encoding differs between systems",
        "It is required by pathlib"
      ],
      "answer": 1,
      "explanation": "Being explicit avoids data that reads correctly on one machine and garbles on another."
    },
    {
      "question": "What can happen if you save your own file as `json.py`?",
      "options": [
        "Nothing, Python ignores it",
        "It speeds up JSON parsing",
        "It can shadow the standard library module and break imports"
      ],
      "answer": 2,
      "explanation": "The script directory is searched first, so your file may be imported instead of the standard one."
    },
    {
      "question": "What is the purpose of `raise ... from err`?",
      "options": [
        "To keep the original error attached as the cause",
        "To retry the failed operation",
        "To ignore the error"
      ],
      "answer": 0,
      "explanation": "Chaining preserves the underlying traceback for whoever debugs it."
    }
  ]
}
---

## In plain words

Programs read and write files, things go wrong, and code gets split across files and borrowed from other people. This lesson is about doing all three tidily and keeping each project's dependencies separate.

## Learn

Open files with a **context manager** so they always close: `with open(path, encoding="utf-8") as f:`. State the encoding explicitly, because the platform default can differ between machines. Prefer `pathlib.Path` for paths, since `Path("data") / "log.txt"` works on every operating system and has handy methods such as `read_text()`, `exists()` and `glob()`. For structured data, `json` and `csv` are in the standard library.

Handle **exceptions** with `try`, `except`, `else` and `finally`. Catch the *specific* exception you can handle, such as `FileNotFoundError` or `ValueError`, never a bare `except:` that also hides typos and keyboard interrupts. Use `raise` to signal a problem and write a clear message. Let unexpected errors surface with a traceback, which is the most useful debugging information you will ever get.

Every `.py` file is a **module** you can `import`. Guard script entry points with `if __name__ == "__main__":` so importing the file does not run it. Third-party packages come from PyPI via `pip`. Always create a **virtual environment** per project: `python3 -m venv .venv`, activate it, then `pip install requests`. Record versions in `requirements.txt` (`pip freeze > requirements.txt`) or `pyproject.toml`, and keep `.venv` out of version control. Never `sudo pip install` into the system Python.

## Worked example

```python
import json
from pathlib import Path


def load_config(path: Path) -> dict:
    try:
        with path.open(encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError as err:
        raise ValueError(f"{path} is not valid JSON: {err}") from err


if __name__ == "__main__":
    print(load_config(Path("missing.json")))
```

A missing file gives an empty dict, a corrupt file gives a clear `ValueError`, and everything else shows its traceback. The `from err` keeps the original cause visible.

## Going deeper: the import system and reproducibility

Python finds modules by searching `sys.path`, starting with the script's directory, so a local file named `json.py` or `random.py` can shadow the standard library and cause baffling errors. Name your own modules distinctively. For reproducible builds, pin exact versions, and consider hash-checked installs when you deploy. Run tools through the interpreter you mean, as in `python -m pip`, so the package lands in the environment you expect.

## Practice

1. Write a script that reads a text file and prints its line count, with a friendly message if the file does not exist.
2. Create a venv, install one package, and show `pip list` inside and outside it.
3. Add an `if __name__` guard and import your script from another to prove it does not run.
4. Replace a bare `except:` with specific handlers.

## Common mistake

Catching every exception and carrying on silently. A swallowed error becomes a wrong answer later, far from where it began.
