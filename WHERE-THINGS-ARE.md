# Where things are: the Auto Cluster website

Last checked: 18 December 2026. Update this file whenever any of it changes.

## The four places

| | Website | ERP |
|---|---|---|
| **Live** (real people, real data) | https://autoclusterpune.org, on the VPS | https://erp.autoclusterpune.org, on AWS |
| **Test** (Vercel, demo data) | the Vercel website (project `auto-cluster`) | https://autocluster-erp.vercel.app (project `erpone`) |

- The live website talks to the live ERP. The test website talks to the test ERP. The website's Preview links also talk to the test ERP.
- Enquiries, careers applications and hall bookings are not stored on the website. The website sends them to the ERP, where staff work on them.
- The live website changes only when Pratik says "put X live".

## How work flows

1. **Aarushi** works on a branch made from `main`, and commits and pushes there as often as she likes.
2. Vercel gives every branch its own **Preview link** (Vercel → project `auto-cluster` → Deployments, or on the branch's pull request).
3. **Pratham** tests the branch on its Preview link and reports bugs as GitHub Issues (labels `bug`, `website`, or `erp` for the ERP side; `blocker` if it stops release; `retest` once a fix is pushed).
4. When Pratham says it's OK, **Pratik** reviews it and tells Claude to merge it into `main`.
5. `main` = the test website on Vercel = only tested work.

Checks to run on a branch before asking for a merge: `npm run typecheck`, `npm test`, `npm run build`.

## "Put X live" (the VPS)

When Pratik says "put X live", Claude shows Pratik what will change and waits for the OK. Then, from the Mac, inside this repo:

```bash
deploy/deploy.sh deploy@autoclusterpune.org main
```

It builds the new version next to the running one, switches to it, and checks the site answers. If the check fails, it switches back by itself.

## Rolling back

From the Mac, inside this repo:

```bash
deploy/rollback.sh deploy@autoclusterpune.org list          # the releases kept on the server (newest 3)
deploy/rollback.sh deploy@autoclusterpune.org               # back one release
deploy/rollback.sh deploy@autoclusterpune.org <release>     # back to a named release from "list"
```

Check the release names with `list` first. Two releases can have the same commit, and then "back one release" changes nothing.

## Who does what

| Person | Does |
|---|---|
| Aarushi | Builds the website, one branch per change. |
| Vedshri | Builds the ERP (repo `autocluster-erp`), one branch per module. |
| Pratham | Tests each branch on its Preview link and says when it's OK. |
| Pratik | Reviews, says what to merge into `main`, and says what to put live. |

## Good to know

- The live website's settings are on the VPS in `~/autocluster-site/shared/.env.production`. Never copy them into the repo.
- Domain and DNS are on Hostinger. `@` and `www` point to the VPS, `erp` points to the ERP on AWS, and email (MX) is Mithi. Don't change these without the owner.
