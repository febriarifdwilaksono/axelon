# Klip video GPU sendiri (Vast.ai Serverless, Wan 2.2)

Mesin klip `wan` di alat `buat_klip` berjalan di GPU sewaan per detik milik akun Vast owner, bukan lewat agregator.
Pelanggan hanya melihat "Wan 2.2 (Alibaba)". Nama penyedia GPU tidak pernah tampil.

## Hitungan untung (Des 2026, perlu dicek ulang setelah uji nyata)

| | Wan 2.2 di GPU sendiri | Seedance lewat agregator |
|---|---|---|
| Waktu GPU per klip 5 dtk | ±80-150 dtk di RTX 4090 (template resmi Comfy: 640x640 ≈ 71-97 dtk, 4 langkah) | - |
| Modal per klip (GPU $0,40/jam) | ±$0,01-0,02 ≈ Rp170-340 | ±Rp1.300 |
| Harga jual bawaan | 2.600 koin (`KOIN_KLIP_WAN`) | 2.900 koin |
| Aturan untung minimal (owner) | 150% (harga ≥ 2,5x modal) | 100% (harga ≥ 2x modal) |

Biaya tetap yang harus diingat:
- Worker **aktif** ditagih penuh per detik walau tidak ada pesanan. Satu RTX 4090 menyala 24 jam ≈ $0,40 × 24 × 30 ≈ $290/bulan (±Rp4,8 juta). Jangan biarkan worker menyala terus selama pesanan masih sedikit.
- Worker **tidur** (inactive/cold) hanya ditagih disk (50 GB, ±$16/bulan di host yang mahal). GPU tidak ditagih. Tanpa worker sama sekali = $0.
- Waktu **memuat model** saat bangun (±1-3 menit) ikut ditagih sebagai waktu GPU.
- Jadi untuk awal: scale-to-zero. Pelanggan menunggu lebih lama (klip dibuat di latar, 2-6 menit, lebih kalau worker baru bangun), tapi tidak ada tagihan GPU saat sepi.

Harga dijaga otomatis oleh `lib/untung.ts`: harga = max(env, modal × 2,5). Modal Wan dihitung dari kasus terburuk satu klip sendirian (muat model + buat + jeda mati ±450 detik GPU × `VAST_USD_JAM`), lalu dikoreksi dari waktu GPU nyata tiap klip.

## Yang sudah dibuat di akun Vast owner (2026-12-13)

- Template privat `axelon-klip-wan22-i2v` (image `vastai/comfy:v0.20.1-cuda-12.9-py312`, disk 50 GB). On-start meng-export `PROVISIONING_DOWNLOADS` (6 file model) lalu menulis workflow benchmark ke `/root/axelon-bench.json`.
  - PENTING: provisioner di image ini memisah daftar unduhan dengan `;`, bukan koma. Variabel template tidak boleh berisi `;`, jadi daftar itu di-export dari on-start. Dengan koma hanya 1 file terunduh dan benchmark gagal "Value not in list" (2026-12-13).
  - Mengubah template membuat versi baru: workergroup harus dipindah ke versi itu (Change Template). Worker lama diperbarui di tempat dan ukuran disk-nya tidak berubah; hapus worker itu supaya penggantinya memakai disk baru.
- Endpoint `axelon-klip` (ID 48792): min workers 1 (dingin), max 1, min load 0, inactivity timeout 120 dtk.
- Workergroup 59401: GPU RTX 4090/4090D, harga GPU ≤ $0,40/jam (total dengan disk ±$0,38-0,49/jam), reliability ≥ 98%, unduh ≥ 500 Mbps.
- Modal dihitung dengan `VAST_USD_JAM` = 0,48 (GPU + disk).

## Langkah setup (dikerjakan owner sendiri)

Owner yang mengisi saldo dan membuat kunci. Kunci jangan ditempel di chat, langsung tulis di `deploy/.env` VPS.

1. **Saldo**: isi saldo Vast secukupnya untuk uji (mis. $10).
2. **Template**: di console Vast > Serverless, pilih template resmi **ComfyUI (Serverless)**. Ubah/tambah env template:
   - `PROVISIONING_SCRIPT=https://axelon.online/gpu/klip-i2v.sh` (mengunduh model Wan 2.2 I2V 14B fp8 + LoRA 4 langkah, ±35 GB)
   - `BENCHMARK_JSON_PATH=/workspace/axelon-bench.json`
   - Disk: **minimal 80 GB**.
