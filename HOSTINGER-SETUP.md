# Hosting the AutoCluster website on a Hostinger VPS

This guide puts **autoclusterpune.org** on a Hostinger VPS, step by step. You
type the commands on the Mac (Terminal app, zsh) or, after logging in, on
the server. Each block says which.

**How it fits together**

```
visitor ──https──> Caddy (ports 80/443, gets the certificate by itself)
                     └──> Next.js website on 127.0.0.1:3000, kept running by PM2
                              └──signed API──> the ERP (ERPOne), which stores everything
```

- The website **keeps no data**: there is no database on the VPS. Every enquiry form,
  hall booking, payment and file upload goes to the ERP over a signed API.
- The only private things on the server are the **three ERP values** in one env file.
- Deploys are done from the Mac with `deploy/deploy.sh`. Each deploy is a new
  folder on the server; the last 3 are kept, so going back is one command.

**Choices made in this guide (and why)**

| Topic | Choice | Why |
|---|---|---|
| Operating system | Ubuntu 24.04 LTS | Supported until 2029; every tool below has packages for it. |
| Node.js | Node 22 from NodeSource (apt) | One system-wide install that `apt upgrade` keeps patched and that PM2's boot service finds without extra setup. nvm is per-user and per-shell, which is easy to break on a server. The site needs Node ≥ 20.9 (Next.js 15). |
| Keeping it running | PM2 | Restarts the site if it crashes, starts it after a reboot, reloads with no gap during updates. Docker would add an image build and a registry for a single small app with no database, for no gain. |
| HTTPS | Caddy | Gets and renews the certificate on its own; the whole config is a dozen lines. |
| Canonical address | `https://autoclusterpune.org` (no www); `www` redirects to it | The site's own default `NEXT_PUBLIC_SITE_URL` is `https://autoclusterpune.org`, used for canonical links and the sitemap. |
| Secrets file | `~/autocluster-site/shared/.env.production`, mode 600 | Owned by the deploy user, never in git. Next.js reads it by itself at build time and at run time. |

---

## 1. Choose the VPS

In Hostinger: **VPS Hosting → KVM 1** (1 vCPU, 4 GB RAM, 50 GB NVMe) is enough.

- A running Next.js site uses about 200–400 MB of memory; the **build** (`npm run build`)
  is the heavy moment and wants 1.5–2 GB for a minute or two. 4 GB covers that with room
  to spare, and section 5 adds 2 GB of swap as a safety net.
- The site's pictures and videos are about 105 MB, so disk is not a concern.
- If the site feels slow under load, or builds take very long, upgrade to **KVM 2**
  (2 vCPU, 8 GB) from the Hostinger panel; nothing in this guide changes.

When ordering:

- **Operating system:** "Ubuntu 24.04 LTS" — the plain one, *not* a template with a
  control panel (no CyberPanel, no Coolify etc.).
- **Data centre:** India (Mumbai) if offered, since the visitors and the ERP are in India.
- **Root password:** set a long one and keep it in the team's password manager.
- If the order form offers to add an **SSH key**, you can paste the Mac's public key
  here (section 3 shows how to get it). Optional; section 3 also does it.

Write down the VPS's **IPv4 address** (shown in hPanel → VPS → Overview). Below it is
called `VPS_IP`. If the panel also shows an **IPv6** address, note it too.

## 2. First login (as root)

On the **Mac**:

```zsh
ssh root@VPS_IP
```

Answer `yes` to the fingerprint question the first time, then type the root password.

On the **server**, bring everything up to date and set the clock to India time:

```bash
apt update && apt -y full-upgrade
timedatectl set-timezone Asia/Kolkata
reboot
```

Wait a minute, then log in again with `ssh root@VPS_IP`.

## 3. A deploy user with SSH keys

Day-to-day work is done as a normal user called `deploy`, not as root.

On the **server** (as root):

```bash
adduser deploy            # choose a password; it is only used for sudo
usermod -aG sudo deploy
```

