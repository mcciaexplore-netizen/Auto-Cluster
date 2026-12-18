#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# Deploy the AutoCluster website to the Hostinger VPS.
#
#   deploy/deploy.sh [user@host] [git-ref]
#
#   user@host  the deploy user on the VPS. Default: deploy@autoclusterpune.org
#              (an unprivileged user: no sudo; PM2 runs the site as this user).
#              root@ is refused: the site never needs root to update.
#   git-ref    branch, tag or commit to deploy. Default: main
#
# Run it from the Mac, from anywhere inside the website repo. It:
#   1. copies deploy/ecosystem.config.cjs to ~/autocluster-site/shared/
#   2. on the server: fetches the repo, unpacks <git-ref> into
#      ~/autocluster-site/releases/<timestamp>-<sha>/, links the private env
#      file in, runs `npm ci` and `npm run build`
#   3. points ~/autocluster-site/current at the new release, `pm2 reload`
#      (or `pm2 start` the first time), and checks http://127.0.0.1:3001/
#      (the port nginx sends autoclusterpune.org to) answers 200. The first
#      time, it stops the old in-place app "autocluster-erp" (~/autocluster-erp,
#      same port) just before starting, and starts it again if the new release
#      does not answer; that folder is left as it is.
#   4. if that check fails, points `current` back at the previous release
#      and reloads again (automatic rollback), then exits with an error
#   5. keeps the newest 3 releases and deletes older ones
#
# A failed `npm ci` or build never touches the running site.
# Safe to run again; two deploys at once are refused (lock file).
#
# Secrets: the env file lives on the server only
# (~/autocluster-site/shared/.env.production). This script checks that the
# required names are present and non-empty but never prints a value.
#
# Optional environment variables (on the Mac):
#   REPO_URL   git URL the server clones from.
#              Default: https://github.com/mcciaexplore-netizen/Auto-Cluster.git
#              (works while the repo is public; if it becomes private use the
#              SSH URL plus a read-only deploy key, see HOSTINGER-SETUP.md)
# -----------------------------------------------------------------------------
set -Eeuo pipefail

usage() {
  echo "Usage: $0 [user@host] [git-ref]" >&2
  echo "       e.g. $0 deploy@autoclusterpune.org erp-connect-v2" >&2
  exit 2
}

[ $# -le 2 ] || usage
TARGET="${1:-deploy@autoclusterpune.org}"
REF="${2:-main}"
case "$TARGET" in
  root@*|root) echo "Refusing to deploy as root: use the deploy user (deploy@autoclusterpune.org)." >&2; exit 2 ;;
esac
REPO_URL="${REPO_URL:-https://github.com/mcciaexplore-netizen/Auto-Cluster.git}"

# Only plain ref and URL characters: these are passed to the remote shell.
case "$REF" in
  ''|-*|*[!A-Za-z0-9._/-]*) echo "Refusing git-ref '$REF' (letters, digits, . _ / - only)." >&2; exit 2 ;;
esac
case "$REPO_URL" in
  *[!A-Za-z0-9.:/@_~-]*) echo "Refusing REPO_URL (unexpected characters)." >&2; exit 2 ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ECOSYSTEM="$SCRIPT_DIR/ecosystem.config.cjs"
[ -f "$ECOSYSTEM" ] || { echo "Missing $ECOSYSTEM" >&2; exit 1; }

SSH_OPTS=(-o ConnectTimeout=15 -o ServerAliveInterval=30)

echo "==> Checking SSH access to $TARGET"
ssh "${SSH_OPTS[@]}" "$TARGET" 'mkdir -p ~/autocluster-site/shared ~/autocluster-site/releases'

echo "==> Uploading PM2 process file"
scp -q "${SSH_OPTS[@]}" "$ECOSYSTEM" "$TARGET:autocluster-site/shared/ecosystem.config.cjs"

echo "==> Deploying '$REF' on the server"
# shellcheck disable=SC2029  # $REF and $REPO_URL are validated above and meant to expand here
ssh "${SSH_OPTS[@]}" "$TARGET" "bash -s -- $(printf '%q' "$REF") $(printf '%q' "$REPO_URL")" <<'REMOTE'
set -Eeuo pipefail
REF="$1"
REPO_URL="$2"

