# Axelon

Karyawan AI + alat gambar gratis untuk UMKM. Next.js 16, Better Auth, Postgres.

## Fitur MVP
- Landing, harga (Gratis / Hemat Rp25rb / Pro Rp50rb), syarat & privasi
- Daftar/masuk email + password
- 6 karyawan AI (3 gratis, 3 khusus Hemat+) disajikan lewat server MCP ber-OAuth di `/api/mcp`. Pelanggan memasangnya sebagai custom connector di Claude milik mereka, jadi biaya AI ditanggung langganan Claude pelanggan, bukan Axelon
- Gambar AI via Cloudflare Workers AI FLUX.1 schnell (default, ~US$0,0006/gambar, gratis ±170 gambar/hari) atau kie.ai (`IMAGE_PROVIDER=kie`)
- Kuota harian per paket (reset 00.00 WIB), diatur di `lib/plans.ts`
- 5 alat gambar gratis yang jalan di browser (tanpa server, tanpa biaya)
- Admin `/admin`: cari pengguna, aktifkan paket manual (sementara sebelum QRIS)

Tanpa kunci gambar (`CF_ACCOUNT_ID`+`CF_AI_TOKEN` atau `KIE_API_KEY`), fitur AI tampil "segera aktif" dan sisanya tetap jalan.

## Lokal
```bash
cp .env.example .env.local   # isi DATABASE_URL dll
npm i && npm run migrate && npm run dev
```

## Deploy di VPS (lewat proxy Coolify)
```bash
git clone git@github.com:febriarifdwilaksono/axelon.git ~/axelon
cd ~/axelon && bash deploy/deploy.sh      # pertama kali bikin deploy/.env berisi rahasia acak
nano deploy/.env                           # isi ADMIN_EMAILS, CF_ACCOUNT_ID, CF_AI_TOKEN, NEXT_PUBLIC_WA_ADMIN
bash deploy/deploy.sh                      # update / terapkan perubahan
```
Domain `axelon.online` dan `www` diarahkan oleh label Traefik di `deploy/compose.prod.yml`.
`docker-compose.yml` di root bisa dipakai kalau nanti mau dikelola dari dashboard Coolify.
