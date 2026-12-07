---
name: git-workflow-guard
description: Enforce Conventional Commits (fix, feat, chore, docs, ci) via Husky, commitlint, and GitHub Actions PR checks, and manage branch-specific .gitignore rules or folder separation between main and dev. Use when the user asks to enforce commit prefixes, set up commitlint or Husky hooks on Windows or Linux, validate PR commits in GitHub Actions, or keep specific files or folders in dev while ignoring or removing them on main.
---

# Git Workflow Guard

Standardize Git branching, selective file exclusion on `main`, and automated Conventional Commits enforcement across local hooks and GitHub Actions pull requests.

## When to Use

- The user wants to enforce Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `ci:`, etc.) on every Git commit.
- The user wants to set up Husky and `commitlint` in a Node.js repository (including Windows PowerShell environments) or a standalone `.git/hooks/commit-msg` hook.
- The user wants to validate commit messages automatically on GitHub Actions during pull requests.
- The user needs to branch `dev` from `main`, remove specific folders only on `main`, or ignore `*.md` files (with optional exceptions like `!README.md`) on `main`.

## Steps

### 1. Branch Separation and Selective Folder Removal (`main` vs `dev`)

1. Create `dev` from an up-to-date `main` BEFORE removing folders so `dev` retains the full folder history:

```bash
git checkout main
git pull origin main
git checkout -b dev
git push -u origin dev