APP_NAME="autocluster-site"
BASE="$HOME/autocluster-site"
REPO="$BASE/repo.git"
SHARED="$BASE/shared"
RELEASES="$BASE/releases"
CURRENT="$BASE/current"
ENV_FILE="$SHARED/.env.production"
ECOSYSTEM="$SHARED/ecosystem.config.cjs"
KEEP=3
PORT=3001
HEALTH_URL="http://127.0.0.1:$PORT/"
# The site as it ran before releases: a plain checkout in ~/autocluster-erp, PM2 app "autocluster-erp", same port.
LEGACY_APP="autocluster-erp"

say()  { printf '    %s\n' "$*"; }
fail() { printf '!!  %s\n' "$*" >&2; exit 1; }

# --- tools -------------------------------------------------------------------
for cmd in git node npm pm2 curl tar flock; do
  command -v "$cmd" >/dev/null 2>&1 || fail "'$cmd' is not installed on the server (see HOSTINGER-SETUP.md)."
done
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || fail "Node $(node -v) is too old; install Node 22."
[ "$NODE_MAJOR" -eq 22 ] || say "Note: Node $(node -v); Node 22 is the tested version."

# --- one deploy at a time ----------------------------------------------------
exec 9>"$BASE/.deploy.lock"
flock -n 9 || fail "Another deploy or rollback is running on this server. Try again later."

# --- env file (checked, never printed) ---------------------------------------
[ -f "$ENV_FILE" ] || fail "Missing $ENV_FILE. Create it first (HOSTINGER-SETUP.md section 7)."
if [ "$(stat -c '%a' "$ENV_FILE")" != "600" ]; then
  chmod 600 "$ENV_FILE"
  say "Fixed permissions on the env file (now 600)."
fi
for key in NEXT_PUBLIC_SITE_URL ERP_API_URL ERP_API_KEY_ID ERP_API_SECRET; do
  grep -Eq "^${key}=.+" "$ENV_FILE" || fail "$key is missing or empty in the env file."
done
if grep -Eq '^NEXT_PUBLIC_SITE_URL=.*(localhost|127\.0\.0\.1|vercel\.app)' "$ENV_FILE"; then
  fail "NEXT_PUBLIC_SITE_URL in the env file is not the public address (https://autoclusterpune.org)."
fi

# --- fetch the code ----------------------------------------------------------
if [ ! -d "$REPO" ]; then
  say "First deploy: cloning the repository"
  git clone --quiet --bare "$REPO_URL" "$REPO"
fi
git -C "$REPO" remote set-url origin "$REPO_URL"
git -C "$REPO" fetch --quiet --prune --force origin \
  '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*'
SHA="$(git -C "$REPO" rev-parse --verify --quiet "${REF}^{commit}")" \
  || fail "'$REF' is not a branch, tag or commit in the repository."
SHORT="${SHA:0:7}"

RELEASE="$RELEASES/$(date +%Y%m%d-%H%M%S)-$SHORT"
SWITCHED=0
cleanup_failed_build() {
  if [ "$SWITCHED" -eq 0 ] && [ -n "${RELEASE:-}" ] && [ -d "$RELEASE" ]; then
    rm -rf "$RELEASE"
    printf '!!  Deploy stopped before going live; the running site was not touched.\n' >&2
  fi
}
trap cleanup_failed_build EXIT

say "Unpacking $REF ($SHORT) into $(basename "$RELEASE")"
mkdir -p "$RELEASE"
git -C "$REPO" archive "$SHA" | tar -x -C "$RELEASE"
printf '%s %s %s\n' "$SHA" "$REF" "$(date -Is)" > "$RELEASE/REVISION"

# Private env file: Next reads .env.production itself at build time
# (NEXT_PUBLIC_* are baked into the pages) and at run time (ERP_* secrets).
ln -s "$ENV_FILE" "$RELEASE/.env.production"

