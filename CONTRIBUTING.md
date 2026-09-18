# How we work

We use **GitHub Flow**: GitHub Issues as tickets, short-lived branches, and pull requests into `main`. Classic git-flow (`develop`, `release/*`) is not used.

## The loop

1. Pick or create an **Issue** (the ticket).
2. Make a **branch** from latest `main`.
3. Do the work.
4. Open a **Pull Request** into `main`.
5. After review, we **squash merge**. The issue closes. The branch is deleted.

Do not push straight to `main`. Do not start work without an issue. One issue = one branch = one PR.

```text
Issue → branch from latest main → PR into main → squash merge → issue closes → delete branch
```

## 1. Issues (tickets)

Every change needs an issue first: a feature, a bug, docs, or chore.

- Open one: **Issues → New issue** (use the Feature, Bug, or Docs form)
- Title: `feat(cart): list guest cart`, `fix(cart): forgotten cart models`, `docs: standardize GitHub Flow`
- Write what to build and how we know it is done
- Work on **one issue per branch**

If the work is already ticketed, use that issue. Do not open a duplicate.

## 2. Branch from main

```bash
git checkout main
git pull
git checkout -b feat/6-list-guest-cart
```

Name:

```text
<type>/<issue>-<short-kebab>
```

| Prefix | When |
|---|---|
| `feat/` | New behavior |
| `fix/` | Bug in existing behavior |
| `docs/` | README, OpenAPI, use-case diagrams, this file |
| `chore/` | Tooling, Docker, deps |
| `refactor/` | No behavior change |

Examples: `feat/6-list-guest-cart`, `feat/7-delete-cart-item`, `docs/14-standardize-git-flow`.

Keep the branch short-lived. Delete it after the PR merges.

## 3. Commits

Small commits on the branch. Imperative, scoped:

```text
feat(cart): return empty cart when guest token is missing
fix(cart): return 404 when line item is not in cart
docs(cart): add delete-item sequence diagram
```

Husky runs `pnpm lint` (oxlint), `pnpm lint:arch` (architecture cop), and `pnpm typecheck` before each commit. Fix failures before committing; do not skip the hook.

Layer rules live in `.dependency-cruiser.cjs` plus `scripts/check-arch-types.cjs`:

- `routes → controllers → services → repositories → models`
- Only repositories touch the database
- A service may import only its own `*.repository.ts` (not the repositories barrel)
- Cross-module data goes through that module’s service
- Named types and interfaces live in `src/types/<module>/`, not in a repository or service

Do not commit `.env` or secrets. Use `.env.example` only.

If you change the database schema, put the TypeORM **migration in the same PR** as the entity change. Do not rewrite a migration that already landed on `main`.

## 4. Pull request

- Open a PR from your branch **into `main`**
- **Title** is what lands on `main` after squash: `feat(cart): list guest cart (#6)`
- First line of the body: `Closes #6` (your issue number) so GitHub closes the ticket on merge
- Fill in the PR template (summary + how to test)
- Ask a teammate to review. Do not merge your own PR if someone else can review
- Rebase onto `main` if it moved: `git fetch origin && git rebase origin/main && git push --force-with-lease`

We **squash merge**. That keeps `main` readable (one PR = one commit).

After merge, delete the branch.

## 5. Rules

- `main` stays bootable. If Docker, migrations, or health checks break, do not merge.
- One concern per PR. Do not mix cart list with unrelated refactors.
- OpenAPI/Swagger updates ship with the endpoint they document.
- Do not force-push `main`. You may rebase and force-push **your own** feature branch if nobody else is using it.
- Never commit `.env`.

## Quick example

Ticket: `feat(cart): list guest cart` (#6)

```bash
git checkout main && git pull
git checkout -b feat/6-list-guest-cart
# ... implement GET /cart ...
git push -u origin feat/6-list-guest-cart
```

PR title: `feat(cart): list guest cart (#6)`  
PR body starts with: `Closes #6`

Review → squash merge. GitHub closes #6.

## Repo settings (owner)

On GitHub → Settings → General → Pull Requests:

- Allow **squash merging** only (turn off merge commits and rebase)
- Enable **Automatically delete head branches**

Protect `main`: require a pull request, at least one approval, and that the branch is up to date. Add required status checks when CI exists.
