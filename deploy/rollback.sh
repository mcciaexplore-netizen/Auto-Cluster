#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# Roll the AutoCluster website back to an earlier release on the VPS.
#
#   deploy/rollback.sh [user@host]            go back one release
#   deploy/rollback.sh user@host list         show the releases on the server
#   deploy/rollback.sh user@host <release>    go to that release (name from "list")
#   deploy/rollback.sh user@host legacy       back to the old in-place app (~/autocluster-erp)
#
# user@host defaults to deploy@autoclusterpune.org; root@ is refused.
#
# Releases are the folders deploy.sh leaves in ~/autocluster-site/releases/
# (the newest 3). Rolling back only moves the `current` link and reloads PM2;
# nothing is rebuilt, so it takes a few seconds. It checks
# http://127.0.0.1:3001/ answers 200 afterwards and switches back if not.
#
# A rollback does not change the env file. To roll forward again, run
# rollback.sh with the newer release name, or deploy.sh.
# -----------------------------------------------------------------------------
set -Eeuo pipefail

usage() {
  echo "Usage: $0 [user@host] [list|legacy|<release-name>]" >&2
  exit 2
}

[ $# -le 2 ] || usage
TARGET="${1:-deploy@autoclusterpune.org}"
case "$TARGET" in
  root@*|root) echo "Refusing to roll back as root: use the deploy user (deploy@autoclusterpune.org)." >&2; exit 2 ;;
esac
WHICH="${2:-previous}"
case "$WHICH" in
  ''|-*|*[!A-Za-z0-9._-]*) echo "Refusing release name '$WHICH'." >&2; exit 2 ;;
esac

# shellcheck disable=SC2029  # $WHICH is validated above and meant to expand here
ssh -o ConnectTimeout=15 "$TARGET" "bash -s -- $(printf '%q' "$WHICH")" <<'REMOTE'
set -Eeuo pipefail
WHICH="$1"

APP_NAME="autocluster-site"
BASE="$HOME/autocluster-site"
RELEASES="$BASE/releases"
CURRENT="$BASE/current"
ECOSYSTEM="$BASE/shared/ecosystem.config.cjs"
HEALTH_URL="http://127.0.0.1:3001/"
LEGACY_APP="autocluster-erp"

fail() { printf '!!  %s\n' "$*" >&2; exit 1; }
up() {
  local code="" i
  for i in $(seq 1 30); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$HEALTH_URL" || true)"
    [ "$code" = "200" ] && return 0
    sleep 2
  done
  echo "    Last answer from $HEALTH_URL: ${code:-none}" >&2
  return 1
}

# Back to the site as it ran before releases (plain checkout in ~/autocluster-erp), e.g. if the first release misbehaves.
if [ "$WHICH" = "legacy" ]; then
  pm2 describe "$LEGACY_APP" >/dev/null 2>&1 || fail "There is no '$LEGACY_APP' app in PM2."
  echo "==> Stopping $APP_NAME and starting $LEGACY_APP"
  pm2 stop "$APP_NAME" >/dev/null 2>&1 || true
  pm2 start "$LEGACY_APP" >/dev/null
  pm2 save >/dev/null
  if up; then echo "==> Live: $LEGACY_APP"; else
    echo "!!  $LEGACY_APP is not answering; starting $APP_NAME again" >&2
    pm2 stop "$LEGACY_APP" >/dev/null; pm2 start "$APP_NAME" >/dev/null; pm2 save >/dev/null; up && echo "    $APP_NAME is live again." >&2; exit 1
  fi
  exit 0
fi

[ -L "$CURRENT" ] || fail "No live release yet (run deploy.sh first)."
[ -f "$ECOSYSTEM" ] || fail "Missing $ECOSYSTEM (run deploy.sh once)."
LIVE="$(basename "$(readlink -f "$CURRENT")")"

# Newest first.
ALL="$(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r)"

if [ "$WHICH" = "list" ]; then
  echo "Releases on the server (newest first):"
  while read -r r; do
    [ -n "$r" ] || continue
    rev="$(cut -d' ' -f2 "$RELEASES/$r/REVISION" 2>/dev/null || echo '?')"
    if [ "$r" = "$LIVE" ]; then mark="  <- live"; else mark=""; fi
    printf '  %s  (%s)%s\n' "$r" "$rev" "$mark"
  done <<< "$ALL"
  exit 0
fi

exec 9>"$BASE/.deploy.lock"
flock -n 9 || fail "A deploy or rollback is running on this server. Try again later."

if [ "$WHICH" = "previous" ]; then
  # The release just older than the live one.
  TARGET_REL="$(printf '%s\n' "$ALL" | awk -v live="$LIVE" 'found { print; exit } $0 == live { found = 1 }')"
  [ -n "$TARGET_REL" ] || fail "No older release to go back to. See: rollback.sh user@host list"
else
  TARGET_REL="$WHICH"
fi
[ -d "$RELEASES/$TARGET_REL" ] || fail "No release called '$TARGET_REL'. See: rollback.sh user@host list"
[ -f "$RELEASES/$TARGET_REL/.next/BUILD_ID" ] || fail "'$TARGET_REL' has no finished build."
[ "$TARGET_REL" != "$LIVE" ] || fail "'$TARGET_REL' is already live."

switch_to() {
  ln -sfn "$RELEASES/$1" "$BASE/current.tmp"
  mv -Tf "$BASE/current.tmp" "$CURRENT"
  pm2 stop "$LEGACY_APP" >/dev/null 2>&1 || true
  pm2 reload "$ECOSYSTEM" --update-env >/dev/null
  pm2 save >/dev/null
}
healthy() {
  local code="" i
  for i in $(seq 1 30); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$HEALTH_URL" || true)"
    [ "$code" = "200" ] && return 0
    sleep 2
  done
  echo "    Last answer from $HEALTH_URL: ${code:-none}" >&2
  return 1
}

echo "==> Switching from $LIVE to $TARGET_REL"
switch_to "$TARGET_REL"
if healthy; then
  echo "==> Live: $TARGET_REL"
else
  pm2 logs "$APP_NAME" --nostream --lines 30 >&2 || true
  echo "!!  $TARGET_REL is not answering; switching back to $LIVE" >&2
  switch_to "$LIVE"
  healthy && echo "    $LIVE is live again." >&2
  exit 1
fi
REMOTE
