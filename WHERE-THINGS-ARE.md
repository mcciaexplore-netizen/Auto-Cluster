# Where things are: the Auto Cluster website

Last checked: 18 December 2026 (tester: Pratham, from 18 December). Update this file whenever any of it changes.

## What's live, and where

| What | Address | Runs on | Version |
|---|---|---|---|
| **The real website** | https://autoclusterpune.org (and www.) | Hostinger VPS 200.97.184.170: nginx → PM2 app `autocluster-site` on port 3001 | `main` (from the day the ERP connection was merged into main) |
| Vercel copy | the `auto-cluster` project on Vercel | Vercel, built from `main` on every merge | `main`. Not the real site: don't send real people there. |
| Vercel Preview | one link per branch or pull request (shown on the pull request) | Vercel | that branch. Connected to the **ERP Preview** (a test copy of the ERP with its own test data) |

- Enquiries, careers applications and hall bookings are **not stored on the website**. The website sends them to the ERP (https://erp.autoclusterpune.org), where staff work on them. Booking numbers, payments and emails come from the ERP.
- The website's private settings on the VPS are in `~/autocluster-site/shared/.env.production` (the `deploy` user's home). Never copy them into the repo.
- Domain and DNS: Hostinger. `@` and `www` point to the VPS; `erp` points to the ERP on AWS (13.207.221.176); the email (MX) is Mithi. Don't change these without the owner.

## Branches

- **`main` is the website.** It is what runs on the VPS. It is protected: every change goes in through a pull request.
- New work: make a branch from `main`, push it, open a pull request into `main`. Vercel posts a Preview link on the pull request.
- `erp-connect-v2` is retired (it was merged into `main`). Don't use it for new work.

## How a change goes live

1. **Aarushi** (or whoever made it) opens a pull request into `main`.
2. **Pratham** tests it on the pull request's Vercel Preview link (by hand and with Claude Code) and reports problems as GitHub Issues with the labels `bug`, `website` (or `erp` if it's the ERP's side), and `blocker` if it stops release. When a fix is pushed, label the issue `retest`.
3. **Pratik** reviews and merges the pull request, only after Pratham's sign-off.
4. **Pratik** deploys `main` to the VPS from the Mac, inside this repo:
   ```bash
   deploy/deploy.sh deploy@autoclusterpune.org main
   ```
   It builds the new version next to the running one, switches to it, and checks the site answers. If the check fails, it switches back by itself. A failed build never touches the running site.

## How to roll back

From the Mac, inside this repo:

```bash
deploy/rollback.sh deploy@autoclusterpune.org list          # the releases kept on the server (newest 3)
deploy/rollback.sh deploy@autoclusterpune.org               # back one release
deploy/rollback.sh deploy@autoclusterpune.org <release>     # back to a named release from "list"
```

A rollback only moves which release is running (a few seconds). Check the release names with `list` first: two releases can have the same commit, and "back one release" then changes nothing.

The old `autocluster-site old` command on the VPS no longer works (the old site on port 3000 isn't running).

## Who does what

| Person | Does |
|---|---|
| Aarushi | Owns the website: design, content, and the website side of the ERP connection. Branch and pull request per change. |
| Vedshri | Builds the ERP (the other repo, `autocluster-erp`). |
| Pratham | Tests every pull request on its Preview link; reports bugs as GitHub Issues. **No pull request is merged until Pratham signs off on it** (a comment on the pull request). |
| Pratik | Reviews and merges pull requests, deploys the website to the VPS, installs the ERP on AWS. |

## Checks before a pull request

```bash
npm run typecheck
npm test
npm run build
```

(`npm run lint` isn't set up in this repo yet.)
