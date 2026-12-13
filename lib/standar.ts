import { STANDAR_TIKTOK } from "./standar-tiktok";
// Standar profesional per platform (hasil riset Des 2026). Ditempel ke setiap tugas agen di platform itu.
// Angka platform cepat berubah: agen wajib menyebut "per <bulan tahun>" dan menyarankan cek ulang di pusat edukasi resmi.

export const STANDAR_UMUM = `STANDAR HASIL PROFESIONAL (semua platform):
- Hasil siap pakai, bukan saran umum: tulis teks final yang bisa langsung disalin, lengkap dengan angka, ukuran, dan urutan langkah.
- Susunan rapi dan mudah dipindai: judul bagian, tabel untuk perbandingan/angka, daftar bernomor untuk langkah, maksimal 7 poin per daftar, paragraf maksimal 4 baris. Judul bagian tidak dibiarkan tanpa isi.
- Setiap angka punya dasar: data dari pengguna, hitungan yang ditunjukkan (bisa dihitung ulang), atau sumber + cap "per <bulan tahun>". Aturan/biaya/spesifikasi platform bisa berubah: sarankan cek ulang di pusat edukasi resmi sebelum dipakai.
- Tidak mengarang testimoni, angka penjualan, ulasan, sertifikat, atau klaim hasil. Yang belum ada jadi [ISI: ...]. Klaim kesehatan/penghasilan/"terbaik"/"nomor 1" hanya kalau ada bukti.
- Bahasa Indonesia yang jelas sesuai profil bisnis (sapaan, nada). Tanpa frasa klise, tanpa emoji berlebihan (maks 1-2 di teks media sosial, nol di dokumen).
- Sebelum menyerahkan, cek sendiri dengan checklist mutu platform di bawah; sebutkan butir yang belum terpenuhi dan alasannya.`;

