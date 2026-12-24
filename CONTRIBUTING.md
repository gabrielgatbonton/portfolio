# Contributing

How commits and pushes are made in this repo. These rules apply to everyone who commits here, including AI coding assistants.

## Before you commit

Run the full check and make sure it passes:

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Don't commit when any step fails. If a change touches `infra/`, also run `terraform fmt -check` and `terraform validate`.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>(<optional scope>): <summary>

<optional body: what changed and why>
```

**Types**

| Type       | Use for                                             |
| ---------- | --------------------------------------------------- |
| `feat`     | A new page, component or capability                |
| `fix`      | A bug fix                                           |
| `content`  | Case studies, work entries, copy, resume            |
| `style`    | Visual or CSS changes with no change in behaviour   |
| `refactor` | Code changes with no change in behaviour            |
| `test`     | Adding or changing tests                            |
| `infra`    | Terraform, AWS resources                            |
| `ci`       | GitHub Actions workflows                            |
| `build`    | Dependencies, Next.js or tooling config             |
| `docs`     | README, CONTRIBUTING, CLAUDE.md                     |
| `chore`    | Anything else that doesn't affect the site          |

**Scopes** (optional): `home`, `case-studies`, `work`, `about`, `resume`, `contact`, `site-build`, `content`, `contact-api`, `infra`, `ci`.

**Summary line**
- Imperative mood: "add", not "added" or "adds".
- Lowercase after the colon, no trailing full stop.
- 72 characters or fewer.

**Body**
- Optional for small changes. Add one when the reason isn't obvious from the diff.
- Wrap at 72 characters. Explain why, not just what.

**Examples**

```
feat(case-studies): add decision table component
content(case-studies): add terraform import case study
fix(contact): show error when the API is unreachable
infra: add CloudFront response headers policy
build: pin @next/mdx to 16.5.1
```

## One change per commit

- Keep each commit to one logical change. Don't mix content edits with refactors or dependency bumps.
- Never commit secrets, `.env*` files, Terraform state, `.tfvars` that contain secrets, or AWS account IDs.
- Never commit `out/`, `.next/` or `node_modules/`.

## Branches and pushes

- `main` deploys to production on every push. Don't commit directly to `main` for anything beyond docs.
- Branch from `main` and name the branch `<type>/<short-description>`, for example `feat/decision-table` or `content/pricing-calculator`.
- Before you push, rebase on the latest `main`: `git fetch && git rebase origin/main`.
- Open a pull request into `main`. CI must pass before merging.
- Pull request title: same format as a commit summary.
- Pull request description: what changed, why, and how it was checked.
- Squash-merge, so `main` keeps one Conventional Commit per pull request.
- Never force-push to `main`. Force-pushing your own feature branch after a rebase is fine (`git push --force-with-lease`).
