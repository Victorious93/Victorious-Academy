---
{
  "id": 3,
  "title": "Permissions, ownership and the execute bit",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the numeric value of rwxr-x---?",
      "options": [
        "755",
        "640",
        "750"
      ],
      "answer": 2,
      "explanation": "Owner rwx = 7, group r-x = 5, others --- = 0."
    },
    {
      "question": "What does the x permission mean on a directory?",
      "options": [
        "You can enter it and access items inside by name",
        "You can delete the directory",
        "You can rename it"
      ],
      "answer": 0,
      "explanation": "Execute on a directory is the traverse permission. Without it you cannot reach files within."
    },
    {
      "question": "A script shows -rw-r--r-- and ./script fails with Permission denied. What is the direct fix?",
      "options": [
        "chmod 000 script",
        "chmod u+x script",
        "Reboot"
      ],
      "answer": 1,
      "explanation": "The file lacks an execute bit. Adding it for the owner lets the kernel run it directly."
    },
    {
      "question": "Why is chmod 777 usually the wrong fix?",
      "options": [
        "It is not valid syntax",
        "It only works on directories",
        "It gives every user full write access instead of the specific access required"
      ],
      "answer": 2,
      "explanation": "Granting everyone write access removes protection and often creates a security problem."
    },
    {
      "question": "Which command changes the owner of a file?",
      "options": [
        "chown",
        "chmod",
        "chgrp -x"
      ],
      "answer": 0,
      "explanation": "chown changes owner (and optionally group). chmod changes permission bits."
    }
  ]
}
---

## In plain words

Permissions are the keys on a keyring. Each file says who may read it, who may change it and who may run it, and separate keys exist for the owner, the owner's team and everybody else.

## Learn

Every file has an **owner**, a **group** and three sets of permissions: for the owner (`u`), the group (`g`) and everyone else (`o`). Each set has read (`r`), write (`w`) and execute (`x`). `ls -l` shows them:

```text
-rwxr-x--- 1 alex staff 812 Jan 5 notes.sh
```

The first character is the type (`-` file, `d` directory, `l` link). Then `rwx` for the owner, `r-x` for the group, `---` for others. For a **directory**, `r` lets you list names, `w` lets you create and delete entries inside it, and `x` lets you enter it and reach things within it. That last point surprises beginners: without `x` on a directory you cannot open files inside it even if the files themselves are readable.

Permissions have a numeric form: read is 4, write is 2, execute is 1, added per set. So `rwx` is 7, `r-x` is 5, `---` is 0, and `rwxr-x---` is `750`. Change with `chmod 750 notes.sh` or symbolically with `chmod g-w file`. Change ownership with `chown user:group file` (usually needs root).

## Worked example

```bash
echo 'echo hello' > hi.sh
ls -l hi.sh        # -rw-r--r--  : not executable
./hi.sh            # Permission denied
chmod u+x hi.sh
./hi.sh            # hello
```

The script was always readable text. The execute bit is what lets the kernel run it directly. You could also run `bash hi.sh`, which only needs read permission because Bash is the thing being executed.

## Practice

1. Convert `rw-r-----` to numbers, then check with `chmod` and `stat -c %a file`.
2. Make a directory, remove its `x` bit with `chmod u-x dir`, and try `cd dir`. Restore it afterwards.
3. Explain why `chmod 777` is almost never the right answer.

## Common mistake

Fixing "Permission denied" by making everything world-writable. That removes the protection instead of granting the specific access needed. Work out which user needs which action, then give exactly that.
