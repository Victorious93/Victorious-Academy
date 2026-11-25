---
{
  "id": 7,
  "title": "Packages and package managers",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does apt update do?",
      "options": [
        "Installs all newer packages",
        "Removes unused packages",
        "Refreshes the list of available packages from repositories"
      ],
      "answer": 2,
      "explanation": "apt update only downloads metadata. apt upgrade installs new versions."
    },
    {
      "question": "Which command updates a whole Arch Linux system?",
      "options": [
        "pacman -Syu",
        "apt upgrade",
        "dnf upgrade"
      ],
      "answer": 0,
      "explanation": "pacman -Syu synchronizes the database and upgrades all packages together."
    },
    {
      "question": "Why are repositories signed?",
      "options": [
        "To compress packages",
        "So the package manager can verify the packages are authentic and unmodified",
        "To hide package names"
      ],
      "answer": 1,
      "explanation": "Signatures let the package manager check provenance before installing code with root privileges."
    },
    {
      "question": "Which is a family of distributions that uses apt?",
      "options": [
        "Arch family",
        "Red Hat family",
        "Debian family"
      ],
      "answer": 2,
      "explanation": "Debian, Ubuntu and Kali use apt and dpkg."
    },
    {
      "question": "What is a dependency?",
      "options": [
        "Another package that a program needs in order to run",
        "A user account",
        "A kernel parameter"
      ],
      "answer": 0,
      "explanation": "Package managers install dependencies automatically from the repository."
    },
    {
      "question": "What does apt-mark hold do?",
      "options": [
        "Removes a package",
        "Prevents a package from being upgraded",
        "Downloads source code"
      ],
      "answer": 1,
      "explanation": "A hold pins the installed version until you release it."
    },
    {
      "question": "Why is installing from source with make install harder to maintain?",
      "options": [
        "It is always slower to run",
        "It needs a licence",
        "The package manager does not track the installed files"
      ],
      "answer": 2,
      "explanation": "Untracked files are difficult to update or remove cleanly."
    }
  ]
}
---

## In plain words

A package manager is a trusted app store for the whole system. It checks that each item is genuine, brings along everything it depends on, and removes it cleanly when you are done.

## Learn

On Linux you rarely download an installer from a website. A **package manager** installs software from a signed **repository**, resolves **dependencies** (libraries a program needs) and later upgrades or removes everything cleanly. The command depends on the distribution family:

| Family | Examples | Install | Update everything |
|---|---|---|---|
| Debian | Debian, Ubuntu, Kali | `apt install pkg` | `apt update && apt upgrade` |
| Arch | Arch, BlackArch, Manjaro | `pacman -S pkg` | `pacman -Syu` |
| Red Hat | Fedora, RHEL, Rocky | `dnf install pkg` | `dnf upgrade` |

Repositories are signed so the package manager can verify that a package came from the distribution and was not altered. That trust chain is the main reason to prefer the distribution's repository over downloading random binaries or piping a web script into a shell.

Understand the difference between **refreshing metadata** (`apt update` only downloads the package lists) and **upgrading** (`apt upgrade` actually installs newer versions). On Arch, always upgrade the whole system together (`-Syu`); installing a package against stale metadata or upgrading only part of the system is not supported and can break libraries.

## Worked example (Debian family)

```bash
sudo apt update
apt search htop
apt show htop            # read version, dependencies, description
sudo apt install htop
dpkg -L htop | head      # files the package installed
sudo apt remove htop
```

## Going deeper: holds, cleanups and other package types

On Debian-family systems, `apt full-upgrade` may remove or install packages to resolve changing dependencies, while plain `apt upgrade` never removes anything. Clean up with `apt autoremove`, and pin a version you must not change with `apt-mark hold package`. To see what changed, read `/var/log/apt/history.log`.

Repository trust has improved. The old `apt-key` command is deprecated; modern repositories ship a key file stored in a keyring directory and referenced with a `signed-by=` option, which limits that key to that one repository. Whenever you add a source, add its key the modern way and record why.

Other formats exist. **Flatpak**, **Snap** and **AppImage** bundle applications with their dependencies and often sandbox them, which makes them distribution-independent, at the cost of size and sometimes slower updates. Building from source (`./configure && make && sudo make install`) bypasses the package manager, so the package database does not know about the files; this makes removal and updates hard. If you must compile, install into `/usr/local` or `/opt`, or build a package, and write down what you did.

## Practice

1. Identify your package manager and find which package owns `/bin/ls` (`dpkg -S /bin/ls` on Debian, `pacman -Qo /usr/bin/ls` on Arch, `rpm -qf /bin/ls` on Red Hat).
2. Read the dependency list of a package before installing it.
3. List the commands you would use to remove a package and its now-unneeded dependencies on your distribution.

## Common mistake

Adding third-party repositories or keys without understanding them. A repository you add can replace core system packages. Add only sources you trust and can explain, and remove ones you no longer use.