3. **Workergroup / filter GPU**: VRAM ≥ 24 GB (RTX 4090 / RTX 3090 / RTX 5090), **harga ≤ $0,40/jam** (batas yang sudah disetujui owner), reliability ≥ 98%, internet unduh ≥ 500 Mbps (supaya unduh model cepat).
4. **Endpoint**: beri nama mis. `axelon-klip`.
   - `max_workers` = 1 atau 2 (batas atas biaya).
   - `cold_workers` = 1 (satu worker tidur dengan model sudah di disk, supaya bangunnya cepat).
   - Scale-to-zero: set `inactivity_timeout` 120 detik supaya worker aktif dimatikan setelah 2 menit sepi (jeda lebih lama = modal per klip naik). Kalau console masih menjaga 1 worker aktif (`min_load` = 1), turunkan ke 0 kalau diizinkan.
   - Saat uji pertama boleh biarkan 1 worker aktif, lalu ubah ke scale-to-zero setelah lolos uji.
5. **Kunci**: buat API key di Vast (Account > Keys). Tulis di VPS `deploy/.env`:
   ```
   VAST_API_KEY=<kunci akun>
   VAST_ENDPOINT_KLIP=axelon-klip
   # opsional
   VAST_KLIP_UKURAN=576p     # 480p (tercepat) | 576p (bawaan) | 720p (lebih tajam, lebih lama, bisa butuh GPU 32 GB)
   KOIN_KLIP_WAN=2600
   ```
   Lalu deploy ulang. Mesin `wan` otomatis muncul di pilihan `buat_klip`. Kosongkan `VAST_ENDPOINT_KLIP` untuk mematikannya.

## Uji

1. Tunggu worker pertama selesai provisioning (unduh model, lihat log worker di console). Log harus berisi `Provisioning Wan 2.2 I2V selesai` lalu benchmark lolos.
2. Di Claude, pakai platform TikTok, minta satu klip dengan mesin `wan`. Cek log server Axelon: `klip gpu ok ... gpu=<detik>s total=<detik>s`.
3. Bandingkan hasil dengan Seedance untuk gambar & prompt yang sama sebelum dijual luas.

## Catatan teknis

- Kode: `lib/vast.ts` (klien route + worker, workflow Wan), `lib/mcp-tiktok.ts` (`buat_klip`, mesin `wan`).
- Alur API sama dengan SDK resmi `vast-ai/vast-sdk`: `GET console.vast.ai/api/v0/endptjobs/` → kunci endpoint, `POST run.vast.ai/route/` → url worker, `POST <worker>/generate/sync` dengan `auth_data`. Worker memakai sertifikat CA Vast (`console.vast.ai/static/jvastai_root.cer`).
- Gambar dikirim lewat tautan bertanda tangan Axelon (berlaku 3 jam), diunduh otomatis oleh comfyui-api-wrapper di worker. Hasil dikembalikan base64 (maks 10 MB per file, cukup untuk klip 5 dtk).
- Klip dikerjakan di latar. Kalau gagal, koin otomatis kembali. Kalau server Axelon dimulai ulang (deploy) di tengah pembuatan, klip itu hilang dan koinnya **tidak** otomatis kembali: kembalikan manual lewat admin bila ada keluhan.
- Suara (VoxCPM2) belum dipindah ke GPU: untung suara lewat agregator sudah besar, sedangkan GPU tidur membuat tiap suara menunggu 1-3 menit. Layak dipertimbangkan kalau pesanan suara sudah ramai dan ada worker yang selalu menyala.

## Suara VoxCPM 2 (endpoint kedua, 2026-12-13)

