---
{
  "title": "Lab: add one tool group the careful way and write tool cards",
  "minutes": 100
}
---

## Goal

Add the BlackArch repository to an Arch VM using the project's current instructions, install one small tool group, and document three tools on cards that someone else could use.

## Safety and scope

Use an Arch VM that you own with a snapshot. Treat adding a repository as a trust decision: read before you run. Test tools only against a target you own, on a host-only network.

## Steps

1. **Read first.** Open the BlackArch site and read the current installation instructions. Write down who publishes them, what the script changes, and how its checksum or signature is verified. Do not run anything yet.
2. **Verify and add.** Follow the instructions, verifying as they describe. Record the exact commands and the date.
3. **Survey.** List groups with `pacman -Sg | grep -i blackarch`. Pick one small category. Compare `pacman -Si` sizes of two candidate tools.
4. **Install two or three tools** from that group only. Record disk usage before and after with `df -h`.
5. **Write a card for each tool:** the question it answers, the command you used, how to read the result, one known limit, and where it may legally be used.
6. **Run each tool** against your own target and save the output.
7. **Reflect.** In three sentences, say what you would remove from your toolbox and why.
8. **Plan the exit.** Write the steps to remove the repository, its key and the tools.

## Check your result

- Each card is complete and the saved output matches it.
- You can explain what trusting the repository means for every future update.
- Your removal steps are specific enough to follow later.

## Clean up

Restore the snapshot or follow your removal steps. Keep the cards in your notes.
