---
{
  "id": 5,
  "title": "Rewriting and searching history: rebase, cherry-pick, bisect and tags",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does git rebase do?",
      "options": [
        "Deletes a branch",
        "Replays commits onto a new base, creating new commits",
        "Copies a remote"
      ],
      "answer": 1,
      "explanation": "Hashes change because the parent changes."
    },
    {
      "question": "What is the golden rule of rebasing?",
      "options": [
        "Always rebase main",
        "Never rebase at all",
        "Do not rebase commits others have already based work on"
      ],
      "answer": 2,
      "explanation": "Rebasing replaces commits and breaks other people's copies."
    },
    {
      "question": "What does git bisect do?",
      "options": [
        "Finds the commit that introduced a problem using binary search",
        "Splits a repository in two",
        "Compares two branches"
      ],
      "answer": 0,
      "explanation": "It needs one known-good and one known-bad commit."
    },
    {
      "question": "What does git cherry-pick do?",
      "options": [
        "Deletes a commit",
        "Copies one commit's change onto the current branch as a new commit",
        "Merges two branches"
      ],
      "answer": 1,
      "explanation": "It is useful for porting a fix to a release branch."
    },
    {
      "question": "Which tag type is best for releases?",
      "options": [
        "A lightweight tag with no message",
        "A branch",
        "An annotated tag"
      ],
      "answer": 2,
      "explanation": "Annotated tags store author, date and message."
    },
    {
      "question": "What does `git log -S text` find?",
      "options": [
        "Commits that added or removed that text",
        "Commits by an author named text",
        "Files named text"
      ],
      "answer": 0,
      "explanation": "It is called the pickaxe search."
    },
    {
      "question": "After rebasing your own pushed branch, how should you push?",
      "options": [
        "git push --force",
        "git push --force-with-lease",
        "git pull"
      ],
      "answer": 1,
      "explanation": "It refuses to overwrite work you have not seen."
    }
  ]
}
---

## In plain words

Once you are comfortable undoing mistakes, you can tidy your own history before sharing it and use history as a tool: finding exactly which commit broke something, copying one commit to another branch, and labelling releases.

## Learn

**Rebase** takes commits from one branch and replays them on top of another, creating new commits with new hashes. `git rebase main` run from a feature branch gives a straight history as if you had started from the latest `main`. **Interactive rebase** (`git rebase -i HEAD~4`) lets you reorder, `reword`, `squash` (combine) or `drop` commits, which is how you turn "wip", "fix typo", "fix typo again" into one clear commit. The **golden rule**: only rebase commits that nobody else has based work on, because rebasing replaces them, and everyone else's copy then disagrees with the new history. If a rebase goes wrong, `git rebase --abort` restores the original, and the reflog can bring back the state before it.

**Cherry-pick** (`git cherry-pick <commit>`) copies one commit's change onto the current branch as a new commit, which is how you port a fix to a release branch. Use it sparingly, since duplicated commits make history harder to reason about.

**Bisect** finds the commit that introduced a bug using binary search: you mark a known-good commit and a known-bad one, Git checks out the middle, you test and say good or bad, and after about log2(n) steps it names the first bad commit. With a test script, `git bisect run <command>` does it automatically, treating exit code 0 as good and 1 to 127 (except 125) as bad. For 1,000 commits that is about ten tests. Related tools: `git blame file` shows who last changed each line and in which commit, `git log -S 'text'` finds commits that added or removed that text, and `git log --follow file` follows a file across renames.

**Tags** label a commit permanently, such as a release. An **annotated** tag (`git tag -a v1.0 -m "First release"`) stores a message, author and date and is the right choice for releases; `git describe` names a commit relative to the latest tag. Tags are not pushed by default: use `git push origin v1.0` or `--tags`.

## Worked example

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q -b main hist && cd hist
for n in 1 2 3; do printf 'ok\n' > v.txt; printf "$n\n" >> log.txt; git add .; git commit -qm "c$n"; done
for n in 4 5 6; do printf 'broken\n' > v.txt; printf "$n\n" >> log.txt; git add .; git commit -qm "c$n"; done
git bisect start HEAD HEAD~5 > /dev/null
git bisect run sh -c 'grep -qx ok v.txt' > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
git tag -a v1.0 -m "First release" HEAD~3
git describe --tags
git log -S broken --oneline | tail -1
GIT_SEQUENCE_EDITOR="sed -i '2,3s/^pick/squash/'" GIT_EDITOR=true git rebase -q -i HEAD~3
git log --oneline | head -3
```

Bisect reports the first bad commit in its own output (the wording differs between Git versions, so the script reads the result from `refs/bisect/bad` instead), and the next line prints `c4`, the commit that introduced `broken`. The tag lands on `c3`, so `git describe --tags` prints `v1.0-3-g` followed by an abbreviated hash, meaning three commits after the tag `v1.0`. The `-S` search finds `c4` as the commit that added the word, and the interactive rebase squashes `c5` and `c6` into the `c4` commit, so the final log has the squashed commit on top of `c3`.

## Going deeper: preserving the ability to understand history

History is documentation. Rewrite your own branch before review so each commit is a coherent step that builds and passes tests, which also makes bisect reliable (a commit that does not build wastes a bisect step). Do not rewrite after review has started unless the reviewer agrees, because it makes "what changed since my review" hard to see. Use `git rebase --onto` to move a branch that depends on another. Remember that `git commit --fixup` and `git rebase -i --autosquash` make squashing small fixes quick. After any rebase, push with `--force-with-lease`, never plain `--force`.

## Practice

1. Make four small "wip" commits and squash them into one with interactive rebase.
2. Create a bug on purpose several commits back and find it with `git bisect`, then with `git bisect run`.
3. Cherry-pick one commit from a feature branch onto another branch.
4. Create an annotated tag, push it, and use `git describe`.

## Common mistake

Rebasing a branch other people have already pulled. Their history now disagrees with yours and the cleanup is painful; rebase only your own unshared commits.