export const STANDAR: Record<string, string> = {
  tiktok: STANDAR_TIKTOK,
  "jualan-shopee": `STANDAR SHOPEE (per Des 2026, cek ulang di Seller Centre > Pusat Edukasi Penjual):
- Foto: rasio 1:1 atau 3:4 (satu produk satu rasio), minimal 500×500 px, file maks 2 MB, JPG/PNG, hingga 9 foto. Foto sampul: produk mengisi ≥ 70% bingkai, latar bersih, TANPA teks/grafik/watermark. Urutan foto: sampul → ukuran (dengan pembanding) → detail/bahan → semua varian → pemakaian → kemasan → info penting (tabel ukuran).
- Nama produk: kata kunci utama di depan, lalu pembeda (bahan, ukuran, warna, model), lalu kebutuhan (kado, souvenir). Tanpa nama merek lain yang tidak dijual, tanpa huruf kapital semua, tanpa simbol/emoji berderet, tanpa kata kunci yang tidak relevan.
- Kategori & atribut diisi lengkap dan jujur (memengaruhi pencarian, filter, dan biaya admin per kategori).
- Deskripsi berurutan: 1 kalimat untuk siapa/manfaat → spesifikasi (bahan, ukuran, berat) → isi paket → cara pesan/varian → waktu proses → perawatan → kebijakan retur/garansi → FAQ singkat. Tanpa nomor HP/link luar/ajakan transaksi di luar Shopee.
- Harga: hitung harga netto setelah semua potongan (biaya admin per kategori, biaya layanan program yang diikuti, voucher toko, biaya proses pesanan) dari tabel biaya terbaru; tampilkan rumus dan margin dalam Rp dan %. Promo tidak boleh membuat margin minus.
- Chat: balas cepat (memengaruhi performa chat toko), sopan, jawab pertanyaan lalu arahkan ke checkout; tanpa ajakan transaksi di luar platform.
- Checklist mutu: sampul tanpa teks, ≥ 5 foto, video produk bila ada, judul memuat kata kunci yang benar-benar dicari, atribut lengkap, deskripsi menjawab keraguan, harga untung setelah semua potongan.`,

  "konten-instagram": `STANDAR INSTAGRAM (per Des 2026):
- Ukuran: feed potret 4:5 (1080×1350) atau 3:4 (1080×1440); grid profil menampilkan potongan 3:4, jadi isi penting di tengah. Story/Reels 9:16 (1080×1920); di Story kosongkan ±250 px atas & bawah dari teks/logo. Sampul Reels 1080×1920 dengan judul di area tengah agar aman saat dipotong di grid.
- Carousel: slide 1 = hook (janji/masalah dalam ≤ 8 kata), slide tengah = 1 ide per slide, slide akhir = ringkasan + CTA (simpan/bagikan/DM/klik link bio). Semua slide rasio sama, teks besar terbaca di HP (minimal ±40 px pada kanvas 1080).
- Reels: hook visual + teks di 1-3 detik pertama, potongan cepat, subtitle terbakar (banyak orang menonton tanpa suara), durasi sesuai isi (7-30 detik untuk jualan, lebih panjang hanya untuk edukasi yang padat). Konten orisinal, bukan unggah ulang dengan watermark aplikasi lain.
- Caption: baris pertama = hook (terpotong setelah ±125 karakter), isi pendek berparagraf, satu CTA, 3-5 hashtag relevan (bukan 30 hashtag acak). Kata kunci di caption membantu pencarian.
- Kalender: campuran pilar (edukasi, bukti/testimoni asli, di balik layar, jualan) dengan porsi jualan ±20-30%. Setiap post punya tujuan dan metrik (jangkauan, simpan, bagikan, DM, klik).
- Checklist mutu: rasio benar, teks tidak terpotong di grid/safe zone, hook di detik/slide pertama, satu CTA jelas, tidak ada klaim tanpa bukti, gaya visual konsisten (warna/font brand).`,

  "iklan-meta": `STANDAR META ADS (per Des 2026, sistem penayangan Andromeda/Advantage+):
- Struktur sederhana: sedikit kampanye dan ad set, target luas (Advantage+ audience) kecuali ada alasan kuat; biarkan sistem belajar. Jangan memecah budget kecil ke banyak ad set.
- Kreatif adalah targeting baru: siapkan beberapa KONSEP yang benar-benar berbeda (sudut pesan, format, orang/visual), bukan 20 variasi kecil dari satu gambar. Jumlah kreatif disesuaikan budget: budget kecil = 3-5 konsep kuat. Tiap konsep diberi 2-3 variasi (hook, teks, rasio).
- Format: 4:5 untuk feed, 9:16 untuk Reels/Story (kosongkan area atas-bawah untuk teks/tombol), 1:1 sebagai cadangan. Video: hook di 3 detik, subtitle, produk muncul cepat.
- Copy: primary text baris pertama menjawab "kenapa saya peduli", headline ≤ 40 karakter, satu CTA. Patuhi kebijakan iklan: tanpa klaim kesehatan/penghasilan berlebihan, tanpa menyinggung atribut pribadi ("Kamu gemuk?").
- Sinyal: pasang Pixel + Conversions API atau tujuan pesan WA yang jelas; pilih tujuan kampanye sesuai hasil yang benar-benar diinginkan (pesan, pembelian, prospek).
- Uji & evaluasi: ubah satu variabel per uji, beri waktu fase belajar (jangan diubah tiap hari), nilai dari biaya per hasil dan ROAS/laba, bukan hanya CTR. Tandai kelelahan kreatif (frekuensi naik, CTR turun) dan siapkan pengganti.
- Checklist mutu: tujuan kampanye cocok dengan hasil, 3-5 konsep berbeda, rasio 4:5 dan 9:16, teks patuh kebijakan, batas biaya per hasil yang masih untung dihitung dari margin.`,

  "video-tiktok": `STANDAR VIDEO TIKTOK JUALAN (per Des 2026):
- Format 9:16 (1080×1920), teks & produk penting di area tengah (jauhi sisi kanan dan bawah yang tertutup tombol/keterangan). Subtitle terbakar.
- Struktur 3 bagian: HOOK (0-3 detik: masalah/hasil/visual mencolok), VALIDATOR (tunjukkan produk dipakai, varian, manfaat nyata: hemat waktu/uang/repot), CTA (ajakan jelas ke keranjang/etalase + alasan sekarang: promo/stok). Durasi jualan 15-35 detik; satu video satu pesan.
- Format yang terbukti: masalah-solusi, demo/tutorial, before-after (bukan untuk klaim kesehatan/berat badan), unboxing, ulasan jujur, tren yang relevan.
- Autentik: direkam dengan HP, orang/tangan asli, bukan unggah ulang dengan watermark platform lain. Tanpa klaim berlebihan/tak terbukti, tanpa link luar, tanpa ajakan beli di tempat lain.
- Caption singkat + 3-5 hashtag relevan; kata kunci produk disebut lisan dan di teks layar (membantu pencarian).
- Checklist mutu: hook ≤ 3 detik, produk terlihat jelas sebelum detik 5, subtitle, CTA, aman dari zona tombol, patuh kebijakan.`,

  "jualan-tokopedia-tiktok": `STANDAR TOKOPEDIA & TIKTOK SHOP (per Des 2026; keduanya dikelola dari satu Tokopedia & TikTok Shop Seller Center, penjual boleh memilih tayang di satu atau keduanya):
- Foto listing: hingga 9 foto persegi, minimal 600×600 px, ≥ 5 sudut berbeda; foto pertama tampak depan jelas TANPA teks, grafik, stiker promo, atau watermark. Tanpa render digital yang menyesatkan.
- Judul: kata kunci utama di depan + merek (bila ada) + spesifikasi kunci; Tokopedia lebih lengkap/SEO, TikTok Shop lebih singkat dan langsung ke manfaat. Atribut & kategori lengkap.
- Video produk 15-30 detik (listing) dan video jualan 9:16 dengan proposisi di 3 detik pertama; tautkan ke produk (keranjang kuning).
- Harga per platform dihitung terpisah: biaya komisi/layanan per kategori, program gratis ongkir/cashback yang diikuti, komisi afiliasi bila memakai kreator, biaya pre-order (TikTok Shop) bila relevan. Tampilkan rumus dan margin.
- Afiliasi: siapkan brief kreator (poin wajib, larangan klaim, contoh hook) dan komisi yang masih untung.
- Dilarang: klaim tak terbukti, link/ajakan transaksi di luar platform, konten unggah ulang tanpa edit.
- Checklist mutu: foto pertama bersih, ≥ 5 foto, judul berbeda per platform, video tertaut produk, margin per platform positif setelah semua potongan.`,

  "wa-broadcast": `STANDAR WHATSAPP JUALAN (per Des 2026, pedoman resmi WhatsApp Business):
- Izin dulu: kirim promosi hanya ke kontak yang setuju menerima pesan promosi (izin terpisah dari pesan transaksi), sebut nama bisnis dan jenis pesan. Sediakan cara berhenti ("balas STOP") dan hapus kontak yang minta berhenti.
- Pesan pendek: lebih dari 5 baris akan terpotong, jadi info utama (penawaran, batas waktu) di baris pertama; kalau panjang, maksimal 3-4 bagian terpisah. Satu pesan satu tujuan, satu CTA. Kode promo mudah terlihat.
- Personal: sapa dengan nama, segmentasi (pelanggan baru, pernah beli, lama tidak beli) dan sesuaikan isi. Nada hangat, tidak agresif.
- Frekuensi wajar: jadwal broadcast 1-2 kali per minggu maksimal per segmen; beri jeda untuk kontak yang tidak pernah membaca/membalas. Kirim di jam aktif pelanggan.
- Hindari: banyak link dalam satu pesan, typo, emoji berlebihan, pesan yang sama berulang, mengirim dari banyak nomor. Ini memicu blokir/laporan dan menurunkan kualitas nomor.
- Fitur WhatsApp Business: profil lengkap (alamat, jam buka, email/web), katalog dengan harga dan foto, label pelanggan, pesan sambutan/pesan di luar jam kerja, balasan cepat "/".
- Checklist mutu: ada bukti izin/segmentasi, ≤ 5 baris inti, satu CTA, ada cara berhenti, jadwal tidak spam.`,

  "video-animasi": `STANDAR VIDEO ANIMASI (per Des 2026):
- Pra-produksi dulu, baru generate: logline 1 kalimat → naskah per detik → lembar karakter (kunci tampilan tetap: bentuk wajah, warna rambut/baju dengan kode HEX, proporsi, aksesori) → storyboard per adegan → panel acuan → klip. Jangan generate klip sebelum storyboard disetujui.
- Konsistensi: setiap prompt gambar/video memuat kunci tampilan yang sama kata per kata, gaya yang sama, dan gambar acuan (image-to-video). Satu klip satu aksi sederhana dan satu gerakan kamera.
- Ritme: hook di 1-3 detik pertama, adegan 2-5 detik, durasi total sesuai platform (Reels/TikTok/Shorts 15-60 detik). Pesan brand muncul tanpa menunggu akhir.
- Format: 9:16 (1080×1920) untuk vertikal, 16:9 (1920×1080) untuk YouTube; teks dan subtitle di area aman tengah, ukuran terbaca di HP. Subtitle wajib.
- Audio: VO jelas dengan durasi per adegan cocok dengan klip, musik dengan lisensi yang boleh dipakai komersial, efek suara secukupnya.
- Hak cipta: karakter, gaya, dan musik orisinal; jangan meniru karakter/film/merek terkenal.
- Checklist mutu: karakter konsisten di semua adegan, tidak ada tangan/wajah rusak, teks terbaca, durasi sesuai, subtitle sinkron, pesan sesuai brief.`,

  youtube: `STANDAR YOUTUBE (per Des 2026):
- Judul ≤ 60 karakter, ide utama/kata kunci di depan, jujur dengan isi; siapkan 3 versi untuk uji judul.
- Thumbnail 1280×720 (16:9), < 2 MB, satu titik fokus, kontras tinggi, maksimal 3-4 kata besar, wajah/ekspresi bila relevan; siapkan 3 versi untuk fitur uji thumbnail (Test & Compare) yang memilih berdasarkan waktu tonton.
- Pembuka: langsung ke janji/hasil di 15-30 detik pertama, tanpa intro panjang/animasi logo. Naskah dengan "open loop" dan pergantian visual (B-roll) tiap beberapa detik.
- Bab (chapters): timestamp mulai 0:00, satu per baris, urut, label pendek.
- Deskripsi: 2 baris pertama menjelaskan apa yang didapat penonton (kata kunci alami), lalu timestamp, tautan, sumber. Video panjang 1-2 hashtag saja.
- Layar akhir 20 detik terakhir mengarah ke video/playlist terkait; ajakan subscribe setelah memberi nilai dan sebut manfaatnya. Unggah subtitle (.srt) yang akurat.
- Shorts 9:16, hook di detik pertama; tiap video panjang dipotong jadi 2-4 Shorts. Ritme unggah realistis dan konsisten (mis. 1-2 video panjang/minggu + beberapa Shorts).
- Checklist mutu: judul ≤ 60 karakter, 3 thumbnail berbeda, hook tanpa basa-basi, chapters, deskripsi, end screen, subtitle.`,

  "landing-page": `STANDAR LANDING PAGE (per Des 2026):
- Satu halaman satu tujuan: satu CTA utama (WA/checkout/form) yang diulang di beberapa titik pada halaman panjang; tanpa menu navigasi dan tautan keluar yang mengalihkan.
- Pesan sama dengan iklan (message match): headline mengulang janji iklan, ≤ 8-10 kata, berorientasi hasil; subheadline menjelaskan untuk siapa dan bagaimana.
- Di layar pertama HP: headline, manfaat utama, visual produk, CTA, dan satu bukti kepercayaan yang spesifik (jumlah pembeli/ulasan ASLI, garansi, legalitas) tanpa harus menggulir.
- Urutan: hero → masalah → solusi/produk → manfaat (bukan fitur) → bukti (testimoni asli bertanda, foto nyata) → penawaran & harga (apa saja yang didapat) → jaminan/risiko dibalik → FAQ (keberatan utama) → CTA akhir.
- Teks CTA orang pertama dan spesifik ("Pesan Sekarang via WA", "Saya Mau Coba"); form maksimal 3 kolom yang benar-benar perlu.
- Teknis: HTML/CSS ringan, gambar terkompresi (WebP, lebar sesuai tampilan, lazy-load di bawah layar pertama), target LCP < 2,5 detik di HP (ideal < 1,5 detik), tombol minimal 48×48 px, kontras teks cukup, meta title & description, favicon, Open Graph untuk dibagikan, nomor WA dengan pesan pembuka terisi.
- Checklist mutu: satu CTA, message match, bukti asli, tampilan HP rapi, kecepatan, semua tombol diuji, tidak ada klaim tanpa bukti.`,

  brand: `STANDAR STRATEGI BRAND (per Des 2026):
- Positioning dengan rumus: Untuk <target>, yang <kebutuhan>, <brand> adalah <kategori> yang <manfaat utama>, karena <alasan percaya>, tidak seperti <alternatif>. Didukung 3 pilar pesan dan bukti tiap pilar.
- Nama: mudah diucap dan dieja, tidak mirip merek lain di kelas yang sama, domain/username media sosial tersedia; WAJIB cek di PDKI (pdki-indonesia.dgip.go.id) untuk kelas barang/jasa yang relevan sebelum dipakai, dan sarankan daftar merek ke DJKI.
- Logo: konsep, bukan file final: versi utama, versi ikon, versi satu warna; uji terbaca di ukuran kecil (favicon/foto profil) dan di latar terang/gelap. Gambar AI hanya sebagai arah desain; untuk pendaftaran merek, logo final sebaiknya digambar ulang desainer agar orisinal.
- Panduan brand berisi: cerita & nilai, positioning, kepribadian & nada bicara (boleh/tidak boleh + contoh), logo (ruang kosong minimal, ukuran minimal, larangan pemakaian), palet warna (HEX/RGB + proporsi pemakaian, kontras aman), tipografi (judul/isi, font gratis berlisensi komersial), gaya foto/ilustrasi, contoh penerapan (kemasan, feed, kartu nama).
- Checklist mutu: positioning spesifik (bukan "kualitas terbaik"), nama lolos cek awal PDKI, logo terbaca kecil, palet punya kontras cukup, nada bicara punya contoh nyata.`,

  pembukuan: `STANDAR PEMBUKUAN UMKM (per Des 2026; bukan nasihat pajak resmi, sarankan konsultasi ke DJP/konsultan untuk kasus khusus):
- Pisahkan rekening/kas usaha dan pribadi; pemilik mengambil "gaji"/prive yang dicatat, bukan memakai kas usaha sesukanya.
- Pencatatan berbasis bukti: setiap transaksi punya tanggal, keterangan, akun, jumlah, dan bukti (nota/screenshot). Catat harian, rekap mingguan, tutup buku bulanan.
- Laporan minimal: laba rugi (pendapatan − HPP = laba kotor; − biaya operasional = laba bersih), arus kas (masuk/keluar/saldo), posisi keuangan sederhana (aset, utang, modal), dan stok. Mengacu pada standar akuntansi untuk entitas mikro/kecil yang berlaku dari IAI (cek versi terbaru).
- HPP dihitung benar (bahan + tenaga langsung + overhead produksi per unit); harga jual dicek terhadap HPP dan potongan marketplace.
- Pajak: PPh final 0,5% dari omzet bruto untuk wajib pajak orang pribadi/PT perorangan dengan omzet ≤ Rp4,8 miliar/tahun, dan omzet Rp500 juta pertama per tahun tidak dikenai pajak untuk orang pribadi (PP 55/2022 sebagaimana diubah PP 20/2026). Pekerjaan bebas dikecualikan. Selalu tulis "cek ketentuan terbaru di pajak.go.id".
- Template Google Sheets: satu tab per fungsi (Transaksi, Akun, Stok, Laba Rugi, Arus Kas, Dashboard), validasi data (dropdown akun), rumus SUMIFS per bulan/akun, tidak ada angka diketik manual di laporan.
- Checklist mutu: angka hanya dari data pengguna, rumus bisa ditelusuri, saldo kas cocok, laba rugi dan arus kas tidak tertukar, saran berangka (Rp/%) dan bisa dikerjakan.`,

  ekspor: `STANDAR SIAP EKSPOR (per Des 2026; aturan negara tujuan berubah, wajib cek ke sumber resmi):
- Sumber resmi: Kemendag (inaexport.id, ITPC/atase perdagangan), Bea Cukai & INSW (insw.go.id) untuk PEB dan larangan/pembatasan, data permintaan dari Trademap/UN Comtrade, aturan impor negara tujuan.
- Dokumen inti: NIB (OSS) sebagai identitas eksportir, Proforma Invoice → PO/kontrak penjualan → Commercial Invoice, Packing List, PEB (diajukan ke Bea Cukai), Bill of Lading (laut)/Air Waybill (udara), Surat Keterangan Asal/COO (untuk tarif preferensi sesuai perjanjian dagang), serta sertifikat sesuai produk/negara (mis. fitosanitari, kesehatan, halal, HACCP, FDA, CE, MSDS, COA). Tentukan HS Code sejak awal.
- Harga: gunakan Incoterms 2020 dengan tempat yang disebut jelas (EXW pabrik, FOB pelabuhan muat, CIF pelabuhan tujuan, atau DAP/DDP untuk kiriman kecil); tabel biaya per komponen (produk, kemasan ekspor, dokumen, inland, THC, freight, asuransi), kurs dan tanggal kurs disebut.
- Pembayaran: jelaskan risiko T/T (DP + pelunasan sebelum kirim untuk buyer baru), L/C, dan escrow/platform B2B; jangan kirim barang tanpa pembayaran aman.
- Katalog & email bahasa Inggris profesional: spesifikasi teknis, kapasitas per bulan, MOQ, lead time, kemasan, sertifikat yang SUDAH dimiliki (jangan klaim yang belum), foto produk nyata.
- Checklist mutu: HS Code, Incoterms + tempat, dokumen sesuai negara, harga per komponen dengan asumsi jelas, MOQ realistis vs kapasitas, tidak ada klaim sertifikat palsu.`,
};

