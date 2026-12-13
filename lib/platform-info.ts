// Konten halaman detail Platform AI (bahasa calon pembeli, bukan instruksi agen).
export type PlatformInfo = {
  judul: string;
  janji: string;
  cocok: string[];
  bukan: string[];
  hasil: { ikon: string; nama: string; ket: string }[];
  peran: Record<string, string>;
  contoh: string;
  tahap?: Record<string, string>;
  masalah?: [string, string];
  termasuk?: string[];
  belum?: string[];
  faq: [string, string][];
  h1?: [string, string, string]; // judul hero: awal, bagian berwarna, akhir
  pita?: string; // label format hasil di pita berjalan
  stat?: [string, string]; // kartu angka ke-3
  judulHasil?: string;
};

export const PLATFORM_INFO: Record<string, PlatformInfo> = {
  ebook: {
    h1: ["Keahlianmu jadi ", "ebook siap jual", ", tanpa pusing nulis & desain"],
    pita: "PDF · EPUB · DOCX",
    stat: ["3", "format file"],
    judulHasil: "Kamu terima beres, tinggal jual",
    judul: "Keahlianmu jadi ebook siap jual, tanpa pusing nulis dan desain",
    janji: "Ceritakan topik dan pembacamu. Tim AI mengerjakan riset, outline, naskah, editing, cover, sampai file PDF, EPUB, dan DOCX yang rapi. Kamu tinggal setujui tiap tahap.",
    cocok: [
      "Mentor, guru, atau konsultan yang mau jual ilmunya",
      "Pemilik usaha yang butuh ebook bonus atau lead magnet",
      "Kreator yang mau punya produk digital pertama",
      "Yang mau bikin modul latihan atau kursus online",
    ],
    bukan: [
      "Yang ingin isi buku dikarang total tanpa pengalaman nyata",
      "Novel atau karya fiksi panjang",
    ],
    hasil: [
      { ikon: "📄", nama: "Ebook PDF siap jual", ket: "Cover, daftar isi yang bisa diklik, tata letak rapi tanpa sub-bab terpotong." },
      { ikon: "📱", nama: "EPUB & DOCX", ket: "Untuk Google Play Books, Kindle, atau diedit lagi di Word." },
      { ikon: "🎨", nama: "Cover & teks jualan", ket: "Cover profesional plus deskripsi produk untuk marketplace." },
      { ikon: "🔍", nama: "Laporan QC", ket: "Cek ejaan, fakta, orisinalitas, dan tata letak sebelum dijual." },
      { ikon: "📝", nama: "Riset & outline", ket: "Siapa pembacamu, celah pesaing, dan kerangka bab yang menjual." },
      { ikon: "🎓", nama: "Bonus kursus (opsional)", ket: "Kurikulum, kuis, workbook, dan sertifikat untuk kursus online." },
    ],
    peran: {
      Nara: "Mencari tahu siapa pembacamu, masalahnya, dan apa yang belum ditawarkan pesaing.",
      Galih: "Menyusun judul, outline bab, dan mewawancaraimu supaya isinya asli dari pengalamanmu.",
      Hana: "Menulis bab contoh dulu, lalu seluruh naskah dengan gaya bahasamu.",
      Rizal: "Mengedit, mengecek fakta, dan memastikan naskah orisinal.",
      Kanaya: "Membuat cover dan teks jualan untuk marketplace.",
      Dewa: "Merakit file PDF, EPUB, DOCX dan memeriksa kualitas akhirnya.",
    },
    masalah: [
      "Punya ilmu, tapi ebooknya nggak jadi-jadi?",
      "Riset, nulis, ngedit, desain cover, sampai rapihin PDF itu kerjaan lima orang. Sekarang kamu cukup ngobrol dengan satu direktur AI, timnya yang mengerjakan sisanya.",
    ],
    termasuk: [
      "Riset pembaca & pesaing",
      "Judul, outline, dan wawancara penulis",
      "Naskah lengkap dengan gaya bahasamu",
      "Edit, cek fakta, dan cek orisinalitas",
      "Cover + teks jualan marketplace",
      "File PDF, EPUB, DOCX + laporan QC",
    ],
    belum: [
      "Akun Claude atau ChatGPT (pakai punyamu sendiri)",
      "Cerita & angka nyata (dari kamu, tidak dikarang)",
      "Upload ke marketplace (kamu yang posting)",
    ],
    tahap: {
      riset: "Profil pembaca, masalah yang mereka cari solusinya, dan celah pesaing.",
      outline: "Pilihan judul, subjudul, dan kerangka bab yang kamu setujui.",
      wawancara: "Cerita, angka, dan pengalamanmu dikumpulkan supaya isinya asli.",
      sampel: "Satu bab contoh untuk mengunci gaya bahasa sebelum lanjut.",
      naskah: "Semua bab selesai ditulis, plus teks sampul belakang.",
      edit: "Naskah bersih: ejaan, fakta, dan orisinalitas sudah dicek.",
      cover: "Cover ebook dan teks jualan untuk marketplace.",
      produksi: "File PDF, EPUB, DOCX siap unduh beserta laporan kualitas.",
    },
    contoh: "Citra, aku mau bikin ebook belajar AI dasar untuk pemula",
    faq: [
      ["Harus jago menulis?", "Tidak. Kamu cukup menjawab pertanyaan dan menyetujui tiap tahap. Tim yang menulis dan merapikan."],
      ["Isinya dikarang AI?", "Tidak boleh. Cerita, angka, dan klaim diambil dari jawabanmu dan sumber yang jelas. Yang belum ada ditandai untuk kamu isi."],
      ["Pakai aplikasi apa?", "Claude milikmu (claude.ai, Desktop, atau Code) atau ChatGPT berbayar (Plus/Pro/Business). Axelon dipasang sebagai konektor sekali saja, tutorialnya ada di video di atas."],
      ["Berapa lama jadinya?", "Tergantung panjang ebook dan seberapa cepat kamu menyetujui tiap tahap. Ebook 40-60 halaman bisa selesai dalam satu sampai dua sesi kerja."],
      ["Hasilnya milik siapa?", "Milikmu. Nama penulis dan brand diisi sesuai datamu, bebas kamu jual."],
    ],
  },
  tiktok: {
    h1: ["Akun TikTok sepi? Tim AI siapkan ", "video sampai siap upload", ""],
    pita: "Video 9:16 · cover · caption",
    stat: ["30", "hari kalender konten"],
    judulHasil: "Dari riset sampai video, satu tim",
    judul: "Akun TikTok sepi? Tim AI siapkan video sampai siap upload",
    janji: "Cukup ceritakan brand dan akunmu dalam satu kalimat. Satya dan timnya meriset tren, menyusun pilar dan kalender 30 hari, menulis naskah dengan 3 pilihan hook, caption, cover, lalu merakit video 9:16 siap upload. Kamu yang memilih di tiap langkah, kamu juga yang posting.",
    cocok: [
      "Brand atau UMKM yang views TikTok-nya mentok ratusan",
      "Seller TikTok Shop yang mau orang klik keranjang kuning",
      "Pemilik usaha yang tidak mau tampil di kamera (format faceless)",
      "Kreator yang kehabisan ide dan butuh jadwal rutin",
    ],
    bukan: [
      "Yang ingin akunnya diposting otomatis tanpa dicek",
      "Yang mau menyalin video orang lain atau klaim berlebihan",
    ],
    hasil: [
      { ikon: "📈", nama: "Riset tren & referensi", ket: "Pola konten akun sejenis dan kata kunci yang dicari, semua bersumber, tanpa menyalin video orang." },
      { ikon: "🗓️", nama: "Pilar & kalender 30 hari", ket: "Tiga pilar konten dan 12 ide video berkode lengkap dengan hook, dicek otomatis." },
      { ikon: "📜", nama: "Naskah 3 hook", ket: "Tiga pembuka beda sudut, voice over, arahan visual, dan teks layar per detik." },
      { ikon: "#️⃣", nama: "Caption, hashtag & bio", ket: "Caption dengan kata kunci di depan, 3-5 hashtag relevan, komentar pin, bio ≤ 80 karakter." },
      { ikon: "🖼️", nama: "Cover dengan teks tepat", ket: "Teks ditempel di zona aman, tidak tertutup tombol TikTok, terbaca di layar kecil." },
      { ikon: "▶️", nama: "Video 9:16 bersuara siap upload", ket: "Voice over narator Indonesia (pilih suaranya, atau rekam sendiri), caption per kata di area aman, ekspor 9:16 (juga 4:5 & 1:1), plus paket unggah ZIP." },
    ],
    peran: {
      Arya: "Mempelajari pola konten akun sejenis dan tren pencarian, setiap temuan ada sumbernya.",
      Sinta: "Mengaudit akunmu, menyusun pilar, kalender 30 hari, paket unggah, dan menilai hasil tiap video.",
      Intan: "Mengubah aset yang kamu punya (foto produk, proses, portofolio) jadi bank ide konten edukasi.",
      Bagas: "Menulis naskah dengan tiga hook, voice over, arahan visual, dan teks layar per detik.",
      Putri: "Menulis caption, hashtag, komentar pin, dan bio yang dicek batas karakternya.",
      Reza: "Membuat cover dan slide carousel dengan teks tepat di zona aman TikTok.",
      Rendra: "Menyusun shot list, membuat voice over pilihanmu, visual adegan, dan merakit video 9:16 dengan caption per kata.",
    },
    masalah: [
      "Views cuma ratusan dan tiap malam bingung mau posting apa?",
      "Riset tren, bikin kalender, nulis naskah, caption, desain cover, sampai edit video itu kerjaan satu tim. Sekarang kamu cukup ngobrol dengan satu direktur AI, timnya yang mengerjakan, kamu tinggal memilih dan upload.",
    ],
    termasuk: [
      "Brief & daftar klaim yang aman dipakai",
      "Riset referensi, tren, dan audit akun",
      "Pilar konten + kalender 30 hari",
      "Naskah 3 hook + caption, hashtag, bio",
      "Cover & video 9:16 bersuara dengan teks di zona aman",
      "Paket unggah: checklist, jadwal, evaluasi 48 jam & 7 hari",
    ],
    belum: [
      "Akun Claude atau ChatGPT (pakai punyamu sendiri)",
      "Gambar AI di luar kuota harian (pakai koin, dikonfirmasi dulu)",
      "Posting ke TikTok (kamu yang upload, kami tidak login ke akunmu)",
      "Garansi views atau penjualan",
    ],
    tahap: {
      riset: "Pola konten akun sejenis, tren pencarian, dan format faceless yang cocok.",
      strategi: "Audit akunmu, tiga pilar konten, ritme posting, dan ukuran keberhasilan.",
      ide: "Minimal 20 ide konten dari aset yang sudah kamu punya.",
      kalender: "Kalender 30 hari berkode TT01 dst. lengkap dengan hook, dicek otomatis.",
      naskah: "Tiga hook beda sudut, voice over, visual, dan teks layar per detik.",
      caption: "Caption, 3-5 hashtag, komentar pin, dan bio akun.",
      cover: "Cover 9:16 dengan teks tepat di zona aman.",
      video: "Video 9:16 bersuara dengan caption per kata; pilihan suara & biaya ditunjukkan dulu.",
      paket: "Paket unggah ZIP, jadwal posting, dan angka yang dikirim balik untuk evaluasi.",
    },
    contoh: "Satya, akun TikTok brand skincare-ku sepi, views cuma ratusan. Aku mau konten rutin yang ditonton sampai habis",
    faq: [
      ["Harus tampil di kamera?", "Tidak. Tim bisa menyusun format faceless: close-up produk, tangan, layar HP, atau teks dengan B-roll. Kamu pilih di awal."],
      ["Apakah Axelon memposting ke akun TikTok-ku?", "Tidak. Axelon tidak login ke akunmu. Hasilnya berupa paket unggah (video, cover, caption, checklist, jadwal) dan kamu yang posting."],
      ["Berapa harga suara AI-nya?", "Pilih sendiri: suara Premium (6 suara paling natural) 100 koin per 100 huruf naskah, suara Standar (8 suara) 60 koin per 100 huruf, dan suara VoxCPM 2 (4 suara) mulai 60 koin per 100 huruf bila sedang tersedia. Video 30 detik (± 400 huruf) sekitar 400 koin (Rp400) untuk Premium atau 240 koin (Rp240) untuk Standar. Rekam suara sendiri atau tanpa suara gratis. Biaya selalu ditunjukkan dulu sebelum dibuat."],
      ["Bisa pakai klip video AI?", "Bisa, kamu pilih mesinnya: Wan 2.2 mulai 2.600 koin per klip 5 detik (paling murah, jadi dalam 2-6 menit), Seedance 2.900 koin per klip 5 detik (hemat & cepat), Kling 11.000 koin per klip 5 detik (gerak paling halus), atau Google Veo 9.000 koin per klip 8 detik (paling sinematik). Atau pakai gambar AI bergerak / footage sendiri yang lebih murah. Total biaya selalu ditunjukkan dulu."],
      ["Videonya pakai musik?", "Video sudah berisi voice over (suara AI pilihanmu atau rekamanmu sendiri), tapi tanpa musik supaya aman hak cipta. Saat upload kamu tambahkan musik dari Commercial Music Library TikTok dengan volume kecil."],
      ["Gambar dan video AI gratis?", "Gambar AI memakai kuota harian paketmu. Kalau habis, memakai koin dan selalu dikonfirmasi dulu sebelum dibuat. Kamu juga bisa pakai foto atau video milikmu sendiri, gratis."],
      ["Klaim produknya aman?", "Direktur menulis daftar klaim yang boleh dan dilarang di awal. Nomor izin seperti BPOM tidak dikarang, ditandai untuk kamu isi. Semua naskah, caption, dan cover dicek otomatis terhadap daftar itu."],
      ["Hasilnya dijamin viral?", "Tidak ada yang bisa menjamin views. Yang kami jaga: proses rapi, konten konsisten, dan evaluasi dari angka asli akunmu setelah 48 jam dan 7 hari."],
      ["Pakai aplikasi apa?", "Claude milikmu (claude.ai, Desktop, atau Code) atau ChatGPT berbayar. Axelon dipasang sekali sebagai satu konektor Axelon untuk semua platform."],
    ],
  },
};