cd "$RELEASE"
say "npm ci (this takes a minute or two)"
# NODE_ENV must not be "production" here: the build needs devDependencies.
env -u NODE_ENV npm ci --no-audit --no-fund --loglevel=error

say "npm run build"
NEXT_TELEMETRY_DISABLED=1 npm run build > "$RELEASE/build.log" 2>&1 || {
  tail -n 40 "$RELEASE/build.log" >&2
  fail "Build failed (last 40 lines above)."
}

# --- go live -----------------------------------------------------------------
PREVIOUS=""
if [ -L "$CURRENT" ]; then PREVIOUS="$(readlink -f "$CURRENT")"; fi

switch_to() {
  ln -sfn "$1" "$BASE/current.tmp"
  mv -Tf "$BASE/current.tmp" "$CURRENT"
}
legacy_online() { pm2 jlist 2>/dev/null | node -e 'const a=JSON.parse(require("fs").readFileSync(0,"utf8")).find(p=>p.name===process.argv[1]);process.exit(a&&a.pm2_env.status==="online"?0:1)' "$LEGACY_APP"; }
LEGACY_STOPPED=0
start_or_reload() {
  # First release: the old app holds the port. Stop it just before starting (a few seconds without the site).
  if ! pm2 describe "$APP_NAME" >/dev/null 2>&1 && legacy_online; then
    say "Stopping the old app '$LEGACY_APP' (it holds port $PORT); it stays in PM2 for a rollback"
    pm2 stop "$LEGACY_APP" >/dev/null
    LEGACY_STOPPED=1
  fi
  if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
    pm2 reload "$ECOSYSTEM" --update-env >/dev/null
  else
    pm2 start "$ECOSYSTEM" >/dev/null
  fi
  pm2 save >/dev/null
}
healthy() {
  local code i
  for i in $(seq 1 30); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$HEALTH_URL" || true)"
    [ "$code" = "200" ] && return 0
    sleep 2
  done
  say "Last answer from $HEALTH_URL: ${code:-none}"
  return 1
}

switch_to "$RELEASE"
SWITCHED=1
say "Switched 'current' to $(basename "$RELEASE"); reloading PM2"
start_or_reload

if healthy; then
  say "Health check passed (200)."
else
  pm2 logs "$APP_NAME" --nostream --lines 30 >&2 || true
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    printf '!!  New release is not answering. Rolling back to %s\n' "$(basename "$PREVIOUS")" >&2
    switch_to "$PREVIOUS"
    start_or_reload
    if healthy; then
      say "Rollback done; the previous version is live again."
    else
      say "Previous version is not answering either; check: pm2 logs $APP_NAME"
    fi
    rm -rf "$RELEASE"
  elif [ "$LEGACY_STOPPED" -eq 1 ]; then
    printf '!!  First release is not answering. Starting the old app %s again.\n' "$LEGACY_APP" >&2
    pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
    rm -f "$CURRENT"
    pm2 start "$LEGACY_APP" >/dev/null && pm2 save >/dev/null
    if healthy; then say "The old app is live again."; else say "The old app is not answering either; check: pm2 logs $LEGACY_APP"; fi
    rm -rf "$RELEASE"
  else
    printf '!!  First deploy is not answering; nothing to roll back to. Check: pm2 logs %s\n' "$APP_NAME" >&2
  fi
  exit 1
fi

# --- tidy up: keep the newest $KEEP releases (never the live one) -------------
LIVE="$(readlink -f "$CURRENT")"
find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r | tail -n +$((KEEP + 1)) |
while read -r old; do
  [ "$RELEASES/$old" = "$LIVE" ] && continue
  rm -rf "${RELEASES:?}/$old"
  say "Removed old release $old"
done

if ! systemctl is-enabled "pm2-$USER" >/dev/null 2>&1; then
  say "Warning: PM2 is not set to start after a reboot. Run once: pm2 startup systemd (then the sudo line it prints), then pm2 save."
fi

printf '==> Live: %s (%s)\n' "$REF" "$SHORT"
REMOTE

echo "==> Done. Check https://autoclusterpune.org in a browser."
