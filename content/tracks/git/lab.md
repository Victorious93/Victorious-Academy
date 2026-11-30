---
{
  "title": "Lab: a team workflow on a local server",
  "minutes": 90
}
---

## Goal

Simulate a two-person team on your own machine using a local bare repository as the remote: make commits and branches, resolve a conflict, undo mistakes safely, rewrite your own history, find a bug with bisect, and add a secret-blocking hook.

## Safety and scope

Work only in **throwaway folders** you create yourself, such as a temporary directory, with **fictional** names and data. Use **your own** machine and no real remote or credentials. Never practise `reset --hard`, `clean` or history rewriting in a repository whose work you care about unless you have a backup branch or a copy. Use only fake secrets such as `hunter2`.

## Steps

1. **Server and clones.** Create `server.git` with `git init --bare -b main` and clone it twice as `alice` and `bob`. Set a different author for each using environment variables or local config.
2. **First commits.** In `alice`, create a `README.md`, commit and push. In `bob`, pull and read the log.
3. **Branches.** In `bob`, create a branch `feature`, make two commits, and merge it into `main` with `--no-ff`. Draw the history with `git log --oneline --graph --all`.
4. **Rejected push.** Make both clones commit to `main` and push Bob first. Alice's push should be rejected. Fix it with `git pull --rebase` and push.
5. **Conflict.** Have both edit the same line of `README.md` on different branches, merge, and resolve the conflict by hand. Search the file for leftover markers before you commit.
6. **Undo.** Make a bad commit and remove it with `git revert`. Then, in a copy or on a backup branch, do a `git reset --hard`, and recover with `git reflog`.
7. **History.** Make four "wip" commits on a branch and squash them into one with interactive rebase before merging. Tag the result with an annotated tag.
8. **Bisect.** Add six commits where a test file starts failing at the fourth, then find the first bad commit with `git bisect run`.
9. **Hook.** Add the pre-commit hook from lesson 6 through `core.hooksPath`, prove it blocks a fake password, and explain why CI must repeat the check.

## Check your result

- Alice's final history is a straight line after her rebase, and her rejected push succeeded afterwards.
- No conflict markers remain in any committed file.
- Bisect names the fourth commit, the squashed branch has one commit instead of four, and the hook blocked the fake secret.

## Clean up

Delete the whole practice folder, including `server.git`, `alice` and `bob`. Nothing outside it should have changed; confirm with `git config --global --list` that you did not alter your real settings.
