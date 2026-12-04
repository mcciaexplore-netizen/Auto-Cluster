# Deploying to Hostinger KVM 2

This app is a self-hosted Next.js 15 server (not static export — it uses
Route Handlers, server actions and a Payload/Postgres backend), so it runs
as a long-lived Node process behind a reverse proxy, not from Hostinger's
shared/static hosting. KVM 2 (2 vCPU, 8 GB RAM, 100 GB NVMe) is sized for
that: Next.js + Postgres + PM2 comfortably fit, with headroom for the admin
panel and image optimization.

This doc assumes Hostinger's Ubuntu 24.04 VPS template and a domain already
pointed at the VPS's IP (Hostinger's default nameservers, or an A record at
your current registrar — either way, create an **A record for
`autoclusterpune.org` and `www`** pointing at the KVM 2 IP before starting
the TLS step).

## 1. Provision the VPS

In hPanel: **VPS → New VPS → KVM 2 → Ubuntu 24.04 LTS**. Set a strong root
SSH key (or password, then switch to key-only auth below).

```bash
ssh root@<server-ip>

# Base updates + a non-root deploy user (never run the app as root)
apt update && apt upgrade -y
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
su - deploy
```

## 2. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Postgres (5432) and the Next.js process (3000) stay **off** the public
firewall — Postgres is loopback-only by default, and 3000 is only reached
through Nginx.

## 3. Node.js (via nvm, matches `package.json`'s `engines.node >=20.9.0`)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20
nvm alias default 20
node -v   # confirm >=20.9.0
```

## 4. PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres psql <<'SQL'
CREATE USER autocluster WITH PASSWORD 'change-me-to-a-generated-secret';
CREATE DATABASE autocluster OWNER autocluster;
SQL
```

This gives `DATABASE_URI=postgres://autocluster:change-me-to-a-generated-secret@localhost:5432/autocluster`
for `.env` below. Keep Postgres on loopback only (default `listen_addresses = 'localhost'`
in `postgresql.conf`) — the app and the database run on the same VPS, so it
never needs to listen on the public interface.

## 5. Get the code onto the server

```bash
sudo apt install -y git
cd /home/deploy
git clone <your-repo-url> autocluster
cd autocluster
npm ci
```

## 6. Environment

```bash
cp .env.example .env
nano .env   # fill in every value — see .env.example's own comments for what each does
```

Required at minimum for the site to boot: `NEXT_PUBLIC_SITE_URL` (the real
domain, `https://autoclusterpune.org`), `DATABASE_URI`, `PAYLOAD_SECRET`
(`openssl rand -hex 32`), `STAFF_SESSION_SECRET` (`openssl rand -hex 32`),
`CRON_SECRET` (`openssl rand -hex 32` — the cron routes refuse every request
in production until this is set, see `src/server/cron-auth.ts`). Add
`RESEND_API_KEY` and the Razorpay keys once those providers are live;
until then the enquiry/booking flows degrade to console logging rather
than failing.

## 7. Build and seed

```bash
npm run build
ADMIN_EMAIL=you@autoclusterpune.org ADMIN_PASSWORD='change-me' npm run seed:admin
```

## 8. Run under PM2

PM2 keeps the Node process alive across crashes and reboots.

```bash
npm install -g pm2
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup systemd   # run the one `sudo env PATH=... pm2 startup ...` command it prints
```

Redeploying later is: `git pull && npm ci && npm run build && pm2 restart autocluster`.

## 9. Nginx reverse proxy + TLS

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/autocluster
sudo ln -s /etc/nginx/sites-available/autocluster /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d autoclusterpune.org -d www.autoclusterpune.org
```

Certbot edits the site config in place to add the HTTPS server block and
sets up its own renewal timer (`systemctl status certbot.timer`) — no
further action needed for renewal.

## 10. Cron routes

Vercel's `vercel.json` cron config does nothing off Vercel, so the three
`/api/cron/*` routes need an external pinger here instead — root's
crontab, hitting `localhost` directly (no need to round-trip through the
public domain and TLS for a same-host call):

```bash
sudo crontab -e
```

```cron
*/15 * * * * curl -fsS -H "Authorization: Bearer $(grep -oP 'CRON_SECRET=\K.*' /home/deploy/autocluster/.env)" http://localhost:3000/api/cron/pencil-expiry >/dev/null
*/15 * * * * curl -fsS -H "Authorization: Bearer $(grep -oP 'CRON_SECRET=\K.*' /home/deploy/autocluster/.env)" http://localhost:3000/api/cron/hall-booking-holds >/dev/null
0 * * * *    curl -fsS -H "Authorization: Bearer $(grep -oP 'CRON_SECRET=\K.*' /home/deploy/autocluster/.env)" http://localhost:3000/api/cron/enquiry-nudges >/dev/null
```

(`pencil-expiry` and `hall-booking-holds` mirror the `*/15 * * * *` schedule
`vercel.json` already specified; `enquiry-nudges`'s own comment calls for
hourly.)

## 11. Backups

```bash
sudo -u postgres pg_dump autocluster | gzip > /home/deploy/backups/autocluster-$(date +%F).sql.gz
```

Add that as a daily cron line too, and keep a copy off the VPS (Hostinger's
own VPS snapshot feature in hPanel, or synced to object storage) — a single
droplet with only local backups doesn't survive disk failure.

## Health check

- `pm2 status` — process is `online`, not crash-looping
- `pm2 logs autocluster` — no startup errors
- `curl -I https://autoclusterpune.org` — `200`, valid cert
- `curl -I https://autoclusterpune.org/api/cron/pencil-expiry` — `401` (no
  bearer token from a plain browser-style request) confirms the route is
  live and still fails closed