- Template privat `axelon-suara-voxcpm2`: image `vastai/vllm-omni:v0.30.0-cuda-13.0`, `VLLM_MODEL=openbmb/VoxCPM2`, `--omni`, disk 40 GB. On-start: `SERVERLESS=true`, `BACKEND=vllm`, `OPENAI_ROUTES=/v1/audio/speech`, `BENCHMARK_ROUTE=/v1/audio/speech`, `BENCHMARK_SPEECH_VOICE=default`. Filter GPU 24 GB, CUDA >= 13, <= $0,40/jam.
- Image vllm-omni TIDAK membawa paket Python `voxcpm` (log: `Could not import ('VoxCPM',) from voxcpm.core ... No module named 'voxcpm'`). On-start memasangnya sebelum `entrypoint.sh`, tanpa mengganti torch: `pip install --no-deps voxcpm==2.0.3`, lalu dependensi ringan (einops, inflect, addict, wetext, simplejson, sortedcontainers, soundfile, librosa, argbind, torchaudio) dengan constraint versi torch/vllm yang sudah ada (`pip freeze` -> `/tmp/pin.txt`). Jangan pakai `PROVISIONING_PIP=voxcpm` (menarik torch baru dan merusak vllm-omni).
- Endpoint `axelon-suara`. Di VPS isi `VAST_ENDPOINT_SUARA=axelon-suara` (kunci akun sama dengan klip).
- Website: 4 suara (Fajar, Yoga, Dewi, Rani) berlabel "VoxCPM 2". Suara dirancang dari deskripsi sekali (rekaman acuan), lalu tiap kalimat meniru rekaman itu supaya suaranya sama.
- Harga: `KOIN_SUARA_GPU_100` (default 60 koin/100 huruf), dijaga min 2,5x modal. Modal dicatat per kalimat: waktu GPU + 60 detik bangun/tunggu dibagi rata per 450 huruf, tarif `VAST_SUARA_USD_JAM` (default 0,45).
- Patokan: RTX 4090 RTF ±0,12 (8x lebih cepat dari durasi suara). Saat sepi, biaya bangun worker lebih besar daripada biaya bicara; saat ramai modalnya jauh di bawah suara standar.

## Worker gabungan klip + suara (endpoint `axelon-gpu`, 2026-12-13)

Satu jenis worker melayani klip Wan 2.2 dan suara VoxCPM2. Kalau ada 2 worker, keduanya saling cadangan: worker mana pun yang siap mengerjakan pekerjaan apa pun.

- PyWorker Vast hanya bisa meneruskan ke satu backend per worker, jadi VoxCPM2 dipasang sebagai node ComfyUI ([ComfyUI-VoxCPM2](https://github.com/Saganaki22/ComfyUI-VoxCPM2)) di dalam worker ComfyUI klip. Dua pekerjaan sama-sama lewat `/generate/sync`.
- Template privat `axelon-gpu-wan-voxcpm` (id 838293): salinan template klip, disk 60 GB (Wan ±37 GB + VoxCPM2 ±5 GB). On-start = `deploy/gpu-gabung-onstart.sh` ditaruh di atas on-start klip. Skrip itu berjalan di latar: memasang node + dependensi ringan tanpa mengganti torch, mengunduh `openbmb/VoxCPM2` ke `models/tts/VoxCPM/VoxCPM2`, lalu memulai ulang ComfyUI. Log: `/var/log/axelon-voxcpm.log`, baris akhir `[axelon] VoxCPM2 siap`.
- Endpoint `axelon-gpu`: filter sama dengan klip (RTX 4090/4090D, <= $0,40/jam, reliabilitas >= 98%, unduh >= 500 Mbps, disk >= 60 GB). Canary `max_workers=1`; setelah lolos naikkan ke 2 supaya saling cadangan.
- Di VPS isi `VAST_ENDPOINT_GPU=axelon-gpu`. Kalau diisi, klip dan suara memakai endpoint ini; `VAST_ENDPOINT_KLIP` / `VAST_ENDPOINT_SUARA` hanya dipakai kalau `VAST_ENDPOINT_GPU` kosong. Saklar admin `gpu:klip` dan `gpu:suara` tetap terpisah.
- Workflow suara per kalimat (`workflowVoxCPM2` di `lib/vast.ts`): `VoxCPM2_TTS` (deskripsi suara + kalimat acuan, seed tetap) -> `VoxCPM2_Clone` (meniru acuan, transkrip acuan diberikan) -> `SaveAudio` (FLAC). Node acuan selalu menerima input yang sama, jadi ComfyUI menyimpannya di cache dan acuan dibuat sekali per worker.
- VRAM: node VoxCPM2 memakai model management ComfyUI, jadi model Wan atau VoxCPM2 dilepas otomatis saat VRAM kurang.
- Setelah aplikasi pindah dan stabil, endpoint lama `axelon-klip` dan `axelon-suara` boleh dihapus.
