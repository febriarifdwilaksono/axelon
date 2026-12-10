#!/usr/bin/env bash
# Jalankan di VPS dari folder repo: bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Membuat deploy/.env pertama kali dengan rahasia acak..."
  cat > .env <<ENV
POSTGRES_PASSWORD=$(openssl rand -hex 24)
BETTER_AUTH_SECRET=$(openssl rand -hex 32)
BETTER_AUTH_URL=https://axelon.online
ADMIN_EMAILS=
ANTHROPIC_API_KEY=
AXELON_CHAT_MODEL=claude-haiku-5-5
FAL_KEY=
AXELON_IMAGE_MODEL=fal-ai/flux/schnell
NEXT_PUBLIC_WA_ADMIN=
ENV
  chmod 600 .env
fi

git -C .. pull --ff-only || true
set -a; . ./.env; set +a
docker compose -f compose.prod.yml up -d --build
docker image prune -f >/dev/null
sleep 8
docker compose -f compose.prod.yml ps
docker compose -f compose.prod.yml exec -T app wget -qO- http://127.0.0.1:3000/api/health && echo
