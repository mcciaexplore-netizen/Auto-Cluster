# Deploying to Hostinger KVM 2

This app is a self-hosted Next.js 15 server (not static export — it uses
Route Handlers and server actions), so it runs as a long-lived Node process
behind a reverse proxy, not from Hostinger's shared/static hosting. KVM 2
(2 vCPU, 8 GB RAM, 100 GB NVMe) is sized for that: Next.js + PM2 comfortably
fit, with headroom for image optimization. There is no database to run —
bookings and enquiries persist to one JSON file per collection on disk (see
`src/server/store.ts`), gitignored under `.data/db/`.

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

The Next.js process (3000) stays **off** the public firewall — it's only
reached through Nginx.

## 3. Node.js (via nvm, matches `package.json`'s `engines.node >=20.9.0`)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20
nvm alias default 20
node -v   # confirm >=20.9.0
```

## 4. Get the code onto the server

```bash
sudo apt install -y git
cd /home/deploy
git clone <your-repo-url> autocluster
cd autocluster
npm ci
```

## 5. Environment

```bash
cp .env.example .env
nano .env   # fill in every value — see .env.example's own comments for what each does
```

Required at minimum for the site to boot: `NEXT_PUBLIC_SITE_URL` (the real
domain, `https://autoclusterpune.org`) and `CRON_SECRET` (`openssl rand -hex 32`
— the cron routes refuse every request in production until this is set, see
`src/server/cron-auth.ts`). Add `RESEND_API_KEY` and the Razorpay keys once
those providers are live; until then the enquiry/booking flows degrade to
console logging rather than failing.

## 6. Build

```bash
npm run build
```

## 7. Run under PM2

PM2 keeps the Node process alive across crashes and reboots.

```bash
npm install -g pm2
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup systemd   # run the one `sudo env PATH=... pm2 startup ...` command it prints
```

Redeploying later is: `git pull && npm ci && npm run build && pm2 restart autocluster`.

## 8. Nginx reverse proxy + TLS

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

## 9. Cron routes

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

## 10. Backups

The entire data layer is `.data/db/` — one JSON file per collection.

```bash
tar -czf /home/deploy/backups/autocluster-data-$(date +%F).tar.gz -C /home/deploy/autocluster .data/db
```

Add that as a daily cron line too, and keep a copy off the VPS (Hostinger's
own VPS snapshot feature in hPanel, or synced to object storage) — a single
droplet with only local backups doesn't survive disk failure. This
file-per-collection store has no cross-instance locking (see the comment at
the top of `src/server/store.ts`) — it's fine for this single-instance KVM 2
deploy, but do not scale this app to more than one app-server instance
without replacing it with a real database first.

## Health check

- `pm2 status` — process is `online`, not crash-looping
- `pm2 logs autocluster` — no startup errors
- `curl -I https://autoclusterpune.org` — `200`, valid cert
- `curl -I https://autoclusterpune.org/api/cron/pencil-expiry` — `401` (no
  bearer token from a plain browser-style request) confirms the route is
  live and still fails closed
