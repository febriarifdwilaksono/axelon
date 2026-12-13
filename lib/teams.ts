import { withStandar } from "./standar";
import { EBOOK_AGEN } from "./standar-ebook";
import { TIKTOK_AGEN } from "./standar-tiktok";
// Tim agen Axelon: satu pekerjaan dikerjakan beberapa agen secara berurutan.
// Semua nama, tahapan, dan instruksi orisinal milik Axelon.
export type Step = {
  key: string;
  agent: string;
  emoji: string;
  title: string; // nama tahap, singkat
  task: string; // instruksi kerja untuk AI
  output: string; // hasil yang harus diserahkan
};

export type Director = { name: string; emoji: string; role: string };

export type Team = {
  slug: string;
  category: string;
  director: Director;
  name: string;
  emoji: string;
  tagline: string;
  forWho: string;
  free: boolean;
  briefHint: string;
  steps: Step[];
};

// Aturan menulis untuk agen penulis (orisinal Axelon).
const ATURAN_TULIS = `ATURAN MENULIS:
- Suara penulis: orang pertama "aku/saya" sesuai profil; sapaan pembaca konsisten (kamu ATAU Anda, jangan campur). Kutip frasa khas penulis dari docs/pakar.md apa adanya.
- Anatomi bab: baris pertama "# <judul persis dari outline>"; pembuka 100-200 kata dari kondisi pembaca sekarang; 3-6 sub-bab "## ..."; tiap sub-bab: pembuka menarik, satu ide inti, contoh konkret (utamakan contoh penulis), langkah praktis (daftar/tabel/tips), jembatan; penutup 3-5 poin rekap atau satu aksi + jembatan ke bab berikutnya.
- Anti-ngarang: fakta/statistik hanya dari docs/sumber.md dengan sitasi singkat (Penerbit, Tahun); klaim tentang penulis/produk/hasil hanya dari docs/klaim.md. Yang belum ada tulis [CERITA PENULIS: ...] atau [___]. Dilarang mengarang cerita, klien, angka, testimoni, kutipan, gelar. Contoh hipotetis boleh asal diawali "misalnya". Tidak menyalin/parafrase buku lain; kerangka orang lain diberi kredit.
- Seperti manusia: tanpa basa-basi pembuka, tanpa frasa klise ("di era digital ini", "tidak dapat dipungkiri", dsb.), tanpa pertanyaan retoris beruntun, tanpa moral di tiap paragraf. Kalimat rata-rata 15-20 kata, maksimal 35. Paragraf 2-5 kalimat, satu ide.`;

// Standar ebook/modul profesional Axelon (mesin PDF/EPUB membaca konvensi format ini).
const STANDAR_EBOOK = `STANDAR EBOOK PROFESIONAL & MENJUAL:
- Bagian depan dibuat otomatis oleh rakit_ebook (cover berjudul, halaman judul, hak cipta & disclaimer, daftar isi, header/footer, sampul belakang dari naskah/blurb.md). Jangan menulis ulang bagian itu di naskah.
- C00 Pengantar: janji besar yang spesifik (SEBELUM -> SESUDAH), untuk siapa dan bukan untuk siapa, kenapa penulis layak didengar (hanya dari docs/pakar.md dan docs/klaim.md), peta isi, cara pakai, dan satu kemenangan cepat yang bisa dicoba kurang dari 15 menit.
- Setiap bab inti (C01 dst.): (1) pembuka 80-150 kata dari situasi nyata pembaca; (2) kotak tujuan "> [!PENTING] Di bab ini kamu akan" berisi 2-4 hasil yang bisa dicek; (3) 3-5 sub-bab "## ..." dengan satu ide per sub-bab; (4) minimal satu contoh/studi kasus dalam kotak CONTOH atau STUDI KASUS; (5) langkah praktis bernomor; (6) latihan atau kotak AKSI; (7) kotak "> [!RINGKASAN]" 3-5 poin; (8) satu kalimat jembatan ke bab berikutnya.
- Mudah dipindai: satu sub-bab maksimal 250-300 kata (± 1 halaman A5), paragraf maksimal 4 baris, minimal satu elemen visual (tabel, kotak, checklist, rumus, daftar bernomor) di tiap sub-bab, cetak tebal hanya untuk frasa kunci (maks 2 per paragraf). Tabel maksimal 4-5 kolom dengan isi sel singkat.
- C99 Penutup: rangkuman perjalanan, kesalahan yang sering terulang, checklist akhir, langkah berikutnya/CTA (produk lanjutan, komunitas, kontak dari profil bisnis), dan "## Tentang Penulis" (hanya fakta dari docs/pakar.md dan docs/klaim.md).
- Konvensi format (dibaca mesin PDF/EPUB): kotak = baris "> [!JENIS] Judul opsional" lalu isi diawali "> ". JENIS: TIPS, PENTING, CONTOH, STUDI KASUS, LATIHAN, RINGKASAN, AKSI, CATATAN, RUMUS, PERINGATAN. Isi kotak hanya paragraf atau daftar (tabel taruh di luar kotak). Isian kosong "____", baris tulis tangan "[GARIS: 5]", halaman baru "\\pagebreak", pemisah "---". Jangan pakai emoji, HTML, atau heading level 4.
- Simbol hitungan memakai karakter yang benar: minus "−", kali "×", bagi "÷", kira-kira "≈", rentang "–". Setiap contoh hitungan harus bisa dihitung ulang dan hasilnya benar.
- Pedagogi modul: tiap bab punya tujuan terukur (kata kerja yang bisa dicek: menghitung, menyusun, menulis, memilih; bukan "memahami"), estimasi waktu ("15 menit baca + 20 menit praktik") di kotak tujuan, 3-5 soal cek pemahaman di akhir bab (kunci di final/kunci-jawaban.md), dan satu pertanyaan refleksi.
- Daya jual: satu FRAMEWORK BERNAMA (nama/akronim yang mudah diingat) jadi tulang punggung buku dan disebut di tiap bab; kemenangan cepat ≤ 30 menit di bab pertama; bonus template siap salin (mis. template deskripsi, balasan chat, kalkulator) di kotak CONTOH atau lampiran.
- Lampiran belakang (dirakit otomatis bila ada, tiap file diawali "# Judul"): final/cheatsheet.md (ringkasan 1 halaman), final/glosarium.md (kalau ≥ 5 istilah), final/kunci-jawaban.md, final/pustaka.md (Penerbit/Situs, Judul, URL, tanggal akses), final/penulis.md (Tentang Penulis, hanya fakta asli), final/cta.md (langkah berikutnya). Di outline/judul.md bisa ditambah 'EDISI: 1.0'.
- Studi kasus: utamakan kisah asli dari docs/pakar.md. Ilustrasi diberi label "contoh rekaan" dan tokoh rekaan yang sama tidak dipakai di semua bab.
- PENYUSUNAN HALAMAN (WAJIB, acuan owner): satu sub-bab "## ..." adalah satu kesatuan yang tidak boleh terpisah dari isinya. Judul sub-bab tidak boleh tertinggal sendirian di bawah halaman dengan isinya di halaman berikut, begitu juga judul kecil tebal (mis. "**Foto**") dan kalimat pengantar ("... berikut:") yang harus selalu menempel pada daftar/tabel/kotak di bawahnya. Agar mesin PDF bisa menjaga ini: (1) sub-bab ringkas 150-300 kata (± satu halaman A5) dan hanya SATU topik (judul "X dan Y" dipecah jadi dua sub-bab); kalau lebih dari 350 kata, pecah jadi dua sub-bab atau pakai "### ..."; (2) urutan isi sub-bab: 1-2 kalimat pembuka → isi (daftar/tabel/kotak) → 1-2 kalimat penutup/aksi; (3) daftar maksimal 7 poin, tiap poin maksimal 2 baris (±25 kata); kalau lebih, kelompokkan dengan judul kecil tebal; (4) kalimat pengantar sebelum daftar/tabel/kotak pendek (≤ 2 baris) dan diakhiri titik dua; (5) satu latihan beserta checklist/tabel isiannya muat dalam satu halaman, kalau tidak, pecah jadi "Latihan 1/2"; (6) tabel isian maksimal 8 baris; (7) jangan ada paragraf satu kata/satu baris yatim, jangan menaruh sub-bab baru tepat sebelum kotak RINGKASAN tanpa isi.
- QC tata letak: setelah rakit_ebook, buka PDF dan periksa SETIAP halaman: tidak ada judul/judul kecil/kalimat pengantar yang terpisah dari isinya, tidak ada poin daftar atau baris yang terpotong ke halaman berikut, tidak ada tabel/latihan kecil yang terbelah, tidak ada "[ ]", "|", "**", "##", atau "> [!" mentah. Kalau ada, perbaiki naskahnya (pecah/padatkan sub-bab) lalu rakit ulang.`;

