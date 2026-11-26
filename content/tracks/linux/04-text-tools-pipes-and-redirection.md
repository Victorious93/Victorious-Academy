---
{
  "id": 4,
  "title": "Text tools, pipes and redirection",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does the pipe symbol | do?",
      "options": [
        "Writes output to a file",
        "Connects one command's stdout to the next command's stdin",
        "Runs commands in the background"
      ],
      "answer": 1,
      "explanation": "A pipe streams the output of the left command directly into the right command."
    },
    {
      "question": "What is the difference between > and >>?",
      "options": [
        "> appends, >> replaces",
        "No difference",
        "> replaces the file, >> appends"
      ],
      "answer": 2,
      "explanation": "Single > truncates the destination first. Double >> adds to the end."
    },
    {
      "question": "Which command follows a log file as new lines arrive?",
      "options": [
        "tail -f",
        "head -n 0",
        "cut -f"
      ],
      "answer": 0,
      "explanation": "tail -f keeps the file open and prints new lines as they are written."
    },
    {
      "question": "Why does uniq -c usually need sort first?",
      "options": [
        "sort makes the file smaller",
        "uniq only collapses adjacent identical lines",
        "uniq cannot read files"
      ],
      "answer": 1,
      "explanation": "Without sorting, identical lines may not be adjacent, so counts will be wrong."
    },
    {
      "question": "What does 2>&1 accomplish?",
      "options": [
        "Doubles the output",
        "Closes the terminal",
        "Sends stderr to the same destination as stdout"
      ],
      "answer": 2,
      "explanation": "File descriptor 2 is stderr and 1 is stdout. 2>&1 duplicates stdout's destination onto stderr."
    },
    {
      "question": "What is the safest way to build a long pipeline?",
      "options": [
        "Add one stage at a time and inspect the output after each",
        "Write it all at once and run it with sudo",
        "Avoid pipes entirely"
      ],
      "answer": 0,
      "explanation": "Incremental construction makes it obvious which stage produced an unexpected result."
    },
    {
      "question": "What does grep -v do?",
      "options": [
        "Shows version information",
        "Shows lines that do NOT match",
        "Verifies a file"
      ],
      "answer": 1,
      "explanation": "-v inverts the match."
    },
    {
      "question": "Why is find ... -print0 | xargs -0 safer than a plain pipe?",
      "options": [
        "It runs faster only",
        "It hides errors",
        "It handles file names with spaces correctly"
      ],
      "answer": 2,
      "explanation": "Null separators avoid splitting names on whitespace."
    }
  ]
}
---

## In plain words

Pipes are an assembly line. Each small tool does one job on the text it receives and hands the result to the next tool, so you can build a powerful machine from simple parts.

## Learn

The Unix idea that made Linux productive is simple: small programs that each do one thing, connected by text streams. Every process starts with three streams: **stdin** (input), **stdout** (normal output) and **stderr** (errors). The shell lets you rewire them.

- `>` writes stdout to a file, replacing it. `>>` appends.
- `2>` redirects stderr. `2>&1` sends stderr to the same place as stdout.
- `<` feeds a file to stdin.
- `|` (pipe) connects one program's stdout to the next program's stdin.

Core tools: `cat` prints files, `head` and `tail` show the ends (`tail -f` follows a growing log), `grep` filters lines by pattern, `sort` and `uniq` order and count, `cut` and `awk` pick fields, `sed` edits streams, `wc` counts, and `find` locates files. Combined, they answer questions no GUI can.

## Worked example

Which IP addresses failed SSH logins most often? On a system that logs to a file (the path varies by distribution):

```bash
grep "Failed password" /var/log/auth.log \
  | awk '{print $(NF-3)}' \
  | sort | uniq -c | sort -rn | head
```

Read it left to right: keep failure lines, pull one field, sort so duplicates are adjacent, count them, sort by count, show the top ten. Build such pipelines one stage at a time, checking the output after each `|`. The exact field position depends on the log format, so always look at a sample line first.

## Going deeper: patterns and field processing

`grep` takes patterns called **regular expressions**. Useful flags: `-i` ignore case, `-v` invert, `-n` show line numbers, `-r` search directories, `-E` extended syntax. In a pattern, `^` anchors the start of a line, `## Learn

The Unix idea that made Linux productive is simple: small programs that each do one thing, connected by text streams. Every process starts with three streams: **stdin** (input), **stdout** (normal output) and **stderr** (errors). The shell lets you rewire them.

- `>` writes stdout to a file, replacing it. `>>` appends.
- `2>` redirects stderr. `2>&1` sends stderr to the same place as stdout.
- `<` feeds a file to stdin.
- `|` (pipe) connects one program's stdout to the next program's stdin.

Core tools: `cat` prints files, `head` and `tail` show the ends (`tail -f` follows a growing log), `grep` filters lines by pattern, `sort` and `uniq` order and count, `cut` and `awk` pick fields, `sed` edits streams, `wc` counts, and `find` locates files. Combined, they answer questions no GUI can.

## Worked example

Which IP addresses failed SSH logins most often? On a system that logs to a file (the path varies by distribution):

```bash
grep "Failed password" /var/log/auth.log \
  | awk '{print $(NF-3)}' \
  | sort | uniq -c | sort -rn | head
```

Read it left to right: keep failure lines, pull one field, sort so duplicates are adjacent, count them, sort by count, show the top ten. Build such pipelines one stage at a time, checking the output after each `|`. The exact field position depends on the log format, so always look at a sample line first.
 the end, `.` matches any character, and `[0-9]+` matches one or more digits. Try `grep -En '^[a-z]+:' /etc/passwd`.

`awk` splits each line into fields: `awk -F: '{print $1, $3}' /etc/passwd` prints user names and UIDs, using the colon as separator. `sed` edits a stream: `sed 's/old/new/g' file` substitutes every occurrence, and `sed -i` edits in place (keep a backup first with `-i.bak`). `cut -d: -f1` extracts a field, `tr` translates characters, and `sort -u` sorts and removes duplicates.

Two glue tools complete the kit. `tee` writes to a file and still passes output along, which is perfect for saving the middle of a pipeline: `... | tee stage.txt | sort`. `xargs` turns lines of input into arguments: `find . -name "*.tmp" -print0 | xargs -0 rm` deletes safely even with spaces in names. Learn to read pipelines aloud, stage by stage; that is how you debug them.

## Practice

1. Count the files in `/etc`: `ls /etc | wc -l`.
2. Use `find ~ -name "*.txt" -mtime -7` to list text files changed in the last week.
3. Run `ls /nonexistent > out.txt 2> err.txt` and explain what is in each file.

## Common mistake

Using `>` when you meant `>>`, which silently destroys the file you wanted to extend. Get in the habit of `set -o noclobber` while learning, which makes `>` refuse to overwrite existing files.
