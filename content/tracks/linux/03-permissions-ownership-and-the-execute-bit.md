---
{
  "id": 3,
  "title": "Permissions, ownership and the execute bit",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the numeric value of rwxr-x---?",
      "options": [
        "750",
        "755",
        "640"
      ],
      "answer": 0,
      "explanation": "Owner rwx = 7, group r-x = 5, others --- = 0."
    },
    {
      "question": "What does the x permission mean on a directory?",
      "options": [
        "You can delete the directory",
        "You can enter it and access items inside by name",
        "You can rename it"
      ],
      "answer": 1,
      "explanation": "Execute on a directory is the traverse permission. Without it you cannot reach files within."
    },
    {
      "question": "A script shows -rw-r--r-- and ./script fails with Permission denied. What is the direct fix?",
      "options": [
        "chmod 000 script",
        "Reboot",
        "chmod u+x script"
      ],
      "answer": 2,
      "explanation": "The file lacks an execute bit. Adding it for the owner lets the kernel run it directly."
    },
    {
      "question": "Why is chmod 777 usually the wrong fix?",
      "options": [
        "It gives every user full write access instead of the specific access required",
        "It is not valid syntax",
        "It only works on directories"
      ],
      "answer": 0,
      "explanation": "Granting everyone write access removes protection and often creates a security problem."
    },
    {
      "question": "Which command changes the owner of a file?",
      "options": [
        "chmod",
        "chown",
        "chgrp -x"
      ],
      "answer": 1,
      "explanation": "chown changes owner (and optionally group). chmod changes permission bits."
    },
    {
      "question": "With a umask of 022, what permissions does a newly created file normally get?",
      "options": [
        "777",
        "600",
        "644"
      ],
      "answer": 2,
      "explanation": "The default of 666 minus 022 gives 644."
    },
    {
      "question": "What does the sticky bit on /tmp do?",
      "options": [
        "Lets only a file's owner or root delete it",
        "Makes files executable",
        "Encrypts the directory"
      ],
      "answer": 0,
      "explanation": "It prevents users deleting each other's files in a shared writable directory."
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

## Going deeper: umask, special bits and ACLs

New files do not start with arbitrary permissions. The **umask** subtracts permissions from a default of 666 for files and 777 for directories. With the common umask `022`, files become 644 and directories 755; with `077`, files are 600 and directories 700, which is private. Check yours by typing `umask`.

Three **special bits** exist. **setuid** on an executable makes it run as the file's owner rather than the person who started it; `passwd` uses this so ordinary users can change their own password in a root-owned file. **setgid** on a directory makes new files inherit the directory's group, which is useful for shared project folders. The **sticky bit** on a directory lets only a file's owner, the directory's owner or root delete it; `/tmp` shows it as `drwxrwxrwt`. Setuid programs are a classic security focus: audit them with `find / -perm -4000 -type f 2>/dev/null` and know why each one exists.

When owner, group and others are too coarse, **ACLs** add per-user entries: `setfacl -m u:casey:rw file` and `getfacl file`. Use them sparingly; a simple group is easier to understand. And be careful with recursive changes: `chmod -R` on a directory tree sets files and directories alike, so prefer `find dir -type d -exec chmod 755 {} +` and the same for files with their own mode.

## Practice

1. Convert `rw-r-----` to numbers, then check with `chmod` and `stat -c %a file`.
2. Make a directory, remove its `x` bit with `chmod u-x dir`, and try `cd dir`. Restore it afterwards.
3. Explain why `chmod 777` is almost never the right answer.

## Common mistake

Fixing "Permission denied" by making everything world-writable. That removes the protection instead of granting the specific access needed. Work out which user needs which action, then give exactly that.