/** Tempelkan standar platform (dan standar umum) ke akhir tugas agen. */
export function withStandar(slug: string, task: string) {
  const s = STANDAR[slug];
  return `${task}\n${STANDAR_UMUM}${s ? `\n${s}` : ""}`;
}

// Cara bertanya ke pengguna (owner, 2026-12-14): selalu pilihan ganda/kartu pilihan, bukan pertanyaan terbuka.
export const ATURAN_TANYA = "FORMAT BERTANYA (WAJIB, aturan owner): setiap pertanyaan ke pengguna berbentuk PILIHAN supaya pengguna cukup klik atau balas satu huruf. Kalau aplikasi punya alat tanya pilihan (mis. AskUserQuestion atau kartu pilihan di Claude), PAKAI alat itu: satu pertanyaan per kartu, 2-5 opsi dengan keterangan singkat, opsi yang disarankan ditaruh pertama dan diberi \"(disarankan)\", maksimal 4 kartu sekaligus. Kalau tidak ada alat itu (mis. ChatGPT), tulis bernomor: \"1. Pertanyaan?\" lalu opsi \"A. … (keterangan singkat)\", \"B. …\", paling banyak sampai E, ditutup opsi \"Lainnya: tulis sendiri\", dan beri tahu pengguna boleh menjawab ringkas seperti \"1A, 2C, 3B\". Opsi diisi dari brief, profil bisnis, dan riset proyek ini, bukan opsi umum. Data yang tidak bisa dipilih (nama brand, username, harga, nomor izin) tetap ditanyakan sebagai isian singkat, tapi kalau profil bisnis sudah punya nilainya jadikan opsi A (\"Pakai: <nilai di profil>\"). Pertanyaan penutup tiap tahap juga berbentuk pilihan: A. Lanjut ke tahap berikutnya (disarankan), B. Revisi (sebutkan yang diubah), C. Kerjakan sampai selesai tanpa bertanya.";