// Tahap riset bersama: hasilnya jadi dasar semua agen sesudahnya.
const RISET: Step = {
  key: "riset",
  agent: "Dina",
  emoji: "🔎",
  title: "Riset",
  task: "Sebelum ada yang dikerjakan, riset dulu dari brief (dan pencarian web kalau tersedia): siapa target pembeli dan masalahnya, 3 pesaing atau produk sejenis beserta kisaran harga dan cara mereka berpromosi, kata kunci dan tren yang sedang dicari, serta sudut jualan yang paling kuat. Kalau brief kurang jelas, tanyakan maksimal 3 pertanyaan ke pengguna dulu.",
  output: "Ringkasan riset: profil pembeli, tabel pesaing, kata kunci/tren, 3 sudut jualan terkuat, dan rekomendasi arah untuk tahap berikutnya.",
};

const TEAMS_RAW: Team[] = [
  {
    slug: "jualan-shopee",
    category: "Jualan",
    director: { name: "Arga", emoji: "🧑‍✈️", role: "Kepala Toko Shopee" },
    name: "Jualan di Shopee",
    emoji: "🛍️",
    tagline: "Dari produk mentah sampai siap jualan: harga, judul, deskripsi, foto, promo, dan template chat.",
    forWho: "Seller Shopee yang mau upload atau merapikan produk",
    free: true,
    briefHint: "Produk apa, modal per pcs, target pembeli, keunggulan, foto/varian yang ada.",
    steps: [
      { key: "riset", agent: "Dina", emoji: "🔎", title: "Riset & harga", task: "Riset pasar dulu: siapa pembelinya, kisaran harga produk sejenis, dan apa keluhan/pujian pembeli produk serupa. Pahami produk dan target pembeli dari brief. Tentukan posisi harga (murah/menengah/premium), hitung harga jual yang tetap untung setelah potongan admin dan ongkir promo marketplace (pakai asumsi persentase yang disebutkan jelas), dan 5 kata kunci yang biasa dicari pembeli. Kalau toko Shopee pengguna terhubung ke Axelon, boleh cek produk sejenis di tokonya lewat tool shopee_produk.", output: "Tabel harga (modal, potongan, harga jual, margin), posisi produk, 5 kata kunci utama." },
      { key: "listing", agent: "Rani", emoji: "📝", title: "Judul & deskripsi", task: "Tulis 3 opsi judul produk (maks 120 karakter, kata kunci di depan) dan 1 deskripsi lengkap: pembuka yang menjual, manfaat, spesifikasi, isi paket, cara pakai/perawatan, dan FAQ singkat. Pakai kata kunci dari tahap riset secara wajar.", output: "3 judul, 1 deskripsi siap tempel, daftar variasi yang disarankan." },
      { key: "foto", agent: "Pixel", emoji: "🎨", title: "Foto & banner", task: "Rancang 3 visual: foto utama bersih, foto gaya hidup, dan banner promo. Untuk tiap visual tulis prompt bahasa Inggris yang detail lalu panggil buat_gambar (rasio 1:1). Kalau kuota gambar habis, cukup berikan prompt-nya.", output: "3 gambar (atau prompt-nya) beserta keterangan pemakaian." },
      { key: "promo", agent: "Bayu", emoji: "🎟️", title: "Rencana promo", task: "Susun rencana promo 2 minggu pertama: voucher toko, diskon, bundling, dan jadwal ikut kampanye tanggal kembar. Hitung agar margin tidak minus.", output: "Kalender promo 14 hari dengan angka diskon dan alasan singkat." },
      { key: "chat", agent: "Bima", emoji: "💬", title: "Template balas chat", task: "Buat 8 template balasan chat untuk pertanyaan yang paling mungkin muncul tentang produk ini (stok, ukuran/varian, ongkir, lama kirim, nego, komplain). Nada ramah dan mengarah ke checkout.", output: "8 template siap dipasang di fitur balasan cepat Shopee." },
    ],
  },
  {
    slug: "konten-instagram",
    category: "Konten",
    director: { name: "Kirana", emoji: "🧑‍🎨", role: "Kepala Konten" },
    name: "Konten Instagram Sebulan",
    emoji: "📸",
    tagline: "Satu cerita usaha jadi strategi, kalender 12 post, caption, visual, dan naskah Reels.",
    forWho: "UMKM yang bingung mau posting apa",
    free: false,
    briefHint: "Nama usaha, produk andalan, target pembeli, gaya bahasa, promo bulan ini.",
    steps: [
      { key: "strategi", agent: "Laras", emoji: "🧭", title: "Strategi", task: "Tentukan tujuan bulan ini, 3-4 pilar konten, gaya visual, dan porsi jualan vs edukasi vs hiburan.", output: "Ringkasan strategi 1 halaman." },
      { key: "kalender", agent: "Laras", emoji: "🗓️", title: "Kalender 12 post", task: "Buat kalender 12 post (3 per minggu): tanggal, pilar, format (feed/carousel/Reels), ide, dan tujuan.", output: "Tabel kalender 12 post." },
      { key: "caption", agent: "Sari", emoji: "✍️", title: "Caption", task: "Tulis caption untuk ke-12 post: hook di baris pertama, isi singkat, CTA, 5-8 hashtag.", output: "12 caption siap posting." },
      { key: "visual", agent: "Pixel", emoji: "🎨", title: "Visual", task: "Rancang visual untuk 4 post terpenting. Tulis prompt bahasa Inggris dan panggil buat_gambar (rasio 4:5 bila tersedia, kalau tidak 1:1). Untuk carousel, jabarkan isi tiap slide.", output: "4 visual (atau prompt-nya) dan isi slide carousel." },
      { key: "reels", agent: "Yoga", emoji: "🎬", title: "Naskah Reels", task: "Tulis naskah untuk semua post Reels di kalender: hook 3 detik, adegan per detik, teks di layar, dan audio yang cocok.", output: "Naskah Reels per adegan." },
    ],
  },
  {
    slug: "iklan-meta",
    category: "Iklan",
    director: { name: "Bram", emoji: "📊", role: "Kepala Iklan" },
    name: "Iklan Meta Ads",
    emoji: "📣",
    tagline: "Brief jadi kampanye Facebook/Instagram Ads siap tayang: target, copy, visual, budget, dan cara evaluasi.",
    forWho: "Pemilik usaha yang mau mulai atau merapikan iklan",
    free: false,
    briefHint: "Produk, harga, target pembeli, budget harian, tujuan (pesan WA, beli di web, atau follower).",
    steps: [
      { key: "target", agent: "Dimas", emoji: "🎯", title: "Tawaran & target", task: "Rumuskan tawaran yang menarik, 3 persona pembeli, dan opsi targeting (minat, umur, lokasi, lookalike bila ada data).", output: "Tawaran utama + 3 persona + opsi targeting." },
      { key: "copy", agent: "Dimas", emoji: "✍️", title: "Copy iklan", task: "Tulis 3 sudut pesan berbeda; tiap sudut punya primary text, headline, dan deskripsi pendek.", output: "3 set copy iklan." },
      { key: "visual", agent: "Pixel", emoji: "🎨", title: "Visual iklan", task: "Buat 3 visual iklan sesuai sudut pesan. Tulis prompt bahasa Inggris dan panggil buat_gambar (1:1 atau 4:5).", output: "3 visual iklan (atau prompt-nya)." },
      { key: "struktur", agent: "Raka", emoji: "🧱", title: "Struktur & budget", task: "Susun struktur kampanye (tujuan, ad set, iklan), pembagian budget harian, dan rencana uji 7 hari.", output: "Struktur kampanye + tabel budget + rencana uji." },
      { key: "evaluasi", agent: "Raka", emoji: "📊", title: "Cara evaluasi", task: "Buat panduan evaluasi: metrik yang dipantau (CPM, CTR, CPC, biaya per hasil, ROAS), batas aman, dan kapan mematikan atau menaikkan iklan.", output: "Checklist evaluasi harian dan mingguan." },
    ],
  },
  {
    slug: "video-tiktok",
    category: "Video",
    director: { name: "Satya", emoji: "🎥", role: "Sutradara Video Jualan" },
    name: "Video TikTok Jualan",
    emoji: "🎵",
    tagline: "Produk jadi 5 ide video, naskah, storyboard bergambar, dan caption siap upload.",
    forWho: "Seller yang mau jualan lewat video pendek",
    free: false,
    briefHint: "Produk, keunggulan, target pembeli, siapa yang tampil di video (wajah/tangan/tanpa orang).",
    steps: [
      { key: "ide", agent: "Yoga", emoji: "💡", title: "Ide & hook", task: "Buat 5 ide video jualan dengan hook 3 detik yang berbeda gaya (masalah-solusi, before-after, unboxing, tutorial, tren).", output: "5 ide + hook masing-masing." },
      { key: "naskah", agent: "Yoga", emoji: "🎬", title: "Naskah", task: "Pilih 3 ide terbaik dan tulis naskah per adegan: durasi, visual, teks di layar, ucapan/voice over.", output: "3 naskah lengkap." },
      { key: "storyboard", agent: "Pixel", emoji: "🎨", title: "Storyboard", task: "Untuk naskah pertama, buat gambar adegan kunci (maks 3) dengan buat_gambar rasio 9:16 bila tersedia, sebagai panduan syuting.", output: "Storyboard bergambar naskah pertama." },
      { key: "upload", agent: "Sari", emoji: "✍️", title: "Caption & jadwal", task: "Tulis caption dan hashtag untuk 3 video, plus jadwal upload yang disarankan dalam seminggu.", output: "3 caption + jadwal upload." },
    ],
  },
  {
    slug: "jualan-tokopedia-tiktok",
    category: "Jualan",
    director: { name: "Damar", emoji: "🛒", role: "Kepala Tokopedia & TikTok Shop" },
    name: "Jualan di Tokopedia & TikTok Shop",
    emoji: "🛒",
    tagline: "Satu produk disiapkan untuk Tokopedia dan TikTok Shop sekaligus: harga, listing, video jualan, dan promo.",
    forWho: "Seller yang mau buka lapak di Tokopedia/TikTok Shop",
    free: false,
    briefHint: "Produk apa, modal per pcs, target pembeli, keunggulan, varian, sudah jualan di marketplace lain atau belum.",
    steps: [
      { key: "riset", agent: "Dina", emoji: "🔎", title: "Riset & harga", task: "Riset pasar dulu: siapa pembelinya, kisaran harga produk sejenis, dan apa keluhan/pujian pembeli produk serupa. Lalu tentukan posisi produk dan hitung harga jual per platform supaya tetap untung setelah potongan admin dan program gratis ongkir (sebutkan asumsi persentasenya). Cari 5 kata kunci yang biasa dicari pembeli.", output: "Tabel harga per platform (modal, potongan, harga jual, margin) dan 5 kata kunci." },
      { key: "listing", agent: "Rani", emoji: "📝", title: "Listing 2 platform", task: "Tulis judul dan deskripsi untuk Tokopedia (lebih lengkap, kata kunci di depan) dan untuk TikTok Shop (singkat, gaya santai, manfaat utama di awal). Sertakan daftar varian.", output: "Judul + deskripsi Tokopedia, judul + deskripsi TikTok Shop, daftar varian." },
      { key: "foto", agent: "Pixel", emoji: "🎨", title: "Foto produk", task: "Rancang foto utama dan 2 foto pendukung. Tulis prompt bahasa Inggris lalu panggil buat_gambar (rasio 1:1). Kalau kuota habis, berikan prompt-nya saja.", output: "3 gambar (atau prompt-nya)." },
      { key: "video", agent: "Yoga", emoji: "🎬", title: "Video jualan", task: "Tulis 3 naskah video TikTok Shop 15-30 detik dengan hook 3 detik, adegan per detik, teks di layar, dan ajakan klik keranjang kuning.", output: "3 naskah video siap syuting." },
      { key: "promo", agent: "Bayu", emoji: "🎟️", title: "Promo 2 minggu", task: "Susun promo 14 hari untuk kedua platform: voucher, flash sale, bundling, dan ikut kampanye tanggal kembar. Pastikan margin tidak minus.", output: "Kalender promo 14 hari per platform." },
    ],
  },
  {
    slug: "wa-broadcast",
    category: "Jualan",
    director: { name: "Nadia", emoji: "📞", role: "Kepala Penjualan WhatsApp" },
    name: "WhatsApp Jualan",
    emoji: "📲",
    tagline: "Pelanggan lama jadi pembeli lagi: profil bisnis, katalog, pesan broadcast, dan template balas cepat.",
    forWho: "Usaha yang jualan lewat WhatsApp",
    free: false,
    briefHint: "Nama usaha, produk, jumlah kontak pelanggan, promo yang mau dijalankan, jam buka.",
    steps: [
      { key: "profil", agent: "Laras", emoji: "🧭", title: "Profil & katalog", task: "Tulis deskripsi profil WhatsApp Business, pesan sambutan, pesan saat tutup, dan susunan katalog (kategori, nama produk, deskripsi singkat, harga).", output: "Teks profil, 2 pesan otomatis, dan daftar katalog." },
      { key: "broadcast", agent: "Sari", emoji: "✍️", title: "Pesan broadcast", task: "Buat rencana 4 minggu broadcast (1-2 kali seminggu supaya tidak dianggap spam): tujuan tiap pesan dan isi pesannya. Pendek, personal, ada CTA jelas.", output: "Jadwal dan 6 pesan broadcast siap kirim." },
      { key: "visual", agent: "Pixel", emoji: "🎨", title: "Gambar status", task: "Buat 3 gambar promo untuk status WhatsApp. Tulis prompt bahasa Inggris dan panggil buat_gambar (rasio 9:16 bila tersedia).", output: "3 gambar status (atau prompt-nya)." },
      { key: "balas", agent: "Bima", emoji: "💬", title: "Balas cepat", task: "Buat 10 template balas cepat dengan shortcut (/harga, /ongkir, /stok, /cara-order, /rekening, dll). Ramah dan mengarah ke pembelian.", output: "10 template balas cepat beserta shortcut-nya." },
    ],
  },
  {
    slug: "video-animasi",
    category: "Video",
    director: { name: "Rangga", emoji: "🎬", role: "Sutradara Animasi" },
    name: "Studio Video Animasi",
    emoji: "🎞️",
    tagline: "Satu ide jadi video animasi pendek: cerita, karakter, storyboard, adegan, sampai siap upload.",
    forWho: "Brand dan kreator yang mau video animasi untuk promosi atau edukasi",
    free: false,
    briefHint: "Ide/pesan video, durasi (15-60 detik), target penonton, gaya animasi (2D lucu, 3D, anime, clay), produk/brand yang tampil.",
    steps: [
      { key: "riset", agent: "Wulan", emoji: "📖", title: "Cerita", task: "Riset singkat dulu: siapa penontonnya, video sejenis yang sedang ramai, dan pesan utama brand. Lalu tulis cerita pendek dengan struktur pembuka-konflik-penyelesaian sesuai durasi, plus narasi/dialog per bagian. Tawarkan 2 versi cerita.", output: "Ringkasan riset, 2 versi cerita, dan naskah narasi/dialog versi terpilih." },
      { key: "karakter", agent: "Tara", emoji: "🧑‍🎨", title: "Karakter & gaya", task: "Rancang karakter utama dan gaya visual: nama, ciri fisik, pakaian, warna, ekspresi, latar tempat. Tulis 'kunci tampilan' (deskripsi tetap) yang akan dipakai di semua prompt agar karakter konsisten, lalu buat gambar referensi karakter dengan buat_gambar.", output: "Lembar karakter + kunci tampilan + gambar referensi (atau prompt-nya)." },
      { key: "storyboard", agent: "Gilang", emoji: "🗂️", title: "Storyboard", task: "Pecah cerita jadi adegan (biasanya 6-10 adegan @3-6 detik). Untuk tiap adegan: durasi, sudut kamera, gerakan, aksi karakter, narasi/teks, dan transisi.", output: "Tabel storyboard per adegan." },
      { key: "panel", agent: "Gilang", emoji: "🖼️", title: "Lembar storyboard", task: "Tunjukkan dulu satu lembar ringkas berisi semua panel (urutan, dialog, kamera) untuk disetujui pengguna. Setelah disetujui, buat gambar panel untuk tiap adegan kunci dengan buat_gambar (rasio 9:16 atau 16:9 sesuai platform), selalu sertakan kunci tampilan karakter di prompt.", output: "Gambar panel per adegan (atau prompt-nya) berurutan." },
      { key: "adegan", agent: "Dimas", emoji: "🎥", title: "Prompt adegan video", task: "Untuk tiap adegan tulis prompt video image-to-video berbahasa Inggris: gambar panel acuan, gerakan karakter, gerakan kamera, durasi, suasana. Sertakan kunci tampilan agar konsisten. Sebelum menjalankan tool video, tampilkan jumlah klip dan perkiraan koin lalu tunggu persetujuan. Kalau tool video belum tersedia, serahkan prompt siap pakai.", output: "Daftar prompt video per adegan (dan klip, bila tersedia)." },
      { key: "suara", agent: "Laras", emoji: "🎙️", title: "Suara & musik", task: "Siapkan naskah voice over final per adegan dengan durasi, arahan intonasi, rekomendasi musik latar (mood, tempo), dan efek suara.", output: "Naskah VO per adegan + arahan musik dan SFX." },
      { key: "finishing", agent: "Yoga", emoji: "✂️", title: "Finishing", task: "Susun rencana edit akhir: urutan klip, timing teks/subtitle, transisi, musik, warna, dan versi ukuran (9:16, 1:1, 16:9). Tambahkan judul, caption, dan hashtag untuk upload. Akhiri dengan QC dari direktur: cek konsistensi karakter, durasi, dan kesesuaian dengan brief.", output: "Rencana edit lengkap + caption siap upload." },
    ],
  },
  {
    slug: "youtube",
    category: "Video",
    director: { name: "Fajar", emoji: "📺", role: "Kepala Channel YouTube" },
    name: "Channel YouTube",
    emoji: "▶️",
    tagline: "Dari topik jadi video YouTube siap upload: judul, naskah, thumbnail, SEO, dan potongan Shorts.",
    forWho: "Usaha atau kreator yang mau tumbuh di YouTube",
    free: false,
    briefHint: "Topik/niche channel, target penonton, durasi video, gaya (edukasi, review, vlog), contoh channel yang disukai.",
    steps: [
      { key: "ide", agent: "Yoga", emoji: "💡", title: "Ide & judul", task: "Dari riset, usulkan 5 ide video dan 3 opsi judul per ide yang memancing klik tapi jujur. Pilih 1 rekomendasi dengan alasan.", output: "5 ide, 15 judul, 1 rekomendasi." },
      { key: "naskah", agent: "Wulan", emoji: "📖", title: "Naskah", task: "Tulis naskah video terpilih: hook 15 detik pertama, isi per segmen dengan poin visual (B-roll), ajakan subscribe di tempat yang wajar, dan penutup.", output: "Naskah per segmen dengan durasi dan arahan visual." },
      { key: "thumbnail", agent: "Pixel", emoji: "🎨", title: "Thumbnail", task: "Rancang 3 konsep thumbnail (teks maks 4 kata, ekspresi, kontras warna), buat gambarnya dengan buat_gambar rasio 16:9.", output: "3 thumbnail (atau prompt-nya)." },
      { key: "seo", agent: "Rani", emoji: "📝", title: "Deskripsi & tag", task: "Tulis deskripsi YouTube (2 baris pertama kuat, timestamp, tautan), 15 tag, dan 3 hashtag.", output: "Deskripsi siap tempel, tag, hashtag." },
      { key: "shorts", agent: "Laras", emoji: "✂️", title: "Shorts & jadwal", task: "Pilih 3 potongan dari naskah untuk Shorts (detik ke berapa, hook, teks layar) dan jadwal upload seminggu.", output: "3 rencana Shorts + jadwal." },
    ],
  },
  {
    slug: "tiktok",
    category: "Konten",
    director: { name: "Satya", emoji: "🎬", role: "Direktur Konten TikTok" },
    name: "Konten TikTok",
    emoji: "🎵",
    tagline: "Dari satu kalimat cerita jadi riset tren, pilar konten, kalender 30 hari, naskah 3 hook, caption, cover, sampai video 9:16 siap upload.",
    forWho: "Brand, UMKM, dan kreator yang akun TikTok-nya sepi atau bingung mau posting apa",
    free: false,
    briefHint: "Nama brand & username TikTok, produk/jasa yang dijual, tujuan (views, follower, klik keranjang kuning), target penonton, mau tampil wajah atau faceless, kapasitas posting per minggu, aset yang sudah ada (foto/video produk, proses, portofolio), klaim/izin produk (mis. nomor BPOM).",
    steps: [
      { key: "riset", agent: "Arya", emoji: "🔎", title: "Riset referensi & tren", task: "Pelajari pola konten akun/brand sejenis dan tren pencarian yang relevan dengan brief, tanpa mengunduh atau menyalin video siapa pun. Hasilkan tabel referensi bersumber, kata kunci & tren, format faceless yang cocok, 5 temuan terpenting beserta implikasinya, dan 3 hal yang jangan ditiru. Simpan riset/referensi.md, riset/tren.md, docs/sumber.md.", output: "riset/referensi.md + riset/tren.md + docs/sumber.md, 5 temuan bersumber." },
      { key: "strategi", agent: "Sinta", emoji: "🧭", title: "Audit akun & pilar konten", task: "Audit akun pengguna (bio, video terakhir, masalah utama) dari data yang pengguna berikan, lalu tetapkan 3 pilar konten (nama, tujuan, contoh topik, porsi), ritme posting yang realistis, jam posting sebagai asumsi, dan KPI per video. Simpan strategi/audit.md dan strategi/pilar.md. GERBANG: pengguna menyetujui pilar sebelum kalender dibuat.", output: "strategi/audit.md + strategi/pilar.md yang disetujui pengguna." },
      { key: "ide", agent: "Intan", emoji: "💡", title: "Bank ide dari aset", task: "Inventaris aset yang benar-benar dimiliki pengguna (foto/video produk, proses, portofolio, pertanyaan pelanggan, keahlian), lalu ubah jadi minimal 20 ide konten edukasi/jualan per pilar lengkap dengan aset yang dipakai, format, hook awal, dan tingkat kesulitan rekam, plus 3 contoh skrip mini dan daftar shot yang perlu direkam. Simpan ide/bank-ide.md.", output: "ide/bank-ide.md: ≥ 20 ide per pilar + 3 skrip mini + daftar shot." },
      { key: "kalender", agent: "Sinta", emoji: "🗓️", title: "Kalender 30 hari", task: "Susun kalender 30 hari dari pilar dan bank ide (default 12 video, 3 per minggu): kode TT01 dst., tanggal, hari, jam, pilar, format, topik, hook, CTA. Simpan strategi/kalender.md lalu jalankan cek_tiktok(jenis=\"kalender\") sampai 0 masalah. Tulis kode video pertama di konten/aktif.md (baris 'KODE: TT01').", output: "strategi/kalender.md lolos cek_tiktok + konten/aktif.md." },
      { key: "naskah", agent: "Bagas", emoji: "📜", title: "Naskah 3 hook", task: "Tulis dulu 5 kandidat JUDUL (20-70 huruf, tanpa umpan klik) dan pilih 1, lalu naskah video aktif (kode di konten/aktif.md) yang memenuhi janji judul dan siap diucapkan suara AI: tiga hook dengan sudut berbeda + rekomendasi, durasi target, tabel adegan per detik (visual, voice over, teks layar), dan satu CTA. Simpan konten/<KODE>/naskah.md lalu jalankan cek_tiktok(jenis=\"naskah\") sampai 0 masalah. GERBANG: pengguna memilih hook.", output: "konten/<KODE>/naskah.md (JUDUL + naskah) lolos cek_tiktok + judul & hook terpilih." },
      { key: "caption", agent: "Putri", emoji: "#️⃣", title: "Caption, hashtag & bio", task: "Tulis caption (kalimat pertama memuat kata kunci), 3-5 hashtag relevan, dan komentar untuk dipin untuk video aktif, plus bio akun dengan 2 alternatif. Simpan konten/<KODE>/caption.md dan akun/bio.md lalu jalankan cek_tiktok(jenis=\"caption\") sampai 0 masalah.", output: "konten/<KODE>/caption.md + akun/bio.md lolos cek_tiktok." },
      { key: "cover", agent: "Reza", emoji: "🖼️", title: "Cover video", task: "Tawarkan 3 opsi teks cover, rekomendasikan 1, lalu (setelah pengguna setuju biaya gambar) buat cover 9:16 dengan buat_visual: teks ditempel otomatis di zona aman. Catat gaya visual akun di akun/gaya-visual.md. Untuk format carousel foto, buat slide-slidenya juga. Simpan konten/<KODE>/cover.md lalu jalankan cek_tiktok(jenis=\"cover\").", output: "Cover 9:16 (media/<kode>-cover.jpg, huruf kecil, mis. media/tt01-cover.jpg) + konten/<KODE>/cover.md lolos cek_tiktok." },
      { key: "video", agent: "Rendra", emoji: "🎞️", title: "Produksi video 9:16", task: "Susun shot list dari naskah, tampilkan pilihan sumber visual (gambar AI bergerak, footage pengguna, klip AI bila tersedia) beserta estimasi biaya dan tunggu pengguna memilih. Tawarkan juga SEMUA opsi suara (karakter suara AI, suara kloningan pengguna, rekam sendiri, tanpa VO) dari buat_suara(konfirmasi=false) beserta biayanya dan biarkan pengguna memilih. Lalu buat voice over dengan buat_suara, gambar adegan (satu per kalimat) dengan buat_visual, rakit dengan rakit_video(suara=true untuk VO AI: caption per kata otomatis; teks terbakar di zona aman, ekspor 9:16; 4:5/1:1 bila diminta), dan tulis QC video.", output: "Video MP4 9:16 bersuara (video/<KODE>-9x16.mp4) + konten/<KODE>/suara.md + konten/<KODE>/shotlist.md + konten/<KODE>/qc-video.md." },
      { key: "paket", agent: "Sinta", emoji: "📦", title: "Paket unggah & evaluasi", task: "Susun paket unggah video aktif: checklist sebelum posting, jadwal (tanggal & jam dari kalender), caption + komentar pin final, dan angka yang harus dikirim balik pengguna setelah 48 jam dan 7 hari. Simpan konten/<KODE>/paket.md lalu panggil paket_unggah untuk tautan ZIP. Kalau pengguna sudah mengirim angka video sebelumnya, tulis evaluasinya di evaluasi/<KODE>.md.", output: "konten/<KODE>/paket.md + tautan ZIP paket unggah (video, cover, caption, checklist, jadwal)." },
    ],
  },
  {
    slug: "ebook",
    category: "Konten",
    director: { name: "Citra", emoji: "📚", role: "Direktur Ebook & Modul" },
    name: "Ebook & Modul",
    emoji: "📘",
    tagline: "Keahlian kamu jadi ebook, modul, atau kursus online siap jual: riset pembaca, outline/kurikulum, naskah, edit & cek orisinalitas, cover & visual launch, lalu file PDF, EPUB, dan DOCX.",
    forWho: "Pemilik usaha, mentor, atau kreator yang mau jual produk digital",
    free: false,
    briefHint: "Nama penulis (persis di cover), topik/judul kerja, siapa pembacanya, hasil yang didapat pembaca (sebelum → sesudah), gaya bahasa (santai 'kamu' / formal 'Anda'), perkiraan panjang, ebook, modul ber-latihan, atau kursus online (perlu kurikulum, kuis, sertifikat), pengalaman/cerita/angka nyata yang boleh dipakai.",
    steps: [
      { key: "riset", agent: "Nara", emoji: "🔎", title: "Riset pembaca", task: "Validasi topik: siapa pembacanya, masalah dan keinginan mereka dalam bahasa mereka sendiri (kutip contoh ungkapan), 3-5 produk pesaing beserta celahnya (judul, janji, jumlah halaman, format, harga, apa yang dikeluhkan dan dipuji pembeli di ulasan), patokan harga, dan sudut jual yang belum diambil pesaing. Prioritas sumber: (1) resmi/primer (pusat edukasi platform, regulasi, BPS, situs resmi), (2) media kredibel, (3) blog hanya kalau tidak ada pilihan lain dan ditandai. Data yang cepat berubah (biaya, fitur, aturan) diberi cap 'per <bulan tahun>'. Kalau ada pencarian web, pakai; setiap temuan wajib bersumber. Simpan dengan simpan_dokumen: riset/pembaca.md, riset/suara-pembaca.md, dan daftar sumber di docs/sumber.md (judul, penerbit, URL, tanggal akses). Yang tidak bisa dipastikan catat di docs/asumsi.md.", output: "Ringkasan riset + 3 dokumen riset tersimpan." },
      { key: "outline", agent: "Galih", emoji: "🗺️", title: "Rangkuman & outline", task: "Rangkum brief: judul, subjudul, pembaca, transformasi SEBELUM → SESUDAH, dan gaya sapaan (pilih satu: 'kamu' atau 'Anda'). Buat 10 opsi judul dengan rumus: hasil spesifik + untuk siapa/berapa lama + tanpa keberatan utama (judul maks 6 kata, subjudul menjelaskan janji). Beri skor 1-5 untuk kejelasan, daya tarik, dan kata kunci pencarian. Simpan di outline/judul.md dengan baris 'FINAL: <judul terpilih>', 'SUBJUDUL: <subjudul>', 'PENULIS: <disalin persis dari docs/identitas.md; dilarang mengarang atau memakai nama akun>', dan 'WARNA: #RRGGBB' (warna yang dikonfirmasi pengguna; kalau dibebaskan, pilih yang cocok dengan pembaca), 'EDISI: <versi>', dan 'KATA KUNCI: <5-7 kata kunci dari riset>'. Susun outline sebagai tabel di outline/outline.md dengan kolom | Kode | Judul bab | Tujuan | Poin kunci | Slot cerita/contoh | Latihan | Kata |. Kode C00 = pengantar, C01..Cnn = bab inti, C99 = penutup. Setiap bab wajib punya tujuan yang bisa dicek, satu hasil nyata untuk pembaca, elemen visual yang direncanakan (tabel/checklist/rumus/studi kasus), dan anggaran kata (sub-bab maksimal 250-300 kata, bab 900-1.500 kata dengan 3-5 sub-bab; bab yang butuh lebih dari 5 sub-bab dipecah jadi dua bab, panjang antarbab seimbang). Urutkan bab dari kemenangan cepat ke hasil besar. Tetapkan satu FRAMEWORK BERNAMA untuk buku ini. Per bab tulis juga: tujuan terukur, estimasi waktu baca + praktik, satu visual/diagram yang wajib ada (dideskripsikan), nama latihan (dan nomor lembar workbook), serta 3-5 soal cek pemahaman. Tambahkan daftar istilah untuk glosarium dan daftar bonus/template siap salin.\n" + STANDAR_EBOOK + "\n KALAU KURSUS ONLINE: susun juga kursus/kurikulum.md: modul → lesson (judul, durasi, format video/teks/latihan) dengan outcome terukur per modul ('peserta bisa …', kata kerja yang bisa dicek), lalu kursus/kuis.md: 3-5 soal per modul (pilihan ganda/benar-salah/studi kasus) beserta ## Kunci Jawaban dan alasan singkat. Siapkan juga daftar pertanyaan wawancara pakar untuk tahap berikutnya. GERBANG: tampilkan rangkuman + outline (+ kurikulum & kuis bila kursus), tawarkan tambahan (mis. bab khusus, workbook, bonus checklist), dan tunggu pengguna bilang lanjut.", output: "outline/judul.md + outline/outline.md yang disetujui (+ kursus/kurikulum.md & kursus/kuis.md untuk kursus)." },
      { key: "wawancara", agent: "Galih", emoji: "🎤", title: "Wawancara penulis", task: "Agar tidak mengarang, ajukan 5-10 pertanyaan singkat ke pengguna (beri nomor P1, P2, ...): cerita pribadi yang relevan, angka/hasil nyata, contoh klien/kasus (boleh disamarkan), istilah atau frasa khas, kredensial. Simpan jawaban apa adanya di docs/pakar.md (sertakan nomor pertanyaan), klaim yang boleh dipakai di docs/klaim.md. Kalau pengguna melewati wawancara, catat di docs/asumsi.md bahwa cerita/angka akan menjadi placeholder.", output: "docs/pakar.md + docs/klaim.md (atau catatan lewati)." },
      { key: "sampel", agent: "Hana", emoji: "✍️", title: "Bab sampel", task: "Baca outline, pakar, klaim, sumber dengan baca_dokumen. Tulis SATU bab inti yang paling menunjukkan metodenya (biasanya C01 atau C02, bukan C00) dengan panjang penuh sesuai anggaran, lengkap mengikuti anatomi bab dan konvensi format STANDAR EBOOK (kotak tujuan, contoh, langkah, latihan, ringkasan), simpan sebagai naskah/Cxx.md, lalu jalankan cek_naskah. Tulis juga 'Catatan gaya' (sapaan, panjang kalimat, nada, contoh) untuk dikoreksi pengguna. Sarankan pengguna mengunduh PDF sampel lewat rakit_ebook untuk melihat tampilannya. GERBANG: pengguna menyetujui sampel & gaya, atau minta revisi.\n" + ATURAN_TULIS + "\n" + STANDAR_EBOOK, output: "1 bab sampel + catatan gaya, lolos cek_naskah." },
      { key: "naskah", agent: "Hana", emoji: "📝", title: "Naskah lengkap", task: "Tulis bab sisanya berurutan dalam batch 3-5 bab; tiap batch simpan naskah/Cxx.md dan jalankan cek_naskah sampai tidak ada OUT/NO-#. C00 (pengantar: untuk siapa, janji, cara memakai buku, alasan penulis menulis) dan C99 (penutup + langkah berikutnya) ditulis paling akhir. Setiap bab mengikuti anatomi STANDAR EBOOK. Untuk modul, tiap bab punya bagian '## Latihan: ...' yang diawali kotak '> [!LATIHAN]' berisi instruksi singkat, lalu isian ____, tabel isian, checklist - [ ], atau [GARIS: n]. Terakhir tulis naskah/blurb.md (untuk sampul belakang & listing, tanpa heading): 1 kalimat masalah pembaca, 1 kalimat janji, 4-6 poin manfaat konkret (bukan daftar bab), dan untuk siapa buku ini; pakai judul FINAL persis, lalu lampiran final/cheatsheet.md, final/glosarium.md (kalau ≥ 5 istilah), final/kunci-jawaban.md, final/penulis.md (hanya fakta dari docs/pakar.md & docs/klaim.md; yang belum ada jadi placeholder), final/cta.md (langkah berikutnya, kontak dari profil bisnis), dan naskah/catatan-revisi.md berisi '## Istilah' (istilah dipakai vs varian yang dihindari).\n" + ATURAN_TULIS + "\n" + STANDAR_EBOOK, output: "Semua bab + blurb + catatan revisi, lolos cek_naskah." },
      { key: "edit", agent: "Rizal", emoji: "🔍", title: "Edit & cek fakta", task: "Edit struktur (alur antarbab, benang SEBELUM → SESUDAH, tiap bab memenuhi anatomi STANDAR EBOOK: kotak tujuan, contoh, langkah, latihan, ringkasan, jembatan; tambahkan yang kurang), edit keterbacaan (paragraf lebih dari 4 baris dipecah, satu sub-bab maksimal 250-300 kata (± 1 halaman A5), tabel lebih dari 5 kolom dipecah, sintaks kotak benar), hitung ulang SEMUA contoh perhitungan dan perbaiki yang salah, periksa simbol (− × ÷ ≈ –), pastikan setiap data yang cepat berubah punya sumber primer + cap tanggal, susun final/pustaka.md dari docs/sumber.md, lalu copyedit (EYD) (ejaan, konsistensi istilah, kalimat > 35 kata, frasa klise). Cocokkan setiap fakta/angka dengan docs/sumber.md dan setiap klaim dengan docs/klaim.md; yang tidak bersumber diganti placeholder atau dihapus. Tandai angka dari sumber berumur > 5 tahun. CEK ORISINALITAS & KLAIM: (1) tidak ada paragraf yang menyalin sumber: kutipan langsung maksimal 1-2 kalimat, diberi tanda kutip dan sumber; selebihnya parafrase dengan sudut pandang penulis; (2) tidak ada paragraf/contoh/cerita yang terulang antarbab; (3) klaim hasil/penghasilan/kesehatan diberi batasan jujur atau dihapus kalau tidak ada bukti di docs/klaim.md; (4) judul & konsep tidak meniru produk pesaing dari riset. Catat temuan di final/orisinalitas.md (bagian yang diubah + alasannya) dan laporkan ke direktur, yang memutuskan. Timpa naskah/Cxx.md dengan versi bersih, simpan final/gaya.md (style sheet) dan final/laporan-edit.md (apa yang diubah, placeholder yang tersisa). Jalankan cek_naskah sampai lolos.\n" + STANDAR_EBOOK + "", output: "Naskah final bersih + laporan edit + laporan orisinalitas." },
      { key: "cover", agent: "Kanaya", emoji: "🎨", title: "Cover & listing", task: "Usulkan 2 konsep cover: ilustrasi TANPA teks, rasio 3:4 potret, satu objek/tokoh utama yang langsung menggambarkan hasil buku di 60% bagian atas; 40% bagian bawah polos/tenang karena rakit_ebook menaruh panel judul di sana; palet mengikuti WARNA di outline/judul.md; hindari gambar stok generik; tetap jelas saat kecil (thumbnail 100 px); JANGAN memakai logo/merek pihak lain (mis. logo marketplace) di gambar. Mesin gambar bisa menghasilkan gambar persegi yang lalu dipotong ke potret, jadi taruh objek utama di tengah. Siapkan juga 3-5 halaman pratinjau (nomor halaman PDF) untuk sales page. Tunjukkan prompt dan biayanya (1 gambar dari kuota, atau 150 koin), tunggu persetujuan, lalu panggil buat_cover. Siapkan juga listing untuk dijual: judul, subjudul, deskripsi 150-200 kata berstruktur (masalah, janji, isi/bonus dalam poin, untuk siapa, ajakan), daftar 'yang kamu dapat' (ebook, workbook, template, bonus, jumlah halaman), 7 kata kunci, 3 opsi harga (harga coret/promo dari riset), FAQ 3 pertanyaan, dan prompt mockup 3D. Simpan listing di final/listing.md. PAKET VISUAL (opsional, tawarkan dan sebutkan jumlah gambar + biaya dulu): gambar sales page (hero, 3 gambar manfaat), 3 grafis launch (feed 1:1, story 9:16, banner 16:9), dan untuk kursus: cover kursus 16:9 + thumbnail tiap lesson dengan gaya seragam. Teks judul TIDAK diminta ke model gambar (sering salah eja); tulis teksnya di final/visual.md supaya ditempel di Canva/Penpot. Simpan semua prompt dan rencana di final/visual.md.", output: "Cover proyek + final/listing.md (+ final/visual.md bila paket visual dipilih)." },
      { key: "produksi", agent: "Dewa", emoji: "📦", title: "QC & file PDF/EPUB/DOCX", task: "Periksa kelengkapan produksi lalu serahkan ke direktur untuk QC. QC TAMPILAN: rakit PDF dulu lalu periksa: cover dan panel judul terbaca, PENULIS dan WARNA terisi di outline/judul.md, setiap bab punya kotak tujuan dan ringkasan, tidak ada simbol markdown mentah atau sintaks kotak yang salah, tidak ada emoji, tabel tidak terlalu lebar, PENYUSUNAN HALAMAN sesuai STANDAR EBOOK (periksa setiap halaman: judul sub-bab, judul kecil tebal, dan kalimat pengantar tidak terpisah dari isinya; tidak ada poin/baris/tabel kecil/latihan yang terpotong ke halaman berikut; kalau ada, kembalikan ke Rizal untuk memecah atau memadatkan sub-bab itu lalu rakit ulang), tidak ada placeholder [ISI: ...] tersisa (kalau ada, daftar dan minta pengguna isi dulu), naskah/blurb.md ada untuk sampul belakang. Panggil rakit_ebook: hasilnya berisi laporan 'QC SIAP JUAL' otomatis; selesaikan semua butirnya. Checklist siap jual: cover berjudul + penulis, hak cipta + edisi + disclaimer, untuk siapa & hasil, cara pakai, daftar isi cocok, tiap bab punya tujuan + waktu + visual + latihan + cek pemahaman + ringkasan, tabel rapi, hitungan sudah dicek ulang, sumber primer + pustaka, lampiran (cheatsheet, glosarium, kunci jawaban, penulis, CTA), workbook satu latihan per halaman. QC ISI: semua bab di outline ada, cek_naskah lolos, tiap bab menggerakkan pembaca dari kondisi awal ke tujuan bab, cerita tidak dipakai dua kali, fakta bersumber, klaim dari docs/klaim.md, tidak ada yang dikarang, placeholder spesifik, latihan lengkap (modul). Lalu panggil rakit_ebook (tanpa format = PDF A5 siap jual, EPUB untuk e-reader/Google Play Books, DOCX yang bisa diedit) dan berikan ketiga link. Tawarkan pendamping sesuai brief dan rakit dengan rakit_ebook(dok=...): WORKBOOK final/workbook.md (judul '# Workbook: <judul>', pengantar 2 kalimat, tiap lembar '## Lembar N: <nama>' diawali kotak '> [!LATIHAN]' berisi instruksi 1-2 kalimat, isian lega ____ dan [GARIS: n], tabel isian, satu lembar per halaman dengan \\pagebreak, ditutup '## Catatan' dengan [GARIS: 12]), SERTIFIKAT final/sertifikat.md untuk kursus (judul kursus, [NAMA PESERTA], tanggal, nama penyelenggara, kalimat kompetensi dari outcome kurikulum), kurikulum & kuis. Untuk kursus, tulis juga final/paket-unggah.md: urutan modul-lesson, judul + deskripsi tiap lesson, file yang diunggah per lesson, dan kuis per modul, siap disalin ke platform kursus (mis. Kelas.com, Teachable, Google Classroom). Untuk edisi cetak, beri catatan ukuran A5/B5 dan margin dari PDF. Laporkan ringkas: file yang tersedia, jumlah bab, total kata, placeholder yang harus diisi penulis, dan saran revisi berikutnya (mis. 'revisi bab 5 lebih banyak contoh', '10 judul alternatif').\n" + STANDAR_EBOOK, output: "Laporan QC + link PDF, EPUB, DOCX (+ workbook/sertifikat/paket unggah)." },
    ],
  },
  {
    slug: "landing-page",
    category: "Jualan",
    director: { name: "Bagas", emoji: "🧭", role: "Kepala Halaman Jualan" },
    name: "Landing Page",
    emoji: "🖥️",
    tagline: "Satu produk jadi landing page siap online: struktur, copy, visual, dan kode HTML yang tinggal upload.",
    forWho: "Usaha yang mau halaman jualan sendiri untuk iklan atau link bio",
    free: false,
    briefHint: "Produk, harga, target pembeli, tombol tujuan (WA/checkout), warna brand, info kontak.",
    steps: [
      { key: "struktur", agent: "Raisa", emoji: "🧭", title: "Struktur & tawaran", task: "Rancang struktur halaman (hero, masalah, solusi, manfaat, bukti, harga, FAQ, CTA) dan rumuskan tawaran yang jelas.", output: "Kerangka halaman per bagian + tawaran." },
      { key: "copy", agent: "Sari", emoji: "✍️", title: "Copywriting", task: "Tulis semua teks per bagian sesuai kerangka. Bukti/testimoni yang belum ada pakai [ISI: ...].", output: "Copy lengkap per bagian." },
      { key: "visual", agent: "Pixel", emoji: "🎨", title: "Visual", task: "Buat gambar hero dan 2 gambar pendukung dengan buat_gambar.", output: "3 gambar (atau prompt-nya)." },
      { key: "kode", agent: "Rio", emoji: "💻", title: "Kode HTML", task: "Buat satu file HTML lengkap (CSS di dalam, responsif, cepat dibuka di HP) memakai copy dan gambar yang disetujui, tombol CTA ke tujuan dari brief.", output: "Kode HTML satu file siap upload." },
      { key: "uji", agent: "Dimas", emoji: "📣", title: "Uji & iklan", task: "Buat checklist sebelum online (kecepatan, tombol, tampilan HP) dan 3 variasi teks iklan yang mengarah ke halaman ini.", output: "Checklist + 3 teks iklan." },
    ],
  },
  {
    slug: "brand",
    category: "Brand",
    director: { name: "Intan", emoji: "💎", role: "Kepala Strategi Brand" },
    name: "Strategi Brand",
    emoji: "🏷️",
    tagline: "Usaha kamu punya identitas yang jelas: posisi, nama/tagline, konsep logo, dan panduan gaya bahasa.",
    forWho: "Usaha baru atau yang mau rebranding",
    free: false,
    briefHint: "Apa usahanya, nilai yang mau ditonjolkan, pesaing yang dikenal, nama sekarang (kalau ada), kesan yang diinginkan.",
    steps: [
      { key: "posisi", agent: "Tegar", emoji: "🎯", title: "Positioning", task: "Rumuskan positioning: untuk siapa, masalah apa, beda dari pesaing apa, dan janji brand dalam 1 kalimat.", output: "Pernyataan positioning + alasan." },
      { key: "nama", agent: "Sari", emoji: "✍️", title: "Nama & tagline", task: "Usulkan 10 nama (cek kesan dan mudah diucap) dan 5 tagline. Ingatkan pengguna cek merek di PDKI sebelum dipakai.", output: "10 nama, 5 tagline, 3 rekomendasi." },
      { key: "logo", agent: "Pixel", emoji: "🎨", title: "Konsep logo & warna", task: "Buat 3 konsep logo dengan buat_gambar, palet warna (kode HEX), dan pasangan font.", output: "3 konsep logo + palet + font." },
      { key: "suara", agent: "Laras", emoji: "🗣️", title: "Panduan brand", task: "Tulis panduan singkat: kepribadian brand, gaya bahasa (boleh/tidak boleh), contoh caption, dan cara pakai logo.", output: "Panduan brand 1-2 halaman." },
    ],
  },
  {
    slug: "pembukuan",
    category: "Keuangan",
    director: { name: "Hendra", emoji: "🧮", role: "Kepala Keuangan" },
    name: "Pembukuan UMKM",
    emoji: "📒",
    tagline: "Keuangan usaha jadi rapi: struktur catatan, template, laporan laba rugi dari data kamu, dan saran arus kas.",
    forWho: "UMKM yang catatan keuangannya masih campur",
    free: false,
    briefHint: "Jenis usaha, sumber pemasukan, pengeluaran rutin, cara mencatat sekarang, data penjualan/pengeluaran bulan lalu (boleh tempel).",
    steps: [
      { key: "riset", agent: "Wina", emoji: "🔎", title: "Kenali usaha", task: "Pahami model usaha dari brief: sumber uang masuk, biaya tetap dan variabel, siklus stok, dan masalah keuangan utama. Tanyakan data yang kurang (maks 3 pertanyaan).", output: "Ringkasan kondisi keuangan + daftar data yang dibutuhkan." },
      { key: "akun", agent: "Wina", emoji: "🗂️", title: "Struktur akun", task: "Susun daftar akun sederhana (kas, bank, piutang, stok, utang, modal, pendapatan, HPP, biaya) dan pisahkan uang pribadi vs usaha.", output: "Daftar akun + aturan pencatatan." },
      { key: "template", agent: "Rizal", emoji: "📊", title: "Template catatan", task: "Buat template tabel harian/bulanan (kolom dan contoh isi) yang bisa disalin ke Google Sheets, lengkap dengan rumus.", output: "Template tabel + rumus." },
      { key: "laporan", agent: "Wina", emoji: "📈", title: "Laba rugi", task: "Dari data yang diberikan pengguna, susun laporan laba rugi dan arus kas sederhana. Jangan mengarang angka: data yang belum ada tulis [ISI: ...].", output: "Laporan laba rugi + arus kas." },
      { key: "saran", agent: "Wina", emoji: "💡", title: "Saran", task: "Beri 5 saran konkret untuk memperbaiki margin dan arus kas, berdasarkan angka di laporan.", output: "5 saran berangka." },
    ],
  },
  {
    slug: "ekspor",
    category: "Ekspor",
    director: { name: "Yudha", emoji: "🌏", role: "Kepala Ekspor" },
    name: "Siap Ekspor",
    emoji: "🚢",
    tagline: "Produk lokal siap dijual ke luar negeri: negara tujuan, dokumen, hitung harga, katalog bahasa Inggris, dan pesan ke buyer.",
    forWho: "UMKM yang mau mulai ekspor",
    free: false,
    briefHint: "Produk, kapasitas produksi per bulan, harga pokok, sertifikat yang dimiliki, negara yang diincar (kalau ada).",
    steps: [
      { key: "riset", agent: "Sekar", emoji: "🔎", title: "Riset negara tujuan", task: "Pilih 3 negara tujuan yang masuk akal untuk produk ini (permintaan, aturan, pesaing) dan jelaskan alasannya. Sarankan cek data di Kemendag/ITPC untuk angka resmi.", output: "3 negara + alasan + sumber yang perlu dicek." },
      { key: "dokumen", agent: "Sekar", emoji: "📑", title: "Dokumen & aturan", task: "Daftar dokumen dan izin yang biasanya dibutuhkan (NIB, sertifikat, SKA/COO, label, dll) untuk negara terpilih, dengan urutan mengurusnya.", output: "Checklist dokumen berurutan." },
      { key: "harga", agent: "Dina", emoji: "💰", title: "Hitung harga", task: "Hitung harga ekspor EXW, FOB, dan CIF dengan asumsi yang disebutkan jelas, plus MOQ yang disarankan.", output: "Tabel harga EXW/FOB/CIF + MOQ." },
      { key: "katalog", agent: "Rani", emoji: "📝", title: "Katalog Inggris", task: "Tulis katalog produk bahasa Inggris: deskripsi, spesifikasi, kemasan, MOQ, lead time. Buat foto katalog dengan buat_gambar.", output: "Katalog teks + gambar." },
      { key: "buyer", agent: "Bima", emoji: "✉️", title: "Pesan ke buyer", task: "Tulis email perkenalan dan 2 follow-up ke calon buyer dalam bahasa Inggris, serta cara mencari buyer (pameran, direktori, marketplace B2B).", output: "3 email + daftar cara cari buyer." },
    ],
  },
];