On the **Mac**, make an SSH key if you do not have one yet (press Enter to accept the
default file; a passphrase is recommended):

```zsh
ls ~/.ssh/id_ed25519.pub 2>/dev/null || ssh-keygen -t ed25519 -C "autocluster-deploy"
ssh-copy-id deploy@VPS_IP
```

`ssh-copy-id` asks for the deploy user's password once. Then check that the key works
**without** a password:

```zsh
ssh deploy@VPS_IP 'whoami && sudo -v && echo OK'
```

To save typing, add a short name on the **Mac**:

```zsh
cat >> ~/.ssh/config <<'EOF'

Host autocluster
  HostName VPS_IP
  User deploy
EOF
```

(replace `VPS_IP` with the real address). From now on `ssh autocluster` logs in.

Each team member who deploys should add their own key the same way (`ssh-copy-id`),
rather than sharing one key.

## 4. Turn off password logins

Only do this after `ssh autocluster` works without a password.
**Keep your current session open** while you test, so you cannot lock yourself out.

On the **server**:

```bash
sudo tee /etc/ssh/sshd_config.d/99-autocluster.conf >/dev/null <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
sudo sshd -t && sudo systemctl restart ssh
```

In a **new** Mac terminal window, check `ssh autocluster` still works. Also check that
`ssh root@VPS_IP` is now refused. If something goes wrong, Hostinger's hPanel has a
browser terminal (VPS → Browser terminal) as a back door.

## 5. Firewall, swap and (optional) fail2ban

On the **server**:

```bash
# Firewall: only SSH, HTTP and HTTPS
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable           # answer y
sudo ufw status verbose
```

Port 3000 stays closed on purpose: only Caddy talks to the website.

**Hostinger's panel firewall:** hPanel → VPS → Security → Firewall. If you create a
firewall there, it must also allow **22, 80 and 443 (TCP)**, or Caddy cannot get a
certificate. If there is no panel firewall set up, ufw alone is fine.

**Swap** (a safety net for the build on a 4 GB machine):

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```

**Automatic security updates** are on by default in Ubuntu 24.04
(`unattended-upgrades`). Leave them on.

**fail2ban (optional):** with password logins off, SSH guessing cannot succeed, but
fail2ban keeps the logs quiet:

```bash
sudo apt -y install fail2ban
sudo systemctl enable --now fail2ban
```

## 6. Node.js 22, git and PM2

On the **server**:

```bash
sudo apt -y install ca-certificates curl gnupg git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt -y install nodejs
node -v      # v22.x
npm -v

sudo npm install -g pm2
pm2 -v
```

Make PM2 start the website after a reboot. Run this **as the deploy user**:

```bash
pm2 startup systemd
```

It prints one line starting with `sudo env PATH=...` — copy that line and run it.
After the first deploy (section 9) run `pm2 save` once (the deploy script does this
for you every time too).

## 7. The private env file

The website needs these values. Next.js reads the file **by itself**, both when the site
is built and when it runs.

| Name | Needed at | What it is |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **build** | `https://autoclusterpune.org` (no trailing slash). Used for canonical links, sitemap.xml and robots.txt. |
| `NEXT_PUBLIC_GTM_ID` | **build** | Google Tag Manager container, currently `GTM-WWZZQQJ`. Leave out to turn analytics off. |
| `NEXT_PUBLIC_MAPS_PLACE_ID` | **build** | Google Maps place ID for the contact page pin (optional). |
| `ERP_API_URL` | run | The ERP's address, no trailing slash. |
| `ERP_API_KEY_ID` | run | Must equal the ERP's `WEBSITE_API_KEY_ID`. |
| `ERP_API_SECRET` | run | Must equal the ERP's `WEBSITE_API_SECRET` (32+ characters). |

**Build vs run:** anything starting with `NEXT_PUBLIC_` is copied *into the web pages*
during `npm run build`. Changing it later has no effect until you deploy (rebuild)
again. These values are public by design — never put a secret in a `NEXT_PUBLIC_`
name. The three `ERP_` values are only read by the server and never reach the browser;
after changing them a `pm2 reload` is enough — but simplest is to just run the deploy
again.

