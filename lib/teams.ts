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
    director: { name: "Arga", emoji: "🧑‍✈️", role: "Kepala Toko Online" },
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
    director: { name: "Arga", emoji: "🧑‍✈️", role: "Kepala Toko Online" },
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
];

export const TEAMS: Team[] = TEAMS_RAW.map((t) => (t.steps[0]?.key === "riset" ? t : { ...t, steps: [RISET, ...t.steps] }));

export const getTeam = (slug: string) => TEAMS.find((t) => t.slug === slug);
