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
# Gambar AI. Default Cloudflare Workers AI (paling murah, gratis 10.000 neuron/hari).
IMAGE_PROVIDER=cloudflare
CF_ACCOUNT_ID=
CF_AI_TOKEN=
# Alternatif: kie.ai (IMAGE_PROVIDER=kie)
KIE_API_KEY=
KIE_IMAGE_MODEL=z-image
NEXT_PUBLIC_WA_ADMIN=
# Shopee Open Platform (app di open.shopee.com)
SHOPEE_PARTNER_ID=
SHOPEE_PARTNER_KEY=
ENV
  chmod 600 .env
fi

grep -q '^IPAYMU_VA=' .env || printf '\n# Pembayaran iPaymu\nIPAYMU_VA=\nIPAYMU_API_KEY=\nIPAYMU_SANDBOX=\n' >> .env
grep -q '^SHOPEE_PARTNER_ID=' .env || printf '\n# Shopee Open Platform\nSHOPEE_PARTNER_ID=\nSHOPEE_PARTNER_KEY=\n' >> .env
grep -q '^VAST_API_KEY=' .env || printf '\n# Klip video GPU sendiri (lihat deploy/GPU-KLIP.md). Kosong = mati.\nVAST_API_KEY=\nVAST_ENDPOINT_KLIP=\n' >> .env
grep -q '^VAST_ENDPOINT_SUARA=' .env || printf '# Suara VoxCPM 2 di GPU sendiri. Kosong = mati.\nVAST_ENDPOINT_SUARA=\n' >> .env
grep -q '^VAST_ENDPOINT_GPU=' .env || printf '# Worker GPU gabungan (klip + suara satu endpoint, saling cadangan). Diisi = menggantikan dua baris di atas.\nVAST_ENDPOINT_GPU=\n' >> .env
grep -q '^GOOGLE_CLIENT_ID=' .env || printf '\n# Login Google (redirect: <BETTER_AUTH_URL>/api/auth/callback/google)\nGOOGLE_CLIENT_ID=\nGOOGLE_CLIENT_SECRET=\n' >> .env

git -C .. pull --ff-only || true
set -a; . ./.env; set +a
docker compose -f compose.prod.yml up -d --build
docker image prune -f >/dev/null
sleep 8
docker compose -f compose.prod.yml ps
docker compose -f compose.prod.yml exec -T app wget -qO- http://127.0.0.1:3000/api/health && echo