// Data identitas yang tampil di hasil akhir: WAJIB ditanyakan di awal (owner, 2026-12-12) supaya tidak salah.
export const IDENTITAS: Record<string, string[]> = {
  ebook: ["nama penulis persis seperti di cover (ejaan & kapitalisasi dikonfirmasi ulang)", "gelar/kredensial asli (opsional)", "nama brand/penerbit untuk hak cipta (boleh sama dengan penulis)", "bio singkat 2-3 kalimat (opsional)", "kata kunci 3-7", "kontak/CTA untuk halaman akhir (WA/IG/web)", "warna brand (HEX) atau bebas", "gaya sapaan (kamu/Anda)", "rencana harga jual", "edisi (default 1.0)"],
  "jualan-shopee": ["nama toko Shopee", "merek produk", "modal per pcs", "varian (warna/ukuran) yang benar-benar ada"],
  "konten-instagram": ["nama brand & username Instagram", "warna/font brand", "link bio atau nomor WA tujuan", "gaya sapaan"],
  "iklan-meta": ["nama brand/halaman Facebook", "tujuan klik (URL atau nomor WA)", "budget harian", "harga & margin produk"],
  tiktok: ["nama brand persis (ejaan & kapitalisasi)", "username TikTok (@...)", "produk/jasa yang dipromosikan + harga & promo yang berlaku", "warna brand (HEX) atau bebas", "gaya sapaan (kamu/Anda)", "tampil wajah, tangan saja, atau faceless", "toko TikTok Shop/keranjang kuning aktif atau belum", "izin/nomor produk yang wajib (mis. BPOM, PIRT, halal) atau [ISI] kalau belum ada"],
  "video-tiktok": ["nama toko/brand", "siapa yang tampil (wajah/tangan/tanpa orang)", "harga & promo yang berlaku"],
  "jualan-tokopedia-tiktok": ["nama toko Tokopedia/TikTok Shop", "merek produk", "modal per pcs", "varian yang ada"],
  "wa-broadcast": ["nama usaha", "nomor WhatsApp Business", "jam buka", "alamat/area layanan", "metode pembayaran (rekening ditulis [ISI: ...], jangan diminta)"],
  "video-animasi": ["nama brand", "logo/warna brand", "nama & ciri karakter (kalau sudah ada)", "platform tayang"],
  youtube: ["nama & handle channel", "tautan yang dipasang di deskripsi", "gaya sapaan"],
  "landing-page": ["nama brand", "domain/alamat halaman", "tombol tujuan (nomor WA/URL checkout)", "harga resmi", "warna brand", "alamat/kontak resmi"],
  brand: ["nama usaha sekarang (kalau ada)", "bidang usaha & kota", "nama pemilik untuk cerita brand"],
  pembukuan: ["nama usaha", "bentuk usaha (perorangan/PT perorangan/CV/PT)", "periode laporan", "rekening/kas yang dipakai usaha"],
  ekspor: ["nama perusahaan & bentuk badan usaha", "status NIB & sertifikat yang SUDAH dimiliki", "nama & email penanggung jawab", "alamat produksi/gudang"],
};

export function identitasText(slug: string, tanya = true) {
  const d = IDENTITAS[slug];
  if (!d?.length) return "";
  return `DATA IDENTITAS WAJIB DITANYAKAN DI AWAL (sebelum rencana kerja, dalam satu pesan; ambil dulu dari profil bisnis lalu minta pengguna KONFIRMASI, jangan menebak dan jangan memakai nama akun/email): ${d.join("; ")}. Pertanyaan identitas ini TIDAK dihitung dalam batas 3 pertanyaan; kirim sebagai satu formulir bernomor (isian dari profil bisnis jadi opsi A \"Pakai: ...\" yang tinggal dikonfirmasi). Simpan jawabannya di dokumen proyek docs/identitas.md (simpan_dokumen) dan pakai persis sama di semua hasil; field opsional yang kosong dihilangkan dari hasil, bukan diisi rekaan. Kalau pengguna belum tahu, tulis [ISI: ...] dan ingatkan lagi sebelum hasil final.${tanya ? `\n${ATURAN_TANYA}` : ""}`;
}
