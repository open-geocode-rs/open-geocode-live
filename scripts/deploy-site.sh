#!/usr/bin/env sh
# Build the site for its public URL and copy it to the VM that serves it
# (deploy/site/Caddyfile). The URL goes into canonical links and the sitemap.
#
#   sh scripts/deploy-site.sh <ssh-host> <site-url>
#   sh scripts/deploy-site.sh ubuntu@my-vm https://example.com
#
# On the VM itself, pass `local` as the host to copy without SSH.
# The docs come from the engine's docs-live branch. ENGINE_DIR=/path/to/open-geocode takes them from a checkout.
set -eu
HOST="${1:?usage: deploy-site.sh <ssh-host> <site-url>}"
URL="${2:?usage: deploy-site.sh <ssh-host> <site-url>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/site"
bun run sync
SITE_URL="$URL" bun run build
# --delete, so pages removed from the site stop being served.
if [ "$HOST" = local ]; then
  rsync -a --delete dist/ /var/www/open-geocode-site/
else
  rsync -az --delete dist/ "$HOST:/var/www/open-geocode-site/"
fi
echo "deployed $URL"