Not needed on the VPS: `DATABASE_URI`, `PAYLOAD_SECRET` (no database),
`ERP_VERCEL_BYPASS` (only for a Vercel preview copy of the ERP). Razorpay, email,
GST lookup and department inboxes are set in the ERP, not here.

On the **server**, as the deploy user, create the file:

```bash
mkdir -p ~/autocluster-site/shared
cd ~/autocluster-site/shared
umask 077
nano .env.production
```

Type (or paste) the following, filling in the ERP values, then save with
`Ctrl+O`, `Enter`, `Ctrl+X`:

```
NEXT_PUBLIC_SITE_URL=https://autoclusterpune.org
NEXT_PUBLIC_GTM_ID=GTM-WWZZQQJ
NEXT_PUBLIC_MAPS_PLACE_ID=
ERP_API_URL=
ERP_API_KEY_ID=
ERP_API_SECRET=
```

Tips for the secret values:

- Get them from whoever runs the ERP (the same pair is set there as
  `WEBSITE_API_KEY_ID` / `WEBSITE_API_SECRET`). Copy them on the Mac and paste into
  `nano` (in Terminal, `Cmd+V` works inside nano) — don't send them by chat or email.
- No quotes, no spaces around `=`.

Lock it down and check, **without** showing the values:

```bash
chmod 600 ~/autocluster-site/shared/.env.production
ls -l ~/autocluster-site/shared/.env.production    # -rw------- 1 deploy deploy ...
cut -d= -f1 ~/autocluster-site/shared/.env.production   # names only
```

The deploy script refuses to run if the file is missing, any of
`NEXT_PUBLIC_SITE_URL`, `ERP_API_URL`, `ERP_API_KEY_ID`, `ERP_API_SECRET` is empty, or
the site URL is a localhost/preview address. It never prints the values.

If the ERP only accepts requests from known addresses, ask its administrator to allow
`VPS_IP`.

## 8. DNS: point the domain at the VPS

Find out **where the domain's DNS is managed** (the "nameservers"). On the Mac:

```zsh
dig +short NS autoclusterpune.org
```

- `ns1.dns-parking.com` / `ns2.dns-parking.com` → DNS is at **Hostinger** (hPanel → Domains → DNS / Nameservers).
- `*.ns.cloudflare.com` → **Cloudflare**.
- Anything else → the registrar or the current web host. Edit the records there.

**A day before go-live:** lower the TTL of the existing `@` and `www` records to
**300 seconds** (5 minutes), so the switch spreads quickly. Note the current values
first, in case you need to switch back.

**At go-live**, set these records (replace the existing ones for `@` and `www`; do
**not** touch MX, TXT/SPF/DKIM or other mail records — email keeps working as it is):

| Type | Name | Value | TTL |
|---|---|---|---|
| A | `@` | `VPS_IP` | 300 |
| A | `www` | `VPS_IP` | 300 |
| AAAA | `@` and `www` | the VPS IPv6 address | 300 |

Only add the **AAAA** records if the VPS really has IPv6 configured
(`ip -6 addr show scope global` on the server shows an address). A wrong AAAA record
is a common reason certificates fail. If there are old AAAA records pointing at the
current host, **delete them**. A `CNAME` for `www` pointing at `autoclusterpune.org`
also works instead of the second A record.

Check from the Mac (wait a few minutes after changing):

```zsh
dig +short A autoclusterpune.org
dig +short A www.autoclusterpune.org
dig +short AAAA autoclusterpune.org
```

**If DNS is at Cloudflare:** set both records to **"DNS only" (grey cloud)** at least
until the certificate has been issued. If you later turn the orange-cloud proxy on,
set Cloudflare's SSL mode to **Full (strict)**.

## 9. First deploy of the website

The website is deployed from the **Mac** with the script in this repo. In Terminal:

```zsh
cd ~/Desktop/MCCIA/Autocluster/Auto-Cluster
deploy/deploy.sh autocluster main
```

(`autocluster` is the SSH name from section 3; `deploy@VPS_IP` also works. `main` is
the branch, tag or commit to put live.)

What it does on the server:

1. downloads the code (the GitHub repo is cloned once into `~/autocluster-site/repo.git`,
   then only updated),
2. unpacks the chosen version into `~/autocluster-site/releases/<date-time>-<commit>/`,
3. links in the env file, runs `npm ci` and `npm run build`
   (a failed build stops here — the running site is not touched),
4. points `~/autocluster-site/current` at the new folder and reloads PM2
   (starts it the first time),
5. checks that `http://127.0.0.1:3000/` answers **200**; if not, it switches straight
   back to the previous version,
6. deletes releases older than the newest 3.

The first deploy takes a few minutes. Then, on the **server**:

```bash
pm2 status                 # autocluster-site  online
pm2 save
```

**See the site before DNS is switched:** open a tunnel from the Mac and browse
`http://localhost:3000`:

```zsh
ssh -N -L 3000:127.0.0.1:3000 autocluster
```

(Stop it with `Ctrl+C`.) This is the right moment to test the forms (section 13).

> The GitHub repo is currently public, so the server downloads it without a key.
> If it is ever made private: on the server run `ssh-keygen -t ed25519` (no
> passphrase), add `~/.ssh/id_ed25519.pub` to GitHub → repo → Settings → Deploy keys
> (read-only), and deploy with
> `REPO_URL=git@github.com:mcciaexplore-netizen/Auto-Cluster.git deploy/deploy.sh autocluster main`.

## 10. HTTPS with Caddy

Do this **after** the DNS records point at the VPS (section 8). Caddy will then get the
certificate within a minute and renew it automatically, forever.

On the **server**, install Caddy from its official repository:

```bash
sudo apt -y install debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt -y install caddy
```

Copy the Caddyfile from this repo. On the **Mac**:

```zsh
scp deploy/Caddyfile autocluster:/tmp/Caddyfile
```

On the **server**:

```bash
sudo mv /tmp/Caddyfile /etc/caddy/Caddyfile
sudo chown root:root /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

The Caddyfile (in `deploy/Caddyfile`) serves `autoclusterpune.org`, sends
`www.autoclusterpune.org` to it with a permanent redirect, compresses responses,
allows uploads up to 30 MB (the site's limit is 25 MB) and keeps an access log in
`/var/log/caddy/`. Change the `email` line at the top to an inbox someone reads; the
certificate authority writes there only if something is wrong.

**Check it worked** (from the Mac):

```zsh
curl -sI https://autoclusterpune.org | head -1              # HTTP/2 200
curl -sI https://www.autoclusterpune.org | grep -i location # https://autoclusterpune.org/
curl -sI http://autoclusterpune.org | grep -i location      # https://autoclusterpune.org/
```

and on the server: `sudo journalctl -u caddy --since "15 min ago" | grep -i certificate`
should show "certificate obtained successfully".

**If the certificate doesn't come**, in order of likelihood:

1. **DNS doesn't point at the VPS yet** (or not for both names). `dig +short A …` from
   section 8 must show `VPS_IP` for both. Wait for the old TTL to run out.
2. **A wrong or old AAAA (IPv6) record.** The certificate authority prefers IPv6; if
   AAAA points somewhere else, it fails. Delete it or fix it.
3. **Port 80 or 443 closed** — in ufw (`sudo ufw status`) or in Hostinger's panel firewall.
   Port 80 is needed for the check even though the site uses 443.
4. **Cloudflare orange cloud** — switch to "DNS only" until the certificate exists.
5. **A CAA record** that only allows another certificate authority:
   `dig +short CAA autoclusterpune.org`. If it shows anything, it must include
   `letsencrypt.org` (and ideally `sectigo.com` for ZeroSSL), or delete it.
6. **Too many tries** — Caddy retries by itself with pauses. After fixing the cause,
   `sudo systemctl reload caddy` and give it a few minutes.

Errors are in `sudo journalctl -u caddy -f` (follow live; `Ctrl+C` to stop).

## 11. Updating the site later

After changes are pushed to GitHub, on the **Mac**:

```zsh
cd ~/Desktop/MCCIA/Autocluster/Auto-Cluster
deploy/deploy.sh autocluster main          # or a tag, e.g. v1.4, or a commit
```

Visitors see no downtime: the new version is built next to the running one, and
PM2 starts the new server before stopping the old one. If the new version does not
answer, the script puts the old one back automatically.

Also run a deploy after changing any `NEXT_PUBLIC_` value in the env file.

**Keeping the server patched** (every month or so, on the server):

```bash
sudo apt update && sudo apt -y upgrade     # includes Node 22 and Caddy updates
sudo npm install -g pm2@latest && pm2 update
# reboot if it says "*** System restart required ***":
[ -f /var/run/reboot-required ] && sudo reboot
```

After a reboot the site comes back by itself (PM2 + Caddy start on boot).

## 12. Going back to the previous version (rollback)

From the **Mac**:

```zsh
deploy/rollback.sh autocluster              # back one version
deploy/rollback.sh autocluster list         # see what's on the server
deploy/rollback.sh autocluster 20261215-103000-ab12cd3   # a specific one
```

Rollback takes seconds (nothing is rebuilt). It only switches between the last 3
deploys kept on the server; for anything older, deploy that tag/commit instead:
`deploy/deploy.sh autocluster <commit>`.

## 13. Logs and health check

On the **server**:

| What | Command |
|---|---|
| Is the site running? | `pm2 status` |
| Website logs (live) | `pm2 logs autocluster-site` (`Ctrl+C` to stop) |
| Last 100 lines | `pm2 logs autocluster-site --nostream --lines 100` |
| Restart by hand | `pm2 reload autocluster-site` |
| Which version is live | `cat ~/autocluster-site/current/REVISION` |
| Site answers locally | `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/` (expect 200) |
| Caddy / certificate log | `sudo journalctl -u caddy --since today` |
| Visitor access log | `sudo tail -f /var/log/caddy/autocluster-access.log` |
| Last build output | `less ~/autocluster-site/current/build.log` |
| Memory / disk | `free -h`, `df -h /` |

Keep PM2's own logs from growing forever (once):

```bash
pm2 install pm2-logrotate
```

**Outside monitoring (recommended, free):** add `https://autoclusterpune.org` to an
uptime checker such as UptimeRobot or Better Stack, alerting the team's email.

## 14. Backups

The VPS holds **no data** — enquiries, bookings, payments and uploads are all in the
ERP, which has its own backups. The code is on GitHub. If the VPS is lost, a new one
can be rebuilt from this guide in an hour.

The one thing to keep safe is the **env file** (section 7): store the three ERP values
in the team's password manager. Nothing else on the VPS needs backing up. Hostinger's
weekly VPS snapshots are a nice extra but not required.

## 15. Go-live checklist

**A day or more before**

- [ ] VPS set up through section 7; `ssh autocluster` works; password login is off.
- [ ] `deploy/deploy.sh autocluster main` succeeded; `pm2 status` shows **online**.
- [ ] Site checked through the SSH tunnel (section 9): home page, a few inner pages,
      pictures and the hero video load.
- [ ] **Forms tested against the ERP** through the tunnel: send a test enquiry, a test
      hall booking/availability check and a test file upload; confirm each **arrives in
      the ERP**. Mark/delete the test records in the ERP afterwards. (If a form says
      "we could not reach our booking system", the ERP values or the ERP's allow-list
      are wrong — see section 7.)
- [ ] Online payment (if live): a small test payment end to end, confirmed in the ERP.
- [ ] DNS TTL for `@` and `www` lowered to 300 seconds; old values written down.
- [ ] The ERP team knows the switch date (and has allowed `VPS_IP` if they use an allow-list).