export const TEAMS: Team[] = TEAMS_RAW.map((t) => (t.steps[0]?.key === "riset" ? t : { ...t, steps: [RISET, ...t.steps] })).map((t) =>
  // Ebook punya STANDAR_EBOOK sendiri; platform lain mendapat standar profesional hasil riset (lib/standar.ts).
  t.slug === "ebook" ? { ...t, steps: t.steps.map((s) => (EBOOK_AGEN[s.agent] ? { ...s, task: `${s.task}\n${EBOOK_AGEN[s.agent]}` } : s)) }
  : t.slug === "tiktok" ? { ...t, steps: t.steps.map((s) => ({ ...s, task: `${withStandar(t.slug, s.task)}${TIKTOK_AGEN[s.agent] ? `\n${TIKTOK_AGEN[s.agent]}` : ""}` })) }
  : { ...t, steps: t.steps.map((s) => ({ ...s, task: withStandar(t.slug, s.task) })) },
);

export const getTeam = (slug: string) => TEAMS.find((t) => t.slug === slug);

// Platform yang sudah siap dipakai pelanggan (owner 2026-12-12: selain Ebook disembunyikan dulu sampai jadi).
export const AKTIF = new Set(["ebook", "tiktok"]);
export const TEAMS_AKTIF: Team[] = TEAMS.filter((t) => AKTIF.has(t.slug));
