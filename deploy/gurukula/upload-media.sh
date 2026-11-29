#!/bin/sh
# Upload the gallery photos/videos from the GitHub repo to Cloudflare R2,
# using the R2_* settings in /opt/gurukula/.env.  Run:  ./upload-media.sh
set -eu
cd "$(dirname "$0")"

[ -f .env ] || { echo "Missing .env (copy .env.example to .env and fill it in)"; exit 1; }
set -a; . ./.env; set +a
for v in R2_ACCOUNT_ID R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET; do
  eval "val=\${$v:-}"; [ -n "$val" ] || { echo "Set $v in .env"; exit 1; }
done

REPO="premprakaash/BANAVASIVEDAGURUKULA"
BRANCH="${MEDIA_BRANCH:-main}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

echo "Downloading media from $REPO ($BRANCH)..."
curl -fsSL "https://codeload.github.com/$REPO/tar.gz/refs/heads/$BRANCH" \
  | tar -xz -C "$WORK" --strip-components=1 --wildcards '*/media/*'

echo "Uploading to R2 bucket $R2_BUCKET..."
docker run --rm \
  -e AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID" \
  -e AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY" \
  -e AWS_DEFAULT_REGION=auto \
  -e AWS_REQUEST_CHECKSUM_CALCULATION=when_required \
  -e AWS_RESPONSE_CHECKSUM_VALIDATION=when_required \
  -v "$WORK/media:/media:ro" \
  amazon/aws-cli s3 sync /media "s3://$R2_BUCKET/" \
    --endpoint-url "https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" \
    --cache-control "public, max-age=2592000" \
    --size-only --no-progress

echo "Done. Check: ${MEDIA_BASE_URL:-<MEDIA_BASE_URL>}/gallery/yoga-class.mp4"