**On the day**

- [ ] Change the `A` records for `@` and `www` to `VPS_IP` (section 8); remove stale AAAA.
      Leave mail records alone.
- [ ] `dig +short A autoclusterpune.org` shows `VPS_IP` (from the Mac and, e.g., a phone on mobile data).
- [ ] Caddy installed and reloaded (section 10); `curl -sI https://autoclusterpune.org` → 200.
- [ ] `www` and `http://` redirect to `https://autoclusterpune.org`.
- [ ] Browser shows the padlock; repeat one test enquiry on the real address and see it in the ERP.
- [ ] Old WordPress links redirect (e.g. `https://autoclusterpune.org/about-us/` → `/about`).
- [ ] `https://autoclusterpune.org/sitemap.xml` and `/robots.txt` show `autoclusterpune.org` addresses (not localhost).
- [ ] Google Tag Manager: page views appear in the GTM/GA real-time view.
- [ ] Uptime monitor added.

**A few days later**

- [ ] Raise the DNS TTL back to 3600 (or the old value).
- [ ] Google Search Console: submit `https://autoclusterpune.org/sitemap.xml`.
- [ ] Only now cancel/clean up the old hosting — and check first that email
      (`@autoclusterpune.org` mailboxes) does not depend on it.

**Switching back in an emergency:** put the old `A` record values back in DNS. With
TTL 300, visitors return to the old site within minutes.

---

## Appendix A. Scheduled jobs (only if the deployed version has them)

On Vercel, `vercel.json` ran some website routes on a timer (for example
`/api/cron/pencil-expiry` every 15 minutes). A VPS has no Vercel Cron. If the version
you deploy still has a `vercel.json` with `crons`, and those jobs have not moved to the
ERP, add `CRON_SECRET=<a long random value>` to the env file (generate one with
`openssl rand -hex 32`), deploy, and add a timer on the **server** with `crontab -e`:

```
*/15 * * * * curl -fsS -o /dev/null -H "Authorization: Bearer $(grep '^CRON_SECRET=' $HOME/autocluster-site/shared/.env.production | cut -d= -f2-)" http://127.0.0.1:3000/api/cron/pencil-expiry
```

(one line per route in `vercel.json`, same schedule). If the website no longer has
`vercel.json` crons — because the ERP does that work — skip this appendix.

## Appendix B. Folder layout on the server

```
/home/deploy/autocluster-site/
├── current -> releases/20261215-103000-ab12cd3   (what PM2 runs)
├── releases/                                     (newest 3 deploys)
│   └── 20261215-103000-ab12cd3/
│       ├── .env.production -> ../../shared/.env.production
│       ├── REVISION, build.log, .next/, node_modules/, …
├── repo.git/                                     (copy of the GitHub repo)
└── shared/
    ├── .env.production                           (the secrets, mode 600)
    ├── ecosystem.config.cjs                      (PM2 settings, uploaded by deploy.sh)
    └── data/                                     (unused unless an older site version needs it)
/etc/caddy/Caddyfile                              (HTTPS + redirect)
```

## Appendix C. Why not Docker?

Docker would also work, but for one small Node app with no database it adds a
Dockerfile, an image build (on the server or a registry), and another layer to debug.
PM2 gives the same restart-on-crash, start-on-boot and no-gap reloads with fewer
moving parts, and the releases folder gives the same easy rollback.

## Appendix D. Files in `deploy/`

| File | What it is |
|---|---|
| `deploy/deploy.sh` | Run from the Mac: `deploy/deploy.sh user@host [git-ref]`. |
| `deploy/rollback.sh` | Run from the Mac: `deploy/rollback.sh user@host [list\|release]`. |
| `deploy/ecosystem.config.cjs` | PM2 settings (name `autocluster-site`, 127.0.0.1:3000, cluster mode with 1 instance for no-gap reloads). Uploaded by `deploy.sh`. |
| `deploy/Caddyfile` | Goes to `/etc/caddy/Caddyfile` on the server. |
