---
{
  "id": 9,
  "title": "Bash scripting you can trust",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does set -u do?",
      "options": [
        "Unlocks the file",
        "Updates the script",
        "Treats use of unset variables as an error"
      ],
      "answer": 2,
      "explanation": "With -u, referencing an unset variable aborts instead of silently expanding to nothing."
    },
    {
      "question": "Why should variables be quoted, as in \"$file\"?",
      "options": [
        "To stop word splitting and pattern expansion on spaces and special characters",
        "To make them faster",
        "Quotes are required by the kernel"
      ],
      "answer": 0,
      "explanation": "Unquoted expansions split on whitespace, which breaks file names containing spaces."
    },
    {
      "question": "What is the purpose of the shebang line?",
      "options": [
        "It makes the file hidden",
        "It names the interpreter used to run the script",
        "It sets permissions"
      ],
      "answer": 1,
      "explanation": "#!/usr/bin/env bash tells the kernel to run the file with Bash."
    },
    {
      "question": "What does pipefail change?",
      "options": [
        "Pipes become faster",
        "Pipes are disabled",
        "A pipeline fails if any command in it fails"
      ],
      "answer": 2,
      "explanation": "Without pipefail, only the last command's status counts."
    },
    {
      "question": "Which tool statically checks shell scripts for common errors?",
      "options": [
        "shellcheck",
        "tar",
        "dmesg"
      ],
      "answer": 0,
      "explanation": "ShellCheck reports quoting problems, bad tests and portability issues."
    },
    {
      "question": "What does cmd1 || cmd2 do?",
      "options": [
        "Runs both at once",
        "Runs cmd2 only if cmd1 fails",
        "Runs cmd2 only if cmd1 succeeds"
      ],
      "answer": 1,
      "explanation": "The OR operator runs the second command when the first returns non-zero."
    },
    {
      "question": "Why should cron jobs log their output?",
      "options": [
        "Logs make jobs faster",
        "Cron requires it",
        "Cron runs without your terminal, so errors are otherwise invisible"
      ],
      "answer": 2,
      "explanation": "Without logging you cannot see why a scheduled job failed."
    }
  ]
}
---

## In plain words

A script is a recipe you write down once so anyone, including you in six months, can cook the same dish the same way. Quotes and error checks are the kitchen safety rules.

## Learn

A shell script is a text file of commands with a first line, the **shebang**, naming its interpreter. Scripts turn a fragile sequence you typed once into a repeatable procedure. The difference between a script that works on your laptop and one you can trust is a short list of habits.

Start every script with:

```bash
#!/usr/bin/env bash
set -euo pipefail
```

`-e` exits on an unhandled error, `-u` treats unset variables as errors, and `pipefail` makes a pipeline fail if any stage fails. They are not perfect, but they turn many silent failures into loud ones.

**Quote your variables.** Write `"$file"`, not `$file`. Unquoted variables are split on whitespace and expanded as patterns, so a file named `my notes.txt` becomes two arguments. Test conditions with `[[ ... ]]`, loop with `for f in ./*.log; do ... done`, and receive arguments as `$1`, `$2` and `"$@"`. Check inputs early and print usage when they are wrong. Run `shellcheck script.sh` if you have it; it finds most quoting mistakes automatically.

## Worked example

```bash
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "usage: $0 <directory>" >&2; exit 2; }
[[ $# -eq 1 && -d $1 ]] || usage

for f in "$1"/*.log; do
  [[ -e $f ]] || continue          # no matches: skip the literal pattern
  gzip -k -- "$f"                  # keep the original
  echo "compressed: $f"
done
```

## Going further: make a script safe to re-run

Good scripts are **idempotent**: running them twice gives the same result as running them once. Check before you change: `mkdir -p` instead of `mkdir`, test whether a line already exists in a file before appending it, and use `ln -sfn` for symlinks. Create temporary files with `mktemp` and clean them up with a **trap**: `trap 'rm -f "$tmp"' EXIT` runs the cleanup even when the script fails. Never hard-code secrets; read them from the environment or a protected file, and keep them out of version control.

Make failure obvious: send errors to stderr (`echo "error" >&2`), exit with a non-zero status, and print the failing command's name. When a script grows past one screen or needs real data structures, consider Python instead; Bash is excellent for glue and poor for complex logic. Finally, **test on a copy**: run the script against a scratch directory with a `--dry-run` flag before pointing it at anything valuable.

## Going deeper: control flow, options and exit codes

Every command returns an **exit status**: 0 means success, anything else means failure, and `$?` holds the last one. `cmd1 && cmd2` runs the second only if the first succeeds, and `cmd1 || cmd2` only if it fails, so `mkdir out || exit 1` is a compact guard. Use `if` with `[[ ]]` tests such as `-f` (file exists), `-d` (directory), `-z` (empty string) and `==` for comparing text.

Use `case` for multiple choices and `getopts` for options:

```bash
while getopts "n" opt; do
  case $opt in
    n) dry_run=1 ;;
    *) echo "usage: $0 [-n] dir" >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
```

A **here-document** feeds a block of text to a command: `cat <<'EOF' > file ... EOF`; quoting the delimiter stops variable expansion. Use arrays for lists: `files=(a.txt "b c.txt")` and expand with `"${files[@]}"`. Schedule scripts with cron and **always log output**, because cron runs without your terminal: `*/10 * * * * /usr/local/bin/check.sh >> /var/log/check.log 2>&1`. Test the script by hand first, with the same environment cron will give it (a minimal PATH).

## Practice

1. Save this as `zip-logs.sh`, run `chmod +x zip-logs.sh`, and test it on a directory containing a file named `two words.log`.
2. Remove the quotes around `"$f"` and watch what happens to that file name.
3. Add a `--dry-run` option that only prints what would be compressed.

## Common mistake

Building commands from untrusted input with `eval` or unquoted variables. If a script ever handles names, URLs or data you did not write, treat that data as hostile text, not as code.